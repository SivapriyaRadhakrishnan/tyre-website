import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from './scrollController'

/**
 * Tracks a section's scroll progress (0..1) in a ref without re-rendering.
 * Defaults to the sticky-stage range: section top at viewport top → section bottom at viewport bottom.
 */
export function useScrollProgress(sectionRef, { start = 'top top', end = 'bottom bottom' } = {}) {
  const progress = useRef(0)
  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start,
      end,
      onUpdate: (self) => (progress.current = self.progress),
      onRefresh: (self) => (progress.current = self.progress),
    })
    return () => st.kill()
  }, [sectionRef, start, end])
  return progress
}

/**
 * Scoped GSAP setup with automatic cleanup. `setup(ctx, { reduced })` runs inside a
 * gsap.context bound to `scopeRef`, so every tween/ScrollTrigger it creates is reverted
 * on unmount.
 */
export function useGsap(scopeRef, setup, deps = []) {
  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context((self) => setup(self, { reduced }), scopeRef)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/**
 * Standard entrance reveal for elements marked [data-reveal] inside `scopeRef`.
 * Optional data-reveal-delay="0.1" offsets an element (for manual staggering).
 */
export function useReveal(scopeRef) {
  useGsap(scopeRef, (_, { reduced }) => {
    const els = gsap.utils.toArray('[data-reveal]', scopeRef.current)
    els.forEach((el) => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: reduced ? 0 : 40 },
        {
          autoAlpha: 1,
          y: 0,
          duration: reduced ? 0.3 : 1,
          ease: 'power3.out',
          delay: Number(el.dataset.revealDelay || 0),
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        },
      )
    })
  })
}
