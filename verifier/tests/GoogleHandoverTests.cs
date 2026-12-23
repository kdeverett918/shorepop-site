using System.Collections.Concurrent;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Logging.Abstractions;
using Npgsql;
using Shorepop.Verifier;

/// <summary>
/// WO-20261212-594 limits: one handover per Google order, never after a refund, and Google's older v1 lookup can only
/// hold a handover back.
/// Every case runs the real service and the real Play client against a scripted Play server. Each device gets
/// its own service and store object, as it would from separate server processes.
/// </summary>
internal static class GoogleHandoverTests
{
    private const string Gems = "gg.shorepop.gems.80";
    private const string NoAds = "gg.shorepop.noads";
    private const string Owned = "transaction_owned_by_another_player";
    /// <summary>Not final: the device asks again later.</summary>
    private const string Held = "transaction_held";
    private static readonly DateTimeOffset Start = new(2026, 12, 22, 12, 0, 0, TimeSpan.Zero);
    private static readonly AppleJwsVerifier Apple = new([TestChain.Create().RootDer]);
    private static readonly string ServiceAccount = NewServiceAccount();

    private static void Expect(bool condition, string detail) { if (!condition) throw new Exception(detail); }

    public static async Task RunAsync(Func<string, Func<Task>, Task> test)
    {
        string path = Path.Combine(Path.GetTempPath(), "shorepop-handover-" + Guid.NewGuid().ToString("N") + ".db");
        var memory = new InMemoryPurchaseStore();
        try
        {
            await RunOn(test, "memory", ShorepopCatalog.GooglePackageId, () => memory);
            await RunOn(test, "sqlite", ShorepopCatalog.GooglePackageId, () => new SqlitePurchaseStore(path));
        }
        finally { foreach (string suffix in new[] { "", "-wal", "-shm" }) File.Delete(path + suffix); }

        await test("google v1 lookup: a wrong cancelled answer keeps the gems and No Ads, and writes nothing", WrongCancelledAnswer);
        await test("google v1 lookup: no error or odd value is a cancellation or blocks a handover", OldLookupOutage);
        await test("google productsv2: only its own consumption state, where Google puts it, allows a handover", ConsumptionStateShape);

        string? configuration = Environment.GetEnvironmentVariable("SHOREPOP_TEST_POSTGRES");
        if (string.IsNullOrEmpty(configuration))
        {
            Console.WriteLine("SKIP PostgreSQL handover tests: SHOREPOP_TEST_POSTGRES is unset.");
            return;
        }
        string app = "shorepop-test-" + Guid.NewGuid().ToString("N");
        try
        {
            await RunOn(test, "postgres", app, () => new PostgresPurchaseStore(configuration));
            await test("handover (postgres): an order moved before a rollback stays used up after the redeploy", () => Rollback(configuration, app));
        }
        finally
        {
            Sql(configuration, """
                DELETE FROM shorepop_verifier.transfers WHERE store=@s AND app_id=@a;
                DELETE FROM shorepop_verifier.claims WHERE store=@s AND app_id=@a;
                DELETE FROM shorepop_verifier.purchases WHERE store=@s AND app_id=@a;
                """, ("s", ShorepopCatalog.GoogleStore), ("a", app));
        }
    }

    private static async Task RunOn(Func<string, Func<Task>, Task> test, string label, string app, Func<IPurchaseStore> open)
    {
        await test($"handover ({label}): three devices are paid at most twice", async () =>
        {
            var shop = new Shop(app, open);
            shop.Play.Orders["three"] = new Order(Gems);
            Expect(await shop.Ask("three", "device-a", 0) == "paid", "first device");
            foreach (double minute in new[] { 0, 5, 14.9 })
                Expect(await shop.Ask("three", "device-b", minute) == Held, "second device inside the hold, minute " + minute);
            Expect(await shop.Ask("three", "device-b", 15) == "paid", "second device after the hold");
            foreach (double minute in new double[] { 16, 30, 31, 60 * 24, 60 * 24 * 30 })
            {
                Expect(await shop.Ask("three", "device-c", minute) == Owned, "third device at minute " + minute);
                Expect(await shop.Ask("three", "device-a", minute) == Owned, "first device again at minute " + minute);
            }
            Expect(await shop.Ask("three", "device-b", 60 * 24 * 31) == "paid", "the holder may still ask");
            Expect(shop.Paid("three") == 2, "paid devices: " + shop.Paid("three"));
            Expect(shop.Moves("three").Single() is { FromPlayer: "device-a", ToPlayer: "device-b" }, "one recorded move");
        });

        await test($"handover ({label}): a device that lost the reply asks again and gets the same order, never a second move", async () =>
        {
            var shop = new Shop(app, open);
            shop.Play.Orders["lost-reply"] = new Order(Gems);
            Expect(await shop.Ask("lost-reply", "device-a", 0) == "paid" && await shop.Ask("lost-reply", "device-a", 1) == "paid", "first device retries");
            Expect(await shop.Ask("lost-reply", "device-b", 16) == "paid", "handover");
            var bound = shop.Claim("lost-reply").BoundUtc;
            foreach (double minute in new double[] { 16, 17, 45, 60 * 24 * 7 })
            {
                var again = await shop.Validate("lost-reply", "device-b", minute);
                Expect(again is { Refunded: false, HandedOver: true, RevenueVerified: false, GrossRevenueMicros: 0 }, "retry at minute " + minute);
            }
            Expect(shop.Moves("lost-reply").Count == 1 && shop.Claim("lost-reply") is { PlayerId: "device-b", AckedUtc: null } claim &&
                claim.BoundUtc == bound, "a retry changed the claim");
        });

        await test($"handover ({label}): an order whose grant was reported saved never moves", async () =>
        {
            var shop = new Shop(app, open);
            shop.Play.Orders["saved"] = new Order(Gems);
            Expect(await shop.Ask("saved", "device-a", 0) == "paid", "first device");
            Expect(shop.Saved("saved", "device-a", 0) == "saved" && shop.Saved("saved", "device-a", 5) == "saved", "report and repeat");
            // Final from the start: waiting cannot help, so it is never told to ask later.
            foreach (double minute in new double[] { 6, 15, 60 * 24, 60 * 24 * 60 })
                Expect(await shop.Ask("saved", "device-b", minute) == Owned, "second device at minute " + minute);
            Expect(await shop.Ask("saved", "device-a", 60 * 24 * 61) == "paid" && shop.Paid("saved") == 1 && shop.Moves("saved").Count == 0, "owner keeps the order");

            // The first device's late report must not close or steal the second device's order.
            shop.Play.Orders["late"] = new Order(Gems);
            await shop.Ask("late", "device-a", 0);
            Expect(await shop.Ask("late", "device-b", 20) == "paid", "handover without a report");
            Expect(shop.Saved("late", "device-a", 21) == Owned && shop.Claim("late") is { PlayerId: "device-b", AckedUtc: null }, "late report");
            Expect(shop.Saved("late", "device-b", 22) == "saved" && await shop.Ask("late", "device-c", 90) == Owned, "holder's report");
        });

        await test($"handover ({label}): a refunded order never moves, even if Google later calls it purchased", async () =>
        {
            // Revoked: the main reply says cancelled. Paid back: Google keeps the purchase but its order says REFUNDED,
            // which the first device keeps, as the live server decides it.
            foreach (var (token, refunded, owner) in new[] { ("revoked", Order.Cancelled(Gems), "refunded"), ("paid-back", Order.PaidBack(Gems), "paid") })
            {
                var shop = new Shop(app, open);
                shop.Play.Orders[token] = new Order(Gems);
                Expect(await shop.Ask(token, "device-a", 0) == "paid", "first device");
                shop.Play.Orders[token] = refunded;
                Expect(await shop.Ask(token, "device-b", 10) == Owned && await shop.Ask(token, "device-b", 20) == Owned, token + ": second device after the refund");
                Expect(await shop.Ask(token, "device-a", 21) == owner, token + ": first device after the refund");
                shop.Play.Orders[token] = new Order(Gems);
                Expect(await shop.Ask(token, "device-b", 60) == Owned && await shop.Ask(token, "device-a", 61) == owner, token + ": refund forgotten");
                Expect(shop.Moves(token).Count == 0, token + ": moved");
            }
            var moved = new Shop(app, open);
            moved.Play.Orders["refund-after"] = new Order(Gems);
            await moved.Ask("refund-after", "device-a", 0);
            Expect(await moved.Ask("refund-after", "device-b", 20) == "paid", "handover before the refund");
            moved.Play.Orders["refund-after"] = Order.Cancelled(Gems);
            Expect(await moved.Ask("refund-after", "device-b", 40) == "refunded" && await moved.Ask("refund-after", "device-c", 60) == Owned, "refund after the handover");
        });

        await test($"handover ({label}): two devices racing for the one handover, exactly one gets it", async () =>
        {
            var shop = new Shop(app, open);
            for (int round = 0; round < 25; round++)
            {
                string token = "race-" + round;
                shop.Play.Orders[token] = new Order(Gems);
                Expect(await shop.Ask(token, "device-a", 0) == "paid", "first device");
                using var gate = new Barrier(2);
                var answers = await Task.WhenAll(new[] { "device-b", "device-c" }.Select(device => Task.Run(() =>
                {
                    gate.SignalAndWait();
                    return shop.Ask(token, device, 15);
                })));
                Expect(answers.Count(a => a == "paid") == 1 && answers.Count(a => a == Owned) == 1, $"round {round}: {string.Join(", ", answers)}");
                string loser = answers[0] == "paid" ? "device-c" : "device-b";
                Expect(await shop.Ask(token, loser, 31) == Owned && await shop.Ask(token, loser, 60 * 24) == Owned, $"round {round}: loser paid later");
                Expect(shop.Moves(token).Count == 1 && shop.Paid(token) == 2, $"round {round}: moves {shop.Moves(token).Count}, paid {shop.Paid(token)}");
            }
        });
    }

    private static async Task Rollback(string configuration, string app)
    {
        var shop = new Shop(app, () => new PostgresPurchaseStore(configuration));
        shop.Play.Orders["moved-before"] = shop.Play.Orders["bought-during"] = new Order(Gems);
        await shop.Ask("moved-before", "device-a", 0);
        Expect(await shop.Ask("moved-before", "device-b", 20) == "paid", "handover before the rollback");

        // The write the live version (30bfa58) makes on every validation: it does not know the handover columns.
        void LiveVersionValidates(string token, string player) => Sql(configuration, """
            INSERT INTO shorepop_verifier.purchases(store,app_id,transaction_id,player_id,product_id,environment,refunded,expiry_ticks,
              original_ref,signed_payload,signed_date_ms,created_utc,updated_utc,revenue_verified,gross_revenue_micros,
              revenue_currency,revenue_transaction_id,revenue_purchased_at_unix_ms,revenue_refunded,refunded_revenue_order_ids_json,test_order)
            VALUES(@s,@a,@t,@p,@prod,'Production',FALSE,0,NULL,NULL,1,@now,@now,TRUE,1990000,'USD',@order,1,FALSE,'[]',FALSE)
            ON CONFLICT(store,app_id,transaction_id) DO UPDATE SET environment='Production',refunded=FALSE,expiry_ticks=0,
              original_ref=NULL,signed_payload=NULL,signed_date_ms=1,updated_utc=@now,
              revenue_verified=TRUE,gross_revenue_micros=1990000,revenue_currency='USD',revenue_transaction_id=@order,revenue_purchased_at_unix_ms=1,
              revenue_refunded=FALSE,refunded_revenue_order_ids_json='[]',test_order=FALSE;
            INSERT INTO shorepop_verifier.claims(store,app_id,transaction_id,player_id,created_utc) VALUES(@s,@a,@t,@p,@now)
            ON CONFLICT(store,app_id,transaction_id,player_id) DO NOTHING;
            """, ("s", ShorepopCatalog.GoogleStore), ("a", app), ("t", token), ("p", player), ("prod", Gems), ("order", OrderIdPrefix + token),
            ("now", Start.AddMinutes(60).UtcDateTime.ToString("O")));
        LiveVersionValidates("moved-before", "device-b");
        LiveVersionValidates("bought-during", "device-a");

        Expect(await shop.Ask("moved-before", "device-c", 60 * 24) == Owned && await shop.Ask("moved-before", "device-a", 60 * 24) == Owned, "moved twice after the redeploy");
        var holder = await shop.Validate("moved-before", "device-b", 60 * 24);
        Expect(holder is { Refunded: false, HandedOver: true, RevenueVerified: false, GrossRevenueMicros: 0 }, "holder after the redeploy");
        Expect(shop.Moves("moved-before").Count == 1, "moves after the redeploy");
        Expect(await shop.Ask("bought-during", "device-b", 60 * 24) == "paid" && await shop.Ask("bought-during", "device-c", 60 * 48) == Owned, "an order bought during the rollback moves once");
    }

    // 2026-12-22: one wrong v1 answer took a paid order and No Ads away for good.
    private static async Task WrongCancelledAnswer()
    {
        foreach (string product in new[] { Gems, NoAds })
        {
            var store = new InMemoryPurchaseStore();
            var shop = new Shop(ShorepopCatalog.GooglePackageId, () => store);
            PurchaseRecord Row(string device) => store.List(device, ShorepopCatalog.GoogleStore, ShorepopCatalog.GooglePackageId).Single();

            shop.Play.Orders["bought-during"] = new Order(product) { V1 = OldLookup(state: 1) };
            var first = await shop.Validate("bought-during", "device-a", 0);
            Expect(first is { Refunded: false, RevenueRefunded: false, RevenueVerified: true, GrossRevenueMicros: 1_990_000 }, product + ": a paid order was not delivered");
            var kept = (await shop.Reconcile("device-a", 1)).Single();
            Expect(!kept.Refunded && Row("device-a") is { Refunded: false, RevenueRefunded: false, HandedOver: false }, product + ": the wrong answer was written down");
            shop.Play.Orders["bought-during"] = new Order(product);
            Expect(await shop.Ask("bought-during", "device-a", 2) == "paid" && !(await shop.Reconcile("device-a", 3)).Single().Refunded, product + ": after Google corrects itself");

            // Control: the main reply's cancellation is still a refund, and is remembered.
            shop.Play.Orders["bought-during"] = Order.Cancelled(product);
            Expect(await shop.Ask("bought-during", "device-a", 4) == "refunded" && Row("device-a").Refunded, product + ": a real cancellation was ignored");
            shop.Play.Orders["bought-during"] = new Order(product);
            Expect(await shop.Ask("bought-during", "device-a", 5) == "refunded", product + ": a real cancellation was forgotten");
        }

        // All it can do is hold a handover, for as long as it disagrees.
        foreach (var (name, answer) in new[] { ("cancelled", OldLookup(state: 1)), ("pending", OldLookup(state: 2)), ("used", OldLookup(used: 1)) })
        {
            var store = new InMemoryPurchaseStore();
            var shop = new Shop(ShorepopCatalog.GooglePackageId, () => store);
            shop.Play.Orders["order"] = new Order(Gems);
            Expect(await shop.Ask("order", "device-a", 0) == "paid", "first device");
            shop.Play.Orders["order"] = new Order(Gems) { V1 = answer };
            Expect(await shop.Ask("order", "device-b", 20) == Owned && shop.Moves("order").Count == 0, "v1 " + name + ": moved while Google disagrees with itself");
            Expect(await shop.Validate("order", "device-a", 21) is { Refunded: false, Consumed: false, ConsumptionStateKnown: true }, "v1 " + name + ": changed what the owner gets");
            shop.Play.Orders["order"] = new Order(Gems);
            Expect(await shop.Ask("order", "device-b", 40) == "paid", "v1 " + name + ": still held after Google corrects itself");
        }
    }

    private static async Task OldLookupOutage()
    {
        var replies = new Dictionary<string, Answer>
        {
            ["400"] = Reply(400), ["401"] = Reply(401), ["403"] = Reply(403), ["404"] = Reply(404), ["408"] = Reply(408),
            ["410"] = Reply(410), ["429"] = Reply(429), ["500"] = Reply(500), ["502"] = Reply(502), ["503"] = Reply(503),
            // An error page that happens to carry the cancelled value is still an error.
            ["503 with a cancelled body"] = Reply(503, """{"purchaseState":1}"""),
            ["empty"] = Reply(200, ""), ["not json"] = Reply(200, "<html>busy</html>"), ["cut off"] = Reply(200, """{"purchaseState":1"""),
            ["array"] = Reply(200, "[]"), ["null"] = Reply(200, "null"), ["no state"] = Reply(200, "{}"), ["null state"] = Reply(200, """{"purchaseState":null}"""),
            ["text state"] = Reply(200, """{"purchaseState":"1"}"""), ["true state"] = Reply(200, """{"purchaseState":true}"""),
            ["fraction state"] = Reply(200, """{"purchaseState":1.5}"""),
            ["no connection"] = (_, _) => throw new HttpRequestException("scripted"),
            ["reset"] = (_, _) => Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new BrokenContent() }),
            ["no answer"] = async (_, cancel) => { await Task.Delay(Timeout.Infinite, cancel); return await Json(HttpStatusCode.OK, "{}"); },
        };
        foreach (string product in new[] { Gems, NoAds })
        foreach (var (name, reply) in replies)
        {
            var store = new InMemoryPurchaseStore();
            var shop = new Shop(ShorepopCatalog.GooglePackageId, () => store);
            shop.Play.Orders["order"] = new Order(product) { V1 = reply };
            Expect(await shop.Ask("order", "device-a", 0) == "paid", $"{product}, v1 {name}: first answer was not a paid order");
            var row = (await shop.Reconcile("device-a", 1)).Single();
            Expect(!row.Refunded && !store.List("device-a", ShorepopCatalog.GoogleStore, ShorepopCatalog.GooglePackageId).Single().Refunded,
                $"{product}, v1 {name}: reconcile recorded a refund");
            if (product != Gems) continue;
            Expect(await shop.Ask("order", "device-b", 60) == "paid", $"v1 {name}: the handover needed v1");
            Expect(await shop.Ask("order", "device-c", 120) == Owned, $"v1 {name}: the order moved twice");
        }

        foreach (string product in new[] { Gems, NoAds })
        {
            var store = new InMemoryPurchaseStore();
            var shop = new Shop(ShorepopCatalog.GooglePackageId, () => store);
            shop.Play.Orders["order"] = new Order(product);
            Expect(await shop.Ask("order", "device-a", 0) == "paid", "control: first answer");
            // The main lookup failing is "ask again", and leaves the stored order alone.
            foreach (int code in new[] { 429, 500, 503 })
            {
                shop.Play.Orders["order"] = new Order(product) { V2 = Reply(code) };
                Expect(await shop.Ask("order", "device-a", 1) == "google_api_unavailable", $"v2 {code}");
            }
            shop.Play.Orders["order"] = new Order(product);
            Expect(await shop.Ask("order", "device-a", 2) == "paid", "after the outage");
        }
    }

    private static async Task ConsumptionStateShape()
    {
        // Google API definition androidpublisher v3, revision 20261216: ProductPurchaseV2.productLineItem[].productOfferDetails.consumptionState.
        var shapes = new (string Name, string Item, string Top, bool Known, bool Consumed)[]
        {
            ("unused", ""","productOfferDetails":{"quantity":1,"consumptionState":"CONSUMPTION_STATE_YET_TO_BE_CONSUMED"}""", "", true, false),
            ("used", ""","productOfferDetails":{"quantity":1,"consumptionState":"CONSUMPTION_STATE_CONSUMED"}""", "", true, true),
            ("not given", ""","productOfferDetails":{"quantity":1}""", "", false, false),
            ("no details", "", "", false, false),
            ("unspecified", ""","productOfferDetails":{"consumptionState":"CONSUMPTION_STATE_UNSPECIFIED"}""", "", false, false),
            ("v1 number", ""","productOfferDetails":{"consumptionState":0}""", "", false, false),
            ("null", ""","productOfferDetails":{"consumptionState":null}""", "", false, false),
            ("on the line item", ""","consumptionState":"CONSUMPTION_STATE_YET_TO_BE_CONSUMED","productOfferDetails":{"quantity":1}""", "", false, false),
            ("at the top", ""","productOfferDetails":{"quantity":1}""", ""","consumptionState":"CONSUMPTION_STATE_YET_TO_BE_CONSUMED" """, false, false),
        };
        foreach (var (name, item, top, known, consumed) in shapes)
        {
            var store = new InMemoryPurchaseStore();
            var shop = new Shop(ShorepopCatalog.GooglePackageId, () => store);
            string body = """{"purchaseStateContext":{"purchaseState":"PURCHASED"},"productLineItem":[{"productId":""" + $"\"{Gems}\"{item}}}]{top}}}";
            shop.Play.Orders["order"] = new Order(Gems) { V2 = Reply(200, body) };
            var first = await shop.Validate("order", "device-a", 0);
            Expect(first.ConsumptionStateKnown == known && first.Consumed == consumed && !first.Refunded, $"{name}: known {first.ConsumptionStateKnown}, consumed {first.Consumed}");
            // v1 says purchased and unused here, which is not enough on its own.
            Expect(await shop.Ask("order", "device-b", 10) == (known && !consumed ? Held : Owned), name + ": inside the hold");
            Expect(await shop.Ask("order", "device-b", 20) == (known && !consumed ? "paid" : Owned), name + ": handover");
        }
    }

    /// <summary>One Google app with its scripted Play account, asked by any number of devices.</summary>
    private sealed class Shop(string app, Func<IPurchaseStore> open)
    {
        public PlayServer Play { get; } = new();
        private readonly ConcurrentDictionary<(string Token, string Device), bool> paid = new();

        private PurchaseService Service(double minute) => new(Apple,
            new AppleTransactionChecker(Apple, ShorepopCatalog.AppleBundleId, AppleTransactionChecker.DefaultEnvironments),
            new FakeApple(), new GooglePlayApi(new HttpClient(Play, disposeHandler: false), ServiceAccount), open(), app,
            NullLogger<PurchaseService>.Instance, clock: () => Start.AddMinutes(minute));

        public Task<ValidatedNativePurchase> Validate(string token, string device, double minute) =>
            Service(minute).ValidateAsync(device, new NativePurchaseProof
            {
                Store = ShorepopCatalog.GoogleStore, ApplicationId = app, ProductId = Play.Orders[token].Product, TransactionId = token,
            }, default);

        /// <summary>What the device does with the answer: "paid", "refunded" or the refusal code.</summary>
        public async Task<string> Ask(string token, string device, double minute)
        {
            try
            {
                if ((await Validate(token, device, minute)).Refunded) return "refunded";
                paid[(token, device)] = true;
                return "paid";
            }
            catch (VerifierRefusal refusal)
            {
                // Versions up to 1.4.1 know no code: they read a 409 as final and would close the shop on a 503.
                Expect(refusal.Status == (refusal.Code is Owned or Held ? 409 : 503), "refusal status " + refusal.Status + " " + refusal.Code);
                return refusal.Code;
            }
        }

        public string Saved(string token, string device, double minute)
        {
            try { return Service(minute).Ack(device, new AckRequest { Store = ShorepopCatalog.GoogleStore, TransactionId = token }).Acked ? "saved" : "no"; }
            catch (VerifierRefusal refusal) { return refusal.Code; }
        }

        public Task<IReadOnlyList<ValidatedNativePurchase>> Reconcile(string device, double minute) =>
            Service(minute).ReconcileAsync(device, new ReconcileRequest { Store = ShorepopCatalog.GoogleStore, ApplicationId = app }, default);

        public int Paid(string token) => paid.Keys.Count(k => k.Token == token);
        public IReadOnlyList<TransferRecord> Moves(string token) => open().Transfers(ShorepopCatalog.GoogleStore, app, token);
        public ClaimInfo Claim(string token) => open().Claims(ShorepopCatalog.GoogleStore, app, token).Single();
    }

    private delegate Task<HttpResponseMessage> Answer(string token, CancellationToken cancel);

    /// <summary>A Play order: Google's productsv2 reply, its older v1 reply and its orders.get reply, in their published shapes.</summary>
    private sealed class Order(string product, string state = "PURCHASED", string order = "PROCESSED")
    {
        public string Product => product;
        public Answer V2 { get; init; } = (token, _) => Json(HttpStatusCode.OK, new
        {
            kind = "androidpublisher#productPurchaseV2",
            productLineItem = new[] { new { productId = product, productOfferDetails = new { quantity = 1, refundableQuantity = 1, consumptionState = "CONSUMPTION_STATE_YET_TO_BE_CONSUMED" } } },
            purchaseStateContext = new { purchaseState = state },
            orderId = OrderIdPrefix + token,
            purchaseCompletionTime = "2026-12-22T11:59:00Z",
        });
        public Answer V1 { get; init; } = OldLookup(state == "CANCELLED" ? 1 : 0);
        public Answer Economics => (token, _) => Json(HttpStatusCode.OK, new
        {
            orderId = OrderIdPrefix + token, purchaseToken = token, state = order,
            orderHistory = new { processedEvent = new { eventTime = "2026-12-22T11:59:00Z" } },
            lineItems = new[] { new { productId = product, oneTimePurchaseDetails = new { quantity = 1 } } },
            total = new { currencyCode = "USD", units = "1", nanos = 990000000 },
        });
        public static Order Cancelled(string product) => new(product, state: "CANCELLED");
        public static Order PaidBack(string product) => new(product, order: "REFUNDED");
    }

    private const string OrderIdPrefix = "GPA.";

    private static Answer OldLookup(int state = 0, int used = 0) => (token, _) => Json(HttpStatusCode.OK,
        new { kind = "androidpublisher#productPurchase", orderId = OrderIdPrefix + token, purchaseState = state, consumptionState = used, acknowledgementState = 0 });

    private static Answer Reply(int code, string body = "{}") => (_, _) => Json((HttpStatusCode)code, body);

    private sealed class PlayServer : HttpMessageHandler
    {
        public ConcurrentDictionary<string, Order> Orders { get; } = new();

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancel)
        {
            if (request.RequestUri!.Host == "oauth2.googleapis.com")
                return Json(HttpStatusCode.OK, """{"access_token":"test-bearer","expires_in":3600}""");
            string path = request.RequestUri.AbsolutePath, last = path[(path.LastIndexOf('/') + 1)..];
            if (path.Contains("/purchases/productsv2/", StringComparison.Ordinal)) return Orders[last].V2(last, cancel);
            if (path.Contains("/purchases/products/", StringComparison.Ordinal)) return Orders[last].V1(last, cancel);
            if (path.Contains("/orders/" + OrderIdPrefix, StringComparison.Ordinal))
                return Orders[last[OrderIdPrefix.Length..]].Economics(last[OrderIdPrefix.Length..], cancel);
            return Json(HttpStatusCode.NotFound, "{}");
        }
    }

    private sealed class BrokenContent : HttpContent
    {
        protected override Task SerializeToStreamAsync(Stream stream, TransportContext? context) => throw new IOException("scripted");
        protected override bool TryComputeLength(out long length) { length = 0; return false; }
    }

    private static Task<HttpResponseMessage> Json(HttpStatusCode status, object body) => Task.FromResult(new HttpResponseMessage(status)
    {
        Content = new StringContent(body as string ?? JsonSerializer.Serialize(body), Encoding.UTF8, "application/json"),
    });

    private static string NewServiceAccount()
    {
        using var rsa = RSA.Create(2048);
        return JsonSerializer.Serialize(new { client_email = "verifier@test.invalid", private_key = rsa.ExportPkcs8PrivateKeyPem(), token_uri = "https://oauth2.googleapis.com/token" });
    }

    private static void Sql(string configuration, string sql, params (string Name, object Value)[] arguments)
    {
        using var connection = new NpgsqlConnection(PostgresPurchaseStore.NormalizeConnectionString(configuration));
        connection.Open();
        using var command = new NpgsqlCommand(sql, connection);
        foreach (var (name, value) in arguments) command.Parameters.AddWithValue(name, value);
        command.ExecuteNonQuery();
    }
}
