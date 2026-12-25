import { useEffect, useRef } from 'react'
import type { AnimationItem } from 'lottie-web'
import animojiMute from './lottie/animoji_mute.json'
import animojiUnmute from './lottie/animoji_unmute.json'
import animojiSound from './lottie/animoji_sound.json'
import animojiCamera from './lottie/animoji_camera.json'
import animojiCameraOff from './lottie/animoji_camera_off.json'
import animojiScreen from './lottie/animoji_screen.json'
import animojiSettings from './lottie/animoji_settings.json'
import animojiMicro from './lottie/animoji_micro.json'
import animojiLeave from './lottie/animoji_leave.json'
import animojiMask from './lottie/animoji_mask.json'

const animations = {
  mute: animojiMute,
  unmute: animojiUnmute,
  sound: animojiSound,
  camera: animojiCamera,
  cameraOff: animojiCameraOff,
  screen: animojiScreen,
  settings: animojiSettings,
  micro: animojiMicro,
  leave: animojiLeave,
  mask: animojiMask,
} as const

export type LottieIconName = keyof typeof animations

type Props = {
  name: LottieIconName
  mode?: 'oneshot' | 'toggle'
}

export function LottieHoverIcon({ name, mode = 'oneshot' }: Props) {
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
      if (!anim) return
      if (reducedMotion()) {
        if (mode === 'toggle') anim.goToAndStop(anim.totalFrames - 1, true)
        return
      }
      if (mode === 'toggle') {
        anim.setDirection(1)
        anim.play()
      } else {
        anim.setDirection(1)
        anim.goToAndPlay(0, true)
      }
    }

    const onLeave = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      hovering = false
      if (!anim || mode !== 'toggle') return
      if (reducedMotion()) {
        anim.goToAndStop(0, true)
        return
      }
      anim.setDirection(-1)
      anim.play()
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

      if (hovering && !trigger?.disabled) {
        if (reducedMotion()) {
          if (mode === 'toggle') instance.goToAndStop(instance.totalFrames - 1, true)
        } else {
          instance.setDirection(1)
          instance.goToAndPlay(0, true)
        }
      }
    })

    return () => {
      cancelled = true
      trigger?.removeEventListener('pointerenter', onEnter)
      trigger?.removeEventListener('pointerleave', onLeave)
      anim?.destroy()
    }
  }, [name, mode])

  return <span ref={containerRef} className="echo-lottie-icon" aria-hidden="true" />
}
