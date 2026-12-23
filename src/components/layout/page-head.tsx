import { Container } from './container'

/** The dark water at the top of a text page. The rope below it starts the light part. */
export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <>
      <div className="page-head">
        <Container className="py-10 sm:py-14">
          <h1 className="text-4xl leading-tight sm:text-6xl">{title}</h1>
          {children}
        </Container>
      </div>
      <div className="rope" />
    </>
  )
}
