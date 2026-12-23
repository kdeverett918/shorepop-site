'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

type Connection = { saveData?: boolean }

/**
 * Eight seconds of real play, without sound. The first picture is an ordinary image, so it is there at once. The film
 * is fetched after the page has loaded, and never for somebody who asked for less motion or for less data: they get the
 * picture and a play button.
 */
export function HeroFilm() {
  const film = useRef<HTMLVideoElement>(null)
  const wanted = useRef(false)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = film.current
    if (!video) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const connection = (navigator as Navigator & { connection?: Connection }).connection
    const start = () => {
      wanted.current = true
      video.play().catch(() => {
        // The browser refused to start it by itself. The picture and the play button stay.
        wanted.current = false
      })
    }
    const free = !calm && !connection?.saveData
    if (free && document.readyState === 'complete') start()
    else if (free) window.addEventListener('load', start, { once: true })

    // Out of sight it rests, and goes on when it is back, unless the visitor paused it.
    const sight = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause()
      else if (wanted.current) video.play().catch(() => {})
    })
    sight.observe(video)
    return () => {
      window.removeEventListener('load', start)
      sight.disconnect()
    }
  }, [])

  function toggle() {
    const video = film.current
    if (!video) return
    wanted.current = video.paused
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }

  return (
    <div className="film">
      <Image
        src="/img/tide/play-first.webp"
        alt="Real play: a wooden boat pulls a golden rope around chests, coins and crystals, one turn away from closing the loop."
        width={540}
        height={900}
        loading="eager"
        fetchPriority="high"
        className="film-fill"
      />
      <video
        ref={film}
        className="film-fill"
        style={{ opacity: started ? 1 : 0 }}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setStarted(true)
          setPlaying(true)
        }}
        onPause={() => setPlaying(false)}
      >
        <source src="/img/tide/play.webm" type="video/webm" />
        <source src="/img/tide/play.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        className="film-button"
        aria-label={playing ? 'Pause the film' : 'Play the film'}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          {playing ? (
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          ) : (
            <path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8A1 1 0 0 0 8 5.2z" />
          )}
        </svg>
      </button>
    </div>
  )
}
