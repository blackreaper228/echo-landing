import { useEffect, useRef } from 'react'
import type { AnimationItem } from 'lottie-web'
import animojiMask from './lottie/animoji_mask.json'

const animations = {
  mask: animojiMask,
} as const

export type LottieIconName = keyof typeof animations

export function LottieHoverIcon({ name }: { name: LottieIconName }) {
  const containerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const trigger = container.closest('button')
    let anim: AnimationItem | null = null
    let cancelled = false
    let hovering = false

    const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      if (trigger?.disabled) return
      hovering = true
      if (!anim || reducedMotion()) return
      anim.setDirection(1)
      anim.goToAndPlay(0, true)
    }

    const onLeave = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      hovering = false
    }

    trigger?.addEventListener('pointerenter', onEnter)
    trigger?.addEventListener('pointerleave', onLeave)

    void import('lottie-web/build/player/lottie_svg').then((mod) => {
      if (cancelled || !containerRef.current) return
      const lottie = mod.default
      const instance = lottie.loadAnimation({
        container: containerRef.current,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        animationData: structuredClone(animations[name]),
      })
      instance.goToAndStop(0, true)
      anim = instance

      if (hovering && !trigger?.disabled && !reducedMotion()) {
        instance.setDirection(1)
        instance.goToAndPlay(0, true)
      }
    })

    return () => {
      cancelled = true
      trigger?.removeEventListener('pointerenter', onEnter)
      trigger?.removeEventListener('pointerleave', onLeave)
      anim?.destroy()
    }
  }, [name])

  return <span ref={containerRef} className="echo-lottie-icon" aria-hidden="true" />
}
