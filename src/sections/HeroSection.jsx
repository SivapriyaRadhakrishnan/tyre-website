import { useRef } from 'react'
import { gsap } from '../animations/scrollController'
import { useGsap } from '../animations/hooks'
import { ArrowRight, MouseIcon } from '../components/Icons'
import { site } from '../config/site'

export default function HeroSection() {
  const root = useRef()

  useGsap(root, (_, { reduced }) => {
    const q = gsap.utils.selector(root)

    // Intro once the 3D scene is on screen.
    const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
    intro
      .from(q('.hero__counter'), { autoAlpha: 0, x: reduced ? 0 : -20, duration: 0.8 })
      .from(q('.hero__line'), { yPercent: reduced ? 0 : 110, autoAlpha: 0, duration: 1.1, stagger: 0.12 }, '-=0.5')
      .from(q('.hero__copy, .hero__actions, .hero__scroll'), { autoAlpha: 0, y: reduced ? 0 : 20, duration: 0.9, stagger: 0.1 }, '-=0.6')

    const play = () => intro.play()
    if (document.documentElement.classList.contains('tyre-ready')) play()
    else window.addEventListener('tyre:ready', play, { once: true })

    // Copy leaves as the tyre starts travelling.
    gsap.to(q('.hero__content'), {
      autoAlpha: 0,
      y: reduced ? 0 : -80,
      ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top top', end: '60% top', scrub: true },
    })
    gsap.to(q('.hero__scroll-inner'), {
      autoAlpha: 0,
      ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top top', end: '15% top', scrub: true },
    })
    // Chapter line fills across the four story chapters.
    gsap.fromTo(
      q('.hero__counter-fill'),
      { scaleX: 0.25 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      },
    )

    return () => window.removeEventListener('tyre:ready', play)
  })

  return (
    <section className="hero" id="hero" ref={root} aria-label="Introduction">
      <div className="hero__content container">
        <div className="hero__counter">
          <span>01 / 04</span>
          <span className="hero__counter-track">
            <span className="hero__counter-fill" />
          </span>
        </div>

        <h1 className="hero__title">
          <span className="hero__mask"><span className="hero__line">Engineered</span></span>
          <span className="hero__mask"><span className="hero__line">For a smoother</span></span>
          <span className="hero__mask"><span className="hero__line hero__line--accent">Journey</span></span>
        </h1>

        <p className="hero__copy">{site.tagline}</p>

        <div className="hero__actions">
          <a className="circle-cta" href="#performance">
            <span className="circle-cta__ring">
              <ArrowRight />
            </span>
            <span className="circle-cta__label">Explore Now</span>
          </a>
        </div>
      </div>

      <a className="hero__scroll" href="#performance" aria-label="Scroll down">
        <span className="hero__scroll-inner">
          <MouseIcon />
          <span>Scroll Down</span>
        </span>
      </a>
    </section>
  )
}
