import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, AudioLines, Camera, CameraOff, ChevronRight, Clapperboard, Cloud, Download, Drama, FlaskConical, Gamepad2, Maximize, Mic, MicOff, MicVocal, MonitorOff, MonitorUp, Pause, PhoneOff, Play, Send, Server, Settings2, Smartphone, Users, Volume2, VolumeX, X } from 'lucide-react'
import { LottieHoverIcon } from './LottieHoverIcon'

const publicFile = (file: string) => import.meta.env.BASE_URL + file
const assets = publicFile('assets/')
const telegramBotBase = 'https://t.me/EchoVoiceBot'

function getTelegramBotUrl() {
  if (typeof window === 'undefined') return telegramBotBase
  const source = (new URLSearchParams(window.location.search).get('utm_source') ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)
  return source ? `${telegramBotBase}?start=${source}` : telegramBotBase
}
const wrap = 'mx-auto w-full max-w-[1240px] px-5 sm:px-10'
const primary = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#f1f1f1] px-5 text-sm font-semibold text-[#141414] transition-colors hover:bg-[#d4d4d4]'
const secondary = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-white/20 bg-[#161616] px-5 text-sm font-medium text-white transition-colors hover:bg-[#282828]'
const muted = 'text-[#b9b9b9]'
const card = 'overflow-hidden rounded-[22px] border border-white/11 bg-[#151515]'
const ink = 'text-[#555]'
const lightAction = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-[#171717] px-5 text-sm font-semibold text-white hover:bg-[#383838]'
const lightOutline = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-[#c8c8c8] bg-white px-5 text-sm font-medium text-[#171717] hover:bg-[#f2f2f2]'
const pointerLight = 'echo-pointer-light pointer-events-none absolute inset-0'

// Bind short Russian function words to the next word, even when several occur in a row.
function ru(text: string) {
  return text.replace(/(?<![^\s«(])(в|во|к|ко|с|со|у|о|об|от|до|из|за|на|не|ни|по|под|при|над|без|для|про|через|между|после|перед|вместо|и|а|но|или|да|ли|же|бы) (?=[А-Яа-яЁёA-Za-z\d«(])/giu, '$1\u00a0')
}

function followPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
  const node = event.currentTarget
  const { left, top, width, height } = node.getBoundingClientRect()
  // Use the same pixel coordinate space as the absolutely positioned light layer.
  const x = event.clientX - left - node.clientLeft
  const y = event.clientY - top - node.clientTop
  node.style.setProperty('--mx', `${x}px`)
  node.style.setProperty('--my', `${y}px`)
  node.style.setProperty('--light-active', '1')
  node.style.setProperty('--px', `${(x / Math.max(width, 1) - 0.5) * 16}px`)
  node.style.setProperty('--py', `${(y / Math.max(height, 1) - 0.5) * 16}px`)
}

function resetPointer(event: PointerEvent<HTMLElement>) {
  // Keep the last light position until its opacity finishes fading out.
  event.currentTarget.style.setProperty('--light-active', '0')
  for (const key of ['--px', '--py']) event.currentTarget.style.removeProperty(key)
}

const icons = {
  arrow: ArrowRight, up: ArrowUp, upRight: ArrowUpRight, down: ArrowDown, play: Play, pause: Pause,
  sound: Volume2, mute: VolumeX, film: Clapperboard, game: Gamepad2, expand: Maximize,
  download: Download, server: Server, cloud: Cloud, plane: Send, close: X, mic: Mic,
  screen: MonitorUp, wave: AudioLines, soundpad: MicVocal, mobile: Smartphone, flask: FlaskConical, users: Users,
  chevron: ChevronRight, micOff: MicOff, camera: Camera, cameraOff: CameraOff, screenOff: MonitorOff,
  settings: Settings2, masks: Drama, hangup: PhoneOff,
} as const

function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  const LucideIcon = icons[name]
  return <LucideIcon aria-hidden="true" size={size} strokeWidth={1.65} className="shrink-0" />
}

const telegramPlanePath = 'M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z'

function TelegramIcon({ size = 20 }: { size?: number }) {
  const clipId = `tg-clip-${useId().replace(/:/g, '')}`
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className="shrink-0">
    <defs>
      <clipPath id={clipId}>
        <circle cx="12" cy="12" r="12" />
      </clipPath>
    </defs>
    <g clipPath={`url(#${clipId})`}>
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <path d={telegramPlanePath} className="echo-tg-plane echo-tg-plane-out" />
      <path d={telegramPlanePath} className="echo-tg-plane echo-tg-plane-in" />
    </g>
  </svg>
}

const yandexMetrikaId = 115708393

declare global {
  interface Window {
    ym?: (id: number, method: string, ...args: unknown[]) => void
  }
}

function trackBotClick(placement: string) {
  try {
    window.ym?.(yandexMetrikaId, 'reachGoal', 'bot_click', { placement })
  } catch {
    // Ignore analytics errors if blocked.
  }
}

function BotCta({ href, placement = 'default', className = '' }: { href: string; placement?: string; className?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackBotClick(placement)} className={`echo-cta-btn ${className}`}>
    <span className="echo-cta-icon"><TelegramIcon size={19} /></span>
    <span>Хочу в бета-тест</span>
  </a>
}

function Art({ src, alt = '', className = '', fallback }: { src: string; alt?: string; className?: string; fallback?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return fallback ? <span className={`${className} grid place-items-center bg-[#222] p-2 text-center text-sm text-white`}>{fallback}</span> : null
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />
}

function Logo() {
  return <Art src={publicFile('echo-logo.png')} alt="Echo" fallback="Echo" className="block h-[25px] w-auto shrink-0 select-none" />
}

const bgWaves = [
  { id: 1, w: 1100, h: 1120, stroke: 2.2, blurMin: 2.4, blurMax: 18, opacity: 0.42, depth: 0.55, spawnDelay: '0.05s', breatheDelay: '1.65s' },
  { id: 2, w: 2300, h: 2220, stroke: 2.1, blurMin: 1.2, blurMax: 20, opacity: 0.24, depth: 0.9, spawnDelay: '0.24s', breatheDelay: '1.95s' },
  { id: 3, w: 3820, h: 3540, stroke: 2.2, blurMin: 1.8, blurMax: 24, opacity: 0.13, depth: 1.25, spawnDelay: '0.44s', breatheDelay: '2.25s' },
] as const

const waveBlurBands = [
  { key: 'b0', t: 0, strokeScale: 1, stops: [['0%', 0.78], ['18%', 0.64], ['34%', 0.16], ['46%', 0]] },
  { key: 'b1', t: 0.14, strokeScale: 1.05, stops: [['6%', 0], ['22%', 0.56], ['40%', 0.62], ['56%', 0.16], ['68%', 0]] },
  { key: 'b2', t: 0.34, strokeScale: 1.15, stops: [['24%', 0], ['44%', 0.5], ['62%', 0.52], ['78%', 0.14], ['88%', 0]] },
  { key: 'b3', t: 0.63, strokeScale: 1.3, stops: [['44%', 0], ['64%', 0.42], ['80%', 0.36], ['92%', 0.08], ['98%', 0]] },
  { key: 'b4', t: 1, strokeScale: 1.45, stops: [['60%', 0], ['78%', 0.32], ['90%', 0.16], ['100%', 0]] },
] as const

function EchoWaves() {
  const layerRefs = useRef<(HTMLDivElement | null)[]>([])
  const gradPrefix = useId().replace(/:/g, '')

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let raf = 0
    let targetX = 0
    let curX = 0

    const tick = () => {
      curX += (targetX - curX) * 0.07
      bgWaves.forEach((wave, i) => {
        const el = layerRefs.current[i]
        if (el) el.style.transform = `translate3d(${(curX * wave.depth).toFixed(2)}px, 0px, 0)`
      })
      if (Math.abs(targetX - curX) > 0.04) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }

    const schedule = () => { if (!raf) raf = requestAnimationFrame(tick) }

    const onMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const nx = event.clientX / Math.max(window.innerWidth, 1) - 0.5
      targetX = nx * 84
      schedule()
    }

    const onLeave = () => {
      targetX = 0
      schedule()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return <div aria-hidden="true" className="echo-bg-waves">
    {bgWaves.map((wave, i) => {
      const pad = 28
      const cx = wave.w / 2
      const cy = wave.h / 2
      const rx = cx - pad
      const ry = cy - pad
      const focusX = cx - rx * 0.56
      const focusY = cy + ry * 0.83
      const gradR = Math.max(rx, ry) * 0.94
      return <div key={wave.id} ref={el => { layerRefs.current[i] = el }} className="echo-bg-wave-parallax">
        <div className="echo-bg-wave-slot" style={{ width: wave.w, height: wave.h }}>
          <div className="echo-bg-wave-spawn" style={{ '--wave-opacity': wave.opacity, animationDelay: wave.spawnDelay } as CSSProperties}>
            <div className="echo-bg-wave-breathe" style={{ animationDelay: wave.breatheDelay }}>
              <svg width={wave.w} height={wave.h} viewBox={`0 0 ${wave.w} ${wave.h}`} fill="none" overflow="visible" className="block size-full">
                <defs>
                  {waveBlurBands.map(band => <radialGradient key={band.key} id={`${gradPrefix}-w${wave.id}-${band.key}`} gradientUnits="userSpaceOnUse" cx={focusX} cy={focusY} r={gradR}>
                    {band.stops.map(([offset, stopOpacity]) => <stop key={offset} offset={offset} stopColor="#ffffff" stopOpacity={stopOpacity} />)}
                  </radialGradient>)}
                </defs>
                {waveBlurBands.map(band => <g key={band.key} style={{ filter: `blur(${(wave.blurMin + (wave.blurMax - wave.blurMin) * band.t).toFixed(2)}px)` }}>
                  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={`url(#${gradPrefix}-w${wave.id}-${band.key})`} strokeWidth={wave.stroke * band.strokeScale} />
                </g>)}
              </svg>
            </div>
          </div>
        </div>
      </div>
    })}
  </div>
}

const scenes = [
  { id: 'scene', button: 'Игра', name: 'Игровая', text: 'Друг видит каждый поворот и слышит игру, пока вы общаетесь.', icon: 'game' },
  { id: 'film', button: 'Кино', name: 'Кинозал', text: 'Один включает фильм. Остальные слышат и диалоги, и ваши комментарии.', icon: 'film' },
] as const

function Avatar({ src, letter }: { src: string; letter: string }) {
  return <Art src={assets + src} className="size-8 rounded-full border border-white/20 object-cover sm:size-10" fallback={letter} />
}

function StreamDemo({ compact = false, color = false, onFeatureClick }: { compact?: boolean; color?: boolean; onFeatureClick?: () => void }) {
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [status, setStatus] = useState('')
  const [failed, setFailed] = useState(false)
  const media = useRef<HTMLVideoElement>(null)
  const active = scenes[scene]
  const route = publicFile(active.id === 'scene' ? 'echo-gaming-demo' : 'echo-cinema-demo')
  const poster = `${route}.webp`
  const callBtn = 'group grid size-[42px] shrink-0 place-items-center rounded-full border transition-colors'
  const callNeutral = 'border-[#28282b] bg-[#141315] text-[#b4b4b7] hover:bg-[#252528] hover:text-[#f5f5f5]'
  const callDanger = 'border-[#7f1d1d] bg-[#7f1d1d] text-white hover:bg-[#991b1b]'
  const callActive = 'border-[#34d399] bg-[#34d399] text-[#052e25] hover:bg-[#6ee7b7]'
  const callIcon = 'inline-flex transition-transform duration-150 motion-safe:group-hover:scale-110'

  useEffect(() => { if (media.current) media.current.volume = 0.75 }, [scene, failed])

  async function play() {
    if (!media.current) return
    if (!media.current.paused) media.current.pause()
    else try { await media.current.play() } catch { setStatus('Не удалось воспроизвести демо.') }
  }

  return <figure id="demo" className={`scroll-mt-5 text-white ${color ? '' : 'grayscale'}`}>
    <div className={`overflow-hidden border border-white/16 bg-[#101010] ${compact ? 'rounded-xl' : 'rounded-[22px]'}`}>
      <div className="flex min-h-14 items-center justify-center px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="relative grid grid-cols-2 rounded-full bg-[#161616] p-0.5" aria-label="Сценарий трансляции" role="group">
          <span aria-hidden="true" className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-[#383838] transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]" style={{ transform: `translateX(${scene * 100}%)` }} />
          {scenes.map((item, i) => <button key={item.id} type="button" aria-pressed={i === scene} className="relative z-10 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium text-[#737373] transition-colors duration-200 hover:text-[#a8a8a8] aria-pressed:text-white sm:px-4" onClick={() => { if (i !== scene) { media.current?.pause(); setScene(i); setStarted(false); setPlaying(false); setFailed(false); setStatus('') } }}><Icon name={item.icon} size={16} />{item.button}</button>)}
        </div>
      </div>
      <div className={`grid gap-2.5 px-2.5 sm:px-3 ${compact ? '' : 'sm:grid-cols-[minmax(0,1fr)_155px] lg:grid-cols-[minmax(0,1fr)_186px]'}`}>
        <div className={`relative isolate aspect-[16/9] overflow-hidden rounded-[14px] border border-white/10 bg-[#101010] ${color ? '' : 'grayscale'}`}>
          {(!started || failed) && <Art key={route} src={poster} fallback="Предпросмотр трансляции" className="absolute inset-0 size-full object-cover" />}
          {!failed && <video key={route} ref={media} aria-label={`${active.name}: демо трансляции`} className="absolute inset-0 size-full object-cover motion-safe:transition-opacity" style={{ opacity: started ? 1 : 0 }} src={`${route}.mp4`} poster={poster} preload="none" playsInline onPlaying={() => { setStatus(''); setStarted(true); setPlaying(true) }} onPause={() => setPlaying(false)} onEnded={event => { event.currentTarget.currentTime = 0; setPlaying(false); setStarted(false) }} onError={() => { setFailed(true); setPlaying(false); setStatus('Видео недоступно. Показан кадр трансляции.') }} />}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-23 bg-gradient-to-b from-black/75 to-transparent" />
          <div className="pointer-events-none relative z-10 flex flex-wrap justify-between gap-1.5 p-2.5 sm:p-3.5">
            <span className="flex items-center gap-1.5 rounded-full bg-[#181818] px-2.5 py-1.5 text-xs font-medium text-white"><span className="size-1.5 rounded-full bg-[#e0e0e0]" /> ДЕМО</span>
            <span className="rounded-full bg-[#181818] px-2.5 py-1.5 text-xs font-semibold text-white">1080p <span className="px-0.5 text-[#e0e0e0]">·</span> 60fps</span>
          </div>
          {!failed && <button onClick={play} type="button" aria-label={playing ? 'Поставить ролик на паузу' : 'Воспроизвести демо'} className={`group/play absolute inset-0 grid place-items-center transition-colors duration-200 ${playing ? 'bg-black/0' : 'bg-black/40 hover:bg-black/20'}`}>
            {!playing && <span className="grid size-14 place-items-center rounded-full border border-white/35 bg-[#171717]/95 text-white/75 transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:group-hover/play:scale-[1.07] sm:size-16"><Play aria-hidden="true" size={22} fill="currentColor" stroke="none" /></span>}
          </button>}
        </div>
        {!compact && <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-1 sm:grid-rows-2">
          {[['82e146ff71d1fc7b.png', 'Вы', 'В'], ['d2771405eb34c0b8.png', 'zaum', 'Z']].map(([image, name, letter], i) => <div key={name} className={`relative flex min-h-16 items-center gap-2 rounded-[14px] border bg-[#212121] p-2 sm:min-h-0 sm:justify-center ${i ? 'border-[#6eaf97]/70' : 'border-white/12'}`}>
            <Avatar src={image} letter={letter} /><span className="text-sm text-white sm:absolute sm:bottom-2.5 sm:left-3">{name}</span><span className="ml-auto grid size-6 place-items-center rounded-full bg-[#9ddbc1] text-[#141414] sm:absolute sm:bottom-2 sm:right-2"><Icon name="mic" size={13} /></span>
          </div>)}
        </div>}
      </div>
      <div className="p-2.5 sm:px-5 sm:py-3">
        <div role="group" aria-label="Управление звонком Echo" className="mx-auto flex w-fit flex-wrap items-center justify-center gap-2.5 rounded-[28px] bg-[#141315] p-3 sm:rounded-full">
          <button type="button" title="Микрофон" aria-label="Микрофон" data-tone="neutral" className={`echo-demo-btn ${callBtn} overflow-hidden ${callNeutral}`} onClick={onFeatureClick}><span className="inline-flex"><LottieHoverIcon name="mute" mode="toggle" /></span></button>
          <button type="button" title="Звук экрана" aria-label="Звук экрана" data-tone="neutral" className={`echo-demo-btn ${callBtn} overflow-hidden ${callNeutral}`} onClick={onFeatureClick}><span className="inline-flex"><LottieHoverIcon name="sound" /></span></button>
          <button type="button" title="Камера" aria-label="Камера" data-tone="neutral" className={`echo-demo-btn ${callBtn} overflow-hidden ${callNeutral}`} onClick={onFeatureClick}><span className="inline-flex"><LottieHoverIcon name="cameraOff" mode="toggle" /></span></button>
          <button type="button" title="Демонстрация экрана" aria-label="Демонстрация экрана" aria-pressed="true" data-tone="active" className={`echo-demo-btn ${callBtn} overflow-hidden ${callActive}`} onClick={onFeatureClick}><span className="inline-flex"><LottieHoverIcon name="screen" /></span></button>
          {([
            ['settings', 'Настройки', 'settings'],
            ['masks', 'Маска голоса', 'mask'],
            ['soundpad', 'Саундпад', 'micro'],
            ['film', 'Клипы', null],
          ] as const).map(([id, label, lottie]) => (
            <button key={id} type="button" title={label} aria-label={label} data-tone="neutral" className={`echo-demo-btn ${callBtn} ${callNeutral} ${lottie ? 'overflow-hidden' : ''}`} onClick={onFeatureClick}>
              <span className={lottie ? 'inline-flex' : callIcon}>
                {lottie ? <LottieHoverIcon name={lottie} /> : <Icon name={id} size={20} />}
              </span>
            </button>
          ))}
          <span aria-hidden="true" className="mx-1.5 hidden h-9 w-px shrink-0 bg-[#28282b] sm:block" />
          <button type="button" title="Завершить звонок" aria-label="Завершить звонок" data-tone="danger" className={`echo-demo-btn ${callBtn} overflow-hidden ${callDanger}`} onClick={onFeatureClick}><span className="inline-flex"><LottieHoverIcon name="leave" /></span></button>
        </div>
      </div>
    </div>
    {status && <span className="sr-only" role="status">{status}</span>}
  </figure>
}

const progress = [
  ['Закрытая бета', 'Первые участники проверят звонки, звук и трансляции'],
  ['Открытое тестирование', 'Пригласим больше людей и проверим Echo на разных устройствах и в разных сетях'],
  ['Self-host', 'Можно будет развернуть Echo на своём компьютере или сервере'],
  ['Мобильное приложение', 'В комнату можно будет заходить с телефона через приложение'],
]

const audioFeatures = [
  { name: 'Саундпад', body: 'Добавьте свои звуки. Включайте их прямо во время звонка', image: assets + 'dadd62a2e868ca33.png', alt: 'Саундпад Echo: личные звуки и звуки комнаты' },
  { name: 'Маска голоса', body: 'Примерьте новый голос — от великана до старой рации. Целый набор масок в один клик', image: publicFile('echo-mask.png'), alt: 'Маска голоса Echo' },
]

const plans = [
  { tag: 'SELF-HOST', metric: 'Бесплатно', title: 'На вашем сервере', text: 'Запустите Echo на своём компьютере или сервере. Подписка не нужна', icon: 'server' },
  { tag: 'ПОДПИСКА', metric: 'В доступе 24/7', title: 'На сервере Echo', text: 'Комната всегда доступна по ссылке, даже когда ваш компьютер выключен', icon: 'cloud' },
] as const

const tickerItems = [['screen', '1080p / 60fps'], ['sound', 'Звук без\u00a0лагов'], ['masks', 'Маски голоса'], ['soundpad', 'Саундпад'], ['film', 'Клипы до\u00a05\u00a0минут']] as const

function SignalTicker() {
  return <div className={`${wrap} mt-8 sm:mt-11`}>
    <div className="relative isolate grid overflow-hidden rounded-2xl border border-white/11 bg-[#151515]">
      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 py-5 text-sm font-medium text-white sm:gap-x-9">
        {tickerItems.map(([icon, text]) => <li key={icon} className="flex items-center gap-2.5"><Icon name={icon} size={19} />{text}</li>)}
      </ul>
    </div>
  </div>
}

function useRevealOnce<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(
    () => typeof window === 'undefined' || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (visible) return
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -24px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold, visible])

  return { ref, visible }
}

function FeatureCards() {
  const clipCard = useRevealOnce<HTMLElement>()
  const soundpadCard = useRevealOnce<HTMLElement>()
  const maskCard = useRevealOnce<HTMLElement>()

  return <section id="features" className="scroll-mt-8">
    <h2 className="mb-8 text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">{ru('Звуки, маски и клипы — без лагов')}</h2>
    <article ref={clipCard.ref} className={`${card} relative isolate md:min-h-[310px]`}>
      <div className="relative z-10 flex flex-col items-start p-6 sm:p-9 lg:p-12">
        <h3 className="max-w-sm text-3xl leading-tight font-semibold tracking-[-.045em] sm:text-4xl">{ru('Клипы в один клик')}</h3>
        <p className={`mt-3 max-w-sm text-base ${muted}`}>{ru('Удачный момент уже случился? Сохраните последние пять минут трансляции на компьютер')}</p>
      </div>
      <div aria-hidden="true" data-visible={clipCard.visible ? 'true' : 'false'} className="echo-reveal-art pointer-events-none relative mx-auto -mt-4 -mb-8 h-[280px] w-[280px] mix-blend-lighten md:absolute md:top-[-42px] md:right-[-1px] md:m-0 md:h-[461px] md:w-[462px]">
        <Art src={publicFile('echo-clip-pic.png')} alt="Иллюстрация сохранения клипа Echo" fallback="Предпросмотр клипа" className="block size-full max-w-none" />
      </div>
    </article>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <article ref={soundpadCard.ref} className={`${card} relative isolate flex flex-col md:min-h-[460px] lg:min-h-[561px]`}>
        <div className="relative z-10 p-6 sm:px-8 sm:pt-8"><h3 className="text-3xl font-semibold tracking-[-.045em]">{audioFeatures[0].name}</h3><p className={`mt-2 max-w-sm text-base ${muted}`}>{ru(audioFeatures[0].body)}</p></div>
        <div aria-hidden="true" data-visible={soundpadCard.visible ? 'true' : 'false'} className="echo-reveal-art pointer-events-none relative mx-auto -mt-2 -mb-6 size-[320px] max-w-[92%] mix-blend-lighten sm:size-[380px] md:absolute md:top-[24.6%] md:left-[15.4%] md:m-0 md:size-[85.7%] md:max-w-none lg:top-[138px] lg:left-[88px] lg:size-[490px]">
          <Art src={publicFile('echo-soundpad-pic.png')} alt={audioFeatures[0].alt} fallback="Иллюстрация саундпада" className="block size-full object-cover" />
        </div>
      </article>
      <article ref={maskCard.ref} className={`${card} relative isolate flex flex-col md:min-h-[460px] lg:min-h-[561px]`}>
        <div className="relative z-10 p-6 sm:px-8 sm:pt-8"><h3 className="text-3xl font-semibold tracking-[-.045em]">{audioFeatures[1].name}</h3><p className={`mt-2 max-w-sm text-base ${muted}`}>{ru(audioFeatures[1].body)}</p></div>
        <div aria-hidden="true" data-visible={maskCard.visible ? 'true' : 'false'} className="echo-reveal-art echo-reveal-art-delay pointer-events-none relative mx-auto -mt-2 -mb-6 size-[320px] max-w-[92%] mix-blend-lighten sm:size-[380px] md:absolute md:top-[24.4%] md:left-[15.3%] md:m-0 md:size-[86%] md:max-w-none lg:top-[137px] lg:left-[87px] lg:size-[492px]">
          <Art src={publicFile('echo-mask-pic.png')} alt={audioFeatures[1].alt} fallback="Иллюстрация маски голоса" className="block size-full object-cover" />
        </div>
      </article>
    </div>
  </section>
}

function Hosting() {
  return <section id="hosting" className="scroll-mt-8">
    <h2 className="mb-8 text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">{ru('У себя или у нас')}</h2>
    <div className="grid gap-4 md:grid-cols-2">
      {plans.map(item => <article key={item.tag} className={`${card} flex flex-col p-7 sm:p-10 lg:p-11`}>
        <div className="flex items-center"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-xs tracking-[.08em] text-[#ddd]"><Icon name={item.icon} size={15} />{item.tag}</span></div>
        {item.metric && <p className="mt-10 text-[clamp(2.5rem,5vw,4.3rem)] leading-[1.05] font-semibold tracking-[-.065em] sm:mt-12">{ru(item.metric)}</p>}
        <h3 className={item.metric ? 'mt-7 text-xl font-semibold sm:mt-8' : 'mt-8 text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] font-semibold tracking-[-.05em]'}>{ru(item.title)}</h3>
        <p className={`mt-3.5 max-w-sm text-base leading-relaxed ${muted}`}>{ru(item.text)}</p>
      </article>)}
    </div>
  </section>
}

function Roadmap() {
  return <section id="roadmap" className="scroll-mt-8">
    <h2 className="mb-8 text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">Что дальше</h2>
    <ol className="grid gap-y-5 sm:grid-cols-2 sm:gap-x-5 lg:grid-cols-4">
      {progress.map(([name, body], i) => <li key={name} className="relative border-l border-white/20 pl-5 sm:border-l-0 sm:pl-0">
        <p className="mb-2 font-mono text-xs tracking-widest text-[#ccc]">0{i + 1} / {ru(i === 0 ? 'ПЕРВЫЙ ЭТАП' : 'В ПЛАНАХ')}</p>
        <h3 className="text-xl font-semibold tracking-[-.025em]">{name}</h3><p className={`mt-2 max-w-[235px] text-sm leading-relaxed ${muted}`}>{ru(body)}</p>
      </li>)}
    </ol>
  </section>
}

const milestoneIcons = ['flask', 'users', 'server', 'mobile'] as const
const roadmapFillMs = 3600
const roadmapEndPauseMs = 2800

function ScheduleRoadmap() {
  const [selected, setSelected] = useState(0)
  const [prevSelected, setPrevSelected] = useState<number | null>(null)
  const [slideDir, setSlideDir] = useState<1 | -1>(1)
  const [slideKey, setSlideKey] = useState(0)
  const [cycle, setCycle] = useState(0)
  const [inView, setInView] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  const selectStep = (next: number, dir?: 1 | -1) => {
    setCycle(c => c + 1)
    if (next === selected) return
    setPrevSelected(selected)
    setSlideDir(dir ?? (next > selected ? 1 : -1))
    setSlideKey(k => k + 1)
    setSelected(next)
  }

  useEffect(() => {
    if (!sectionRef.current || !('IntersectionObserver' in window)) { setInView(true); return }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const isLast = selected === progress.length - 1
    const timer = window.setTimeout(() => {
      selectStep((selected + 1) % progress.length, 1)
    }, roadmapFillMs + (isLast ? roadmapEndPauseMs : 0))
    return () => window.clearTimeout(timer)
  }, [selected, cycle, inView])

  return <section ref={sectionRef} id="roadmap" aria-labelledby="schedule-title" className="scroll-mt-8">
    <h2 id="schedule-title" className="mb-7 text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">План запуска</h2>
    <div className="relative isolate overflow-hidden rounded-[22px] border border-white/15 bg-[#141414] p-2.5 sm:p-5 lg:p-7">
      <Art src={publicFile('echo-rings.webp')} className="pointer-events-none absolute inset-0 -z-10 size-full object-cover opacity-75 grayscale" />
      <div aria-hidden="true" className="hidden grid-cols-[minmax(15rem,.85fr)_2fr] gap-3 px-3 pb-3 text-sm text-[#ccc] md:grid">
        <span className="font-['Onest:Regular',Onest,sans-serif]">Этап</span>
        <span className="grid grid-cols-2 font-['Onest:Regular',Onest,sans-serif]"><span>Тестирование</span><span>Развитие продукта</span></span>
      </div>
      <ol className="space-y-1">
        {progress.map(([name], i) => {
          const active = selected === i
          const completed = i < selected
          const lit = active || completed
          return <li key={name}>
            <button type="button" aria-controls="schedule-detail" aria-pressed={active} onClick={() => selectStep(i)} className="group grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-3 text-left transition-colors duration-200 hover:bg-white/8 focus-visible:outline-offset-[-3px] aria-pressed:bg-white/10 sm:px-4 md:min-h-16 md:grid-cols-[minmax(15rem,.85fr)_2fr]">
              <span className={`flex min-w-0 items-center gap-2.5 font-['Onest:Medium',Onest,sans-serif] text-sm font-medium transition-colors duration-300 sm:text-base ${active ? 'text-white' : completed ? 'text-[#e5e5e5]' : 'text-[#666] group-hover:text-[#a8a8a8]'}`}><span className={`transition-colors duration-300 ${active ? 'text-white' : completed ? 'text-[#d8d8d8]' : 'text-[#555] group-hover:text-[#9a9a9a]'}`}><Icon name={milestoneIcons[i]} size={19} /></span>{name}</span>
              <span aria-hidden="true" className={`transition-colors duration-300 md:hidden ${lit ? 'text-white' : 'text-[#555]'}`}><Icon name="chevron" /></span>
              <span aria-hidden="true" className="relative hidden h-full grid-cols-4 items-center border-x border-white/12 md:grid">
                <span className="pointer-events-none absolute inset-0 grid grid-cols-4">{milestoneIcons.map(icon => <span key={icon} className="border-r border-white/12 last:border-0" />)}</span>
                <span className="relative mx-1.5 h-4 sm:mx-2" style={{ gridColumn: i + 1 }}>
                  {completed && <span className="block size-full rounded-full bg-white/35" />}
                  {active && <span key={`${i}-${cycle}`} className={`block h-full rounded-full bg-[#ededed] ${inView ? 'motion-safe:animate-[echo-schedule_3.6s_linear_forwards]' : 'w-full'}`} />}
                </span>
              </span>
            </button>
          </li>
        })}
      </ol>
      <div id="schedule-detail" role="status" aria-atomic="true" className="mt-2.5 grid min-h-[90px] overflow-hidden rounded-xl border border-white/12 bg-white/5 p-3.5 sm:mt-4 sm:p-5">
        {prevSelected !== null && (
          <div key={`out-${slideKey}`} aria-hidden="true" className={`pointer-events-none col-start-1 row-start-1 flex items-start gap-3 ${slideDir === 1 ? 'echo-slide-out-up' : 'echo-slide-out-down'}`}>
            <span className="text-sm leading-6 font-medium tabular-nums text-[#ccc]">{String(prevSelected + 1).padStart(2, '0')} / 04</span>
            <div><p className="text-base font-semibold">{progress[prevSelected][0]}</p><p className="mt-1 text-sm text-[#ccc]">{ru(progress[prevSelected][1])}</p></div>
          </div>
        )}
        <div key={`in-${slideKey}`} className={`col-start-1 row-start-1 flex items-start gap-3 ${slideKey > 0 ? (slideDir === 1 ? 'echo-slide-in-up' : 'echo-slide-in-down') : ''}`}>
          <span className="text-sm leading-6 font-medium tabular-nums text-[#ccc]">{String(selected + 1).padStart(2, '0')} / 04</span>
          <div><p className="text-base font-semibold">{progress[selected][0]}</p><p className="mt-1 text-sm text-[#ccc]">{ru(progress[selected][1])}</p></div>
        </div>
      </div>
    </div>
  </section>
}

const lightHeading = 'text-[clamp(2rem,4.7vw,3.8rem)] leading-[1.02] font-semibold tracking-[-.057em] text-balance'

function ProductHero() {
  return <section aria-labelledby="hero-title" className="overflow-hidden">
    <div className={`${wrap} grid items-center gap-9 py-12 sm:py-16 lg:min-h-[560px] lg:grid-cols-[.88fr_1.12fr] lg:gap-12 lg:py-20`}>
      <div>
        <p className="mb-5 text-sm font-medium text-[#525252]">Видеокомнаты Echo</p>
        <h1 id="hero-title" className="max-w-[12ch] text-[clamp(2.85rem,6.25vw,5.75rem)] leading-[.98] font-semibold tracking-[-.07em]">Трансляция, где слышно всё</h1>
        <p className={`mt-6 max-w-[410px] text-base leading-relaxed sm:text-lg ${ink}`}>{ru('Запустите фильм или игру и покажите экран друзьям. Они услышат и звук трансляции, и ваш голос.')}</p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <a href="#demo" className={lightAction}><Icon name="play" size={17} /> Смотреть демо</a>
          <a href="#hosting" className={lightOutline}>Размещение <Icon name="arrow" size={16} /></a>
        </div>
      </div>
      <div className="group/pointer relative isolate min-w-0 rounded-2xl border border-[#dedede] bg-[#f1f1f1] p-2.5 sm:p-5 lg:p-6" onPointerMove={followPointer} onPointerLeave={resetPointer}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl">
          <div className="absolute -top-17 -right-13 size-[290px] rounded-full border border-[#d4d4d4] sm:size-[390px] motion-safe:translate-x-[var(--px,0px)] motion-safe:translate-y-[var(--py,0px)] motion-safe:transition-transform motion-safe:duration-300">
            <div className="absolute inset-7 rounded-full border border-[#d4d4d4] motion-safe:animate-[echo-orbit_2.25s_ease-out_2]" />
            <div className="absolute inset-15 rounded-full border border-[#d4d4d4]" />
          </div>
          <div className={`${pointerLight} bg-[radial-gradient(240px_circle_at_var(--mx,50%)_var(--my,50%),#fff,transparent)]`} />
        </div>
        <div className="motion-safe:animate-[echo-enter_.7s_ease-out_both]"><StreamDemo compact /></div>
      </div>
    </div>
    <div className="bg-white">
      <dl className={`${wrap} grid grid-cols-3`}>
        {[['1080p', 'Разрешение'], ['60fps', 'Плавность'], ['Со звуком', 'Звук экрана']].map(([name, body], index) => <div key={name} className={`py-4 sm:py-6 ${index ? 'border-l border-[#ddd] pl-2.5 sm:pl-7' : 'pr-2'}`}>
          <dt className="text-[clamp(1.125rem,3.1vw,2.25rem)] leading-none font-semibold tracking-[-.045em]">{name}</dt>
          <dd className={`mt-1.5 text-sm ${ink}`}>{body}</dd>
        </div>)}
      </dl>
    </div>
  </section>
}

function ProductFeatures() {
  return <section id="features" className="scroll-mt-8">
    <h2 className={lightHeading}>{ru('Лучшие моменты остаются')}</h2>
    <div className="mt-7 grid overflow-hidden rounded-2xl border border-[#ddd] bg-white md:grid-cols-2">
      <div className="flex flex-col items-start justify-center p-6 sm:p-9 lg:p-12">
        <h3 className="text-2xl font-semibold tracking-[-.04em] sm:text-3xl">Клип последних пяти минут</h3>
        <p className={`mt-2 max-w-sm text-base ${ink}`}>{ru('Не нужно начинать запись заранее. Сохраните последние пять минут трансляции на компьютер.')}</p>
        <a href={publicFile('echo-scene.mp4')} download="echo-demo-clip.mp4" className={`${lightOutline} mt-5`}><Icon name="download" /> Скачать пример</a>
      </div>
      <div className="group/pointer relative isolate flex min-h-48 items-end overflow-hidden bg-[#252525] p-4 sm:min-h-62 sm:p-6" onPointerMove={followPointer} onPointerLeave={resetPointer}>
        <Art src={publicFile('echo-scene.webp')} alt="Кадр примера клипа" fallback="Предпросмотр клипа" className="absolute -inset-3 -z-20 h-[calc(100%+24px)] w-[calc(100%+24px)] object-cover grayscale motion-safe:translate-x-[var(--px,0px)] motion-safe:translate-y-[var(--py,0px)] motion-safe:transition-transform motion-safe:duration-300" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="w-full rounded-lg border border-white/25 bg-[#171717]/95 p-3.5 text-white">
          <div className="flex items-center justify-between gap-2 text-sm"><span>Буфер клипа</span><span className="font-mono">05:00</span></div>
          <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/25"><div className="h-full origin-left rounded-full bg-white motion-safe:animate-[echo-buffer_1.4s_ease-out_both]" /></div>
        </div>
      </div>
    </div>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {audioFeatures.map(item => <article key={item.name} className="group/pointer relative isolate flex flex-col overflow-hidden rounded-2xl border border-[#ddd] bg-white p-6 sm:p-8" onPointerMove={followPointer} onPointerLeave={resetPointer}>
        <div aria-hidden="true" className={`${pointerLight} -z-10 bg-[radial-gradient(220px_circle_at_var(--mx,50%)_var(--my,50%),#e9e9e9,transparent)]`} />
        <h3 className="text-2xl font-semibold tracking-[-.04em] sm:text-3xl">{item.name}</h3>
        <p className={`mt-2 mb-5 text-base ${ink}`}>{ru(item.body)}</p>
        <Art src={item.image} alt={item.alt} fallback="Скриншот недоступен" className="mt-auto aspect-[1.36] w-full rounded-lg border border-[#292929] bg-[#111] object-contain grayscale" />
      </article>)}
    </div>
  </section>
}

function ProductHosting() {
  return <section id="hosting" className="scroll-mt-8">
    <h2 className={lightHeading}>{ru('Где разместить Echo')}</h2>
    <div className="mt-7 grid overflow-hidden rounded-2xl border border-[#ddd] md:grid-cols-2">
      {plans.map((item, index) => <article key={item.tag} className={`flex flex-col p-6 sm:p-9 ${index ? 'bg-[#181818] text-white' : 'bg-white'}`}>
        <h3 className="flex items-center gap-2.5 text-lg font-medium"><Icon name={item.icon} size={19} /> {index ? 'Подписка' : 'Self-host'}</h3>
        {item.metric && <p className="mt-5 text-[clamp(2.4rem,5vw,4.1rem)] leading-none font-semibold tracking-[-.065em]">{item.metric}</p>}
        <p className={`mt-3 max-w-sm text-base ${index ? 'text-[#d2d2d2]' : ink}`}>{ru(item.text)}</p>
      </article>)}
    </div>
  </section>
}

function ProductRoadmap() {
  return <section id="roadmap" className="scroll-mt-8">
    <h2 className={lightHeading}>План запуска</h2>
    <ol className="mt-7 grid overflow-hidden rounded-2xl border border-[#ddd] bg-[#ddd] gap-px sm:grid-cols-2 lg:grid-cols-4">
      {progress.map(([name, body], i) => <li key={name} className="bg-white p-5 sm:p-6">
        <span className={`grid size-9 place-items-center rounded-full font-mono text-xs ${i === 0 ? 'bg-[#171717] text-white' : 'border border-[#c8c8c8] text-[#414141]'}`}>{`0${i + 1}`}</span>
        <h3 className="mt-4 text-xl font-semibold tracking-[-.035em]">{name}</h3>
        <p className={`mt-2 text-sm leading-relaxed ${ink}`}>{ru(body)}</p>
      </li>)}
    </ol>
  </section>
}

function OverlayScrollbar() {
  const thumbRef = useRef<HTMLDivElement>(null)
  const hideTimerRef = useRef<number | null>(null)
  const frameRef = useRef(0)
  const draggingRef = useRef(false)
  const hoveredRef = useRef(false)
  const dragStartRef = useRef({ y: 0, scrollTop: 0 })
  const metricsRef = useRef({ maxScroll: 0, maxThumbY: 0 })
  const [visible, setVisible] = useState(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const margin = 6

    const clearHideTimer = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
        hideTimerRef.current = null
      }
    }

    const scheduleHide = () => {
      clearHideTimer()
      if (draggingRef.current || hoveredRef.current) return
      hideTimerRef.current = window.setTimeout(() => setVisible(false), 750)
    }

    const updateThumb = (reveal: boolean) => {
      const thumb = thumbRef.current
      if (!thumb) return
      const clientHeight = window.innerHeight
      const scrollHeight = document.documentElement.scrollHeight
      const maxScroll = Math.max(0, scrollHeight - clientHeight)
      if (maxScroll <= 1) {
        metricsRef.current = { maxScroll: 0, maxThumbY: 0 }
        thumb.style.height = '0px'
        setVisible(false)
        return
      }
      const trackHeight = Math.max(0, clientHeight - margin * 2)
      const thumbHeight = Math.min(trackHeight, Math.max(40, (clientHeight / scrollHeight) * trackHeight))
      const maxThumbY = Math.max(0, trackHeight - thumbHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      const thumbY = progress * maxThumbY
      metricsRef.current = { maxScroll, maxThumbY }
      thumb.style.height = `${thumbHeight}px`
      thumb.style.transform = `translate3d(0, ${thumbY}px, 0)`
      if (reveal) {
        setVisible(true)
        scheduleHide()
      }
    }

    const onScroll = () => {
      if (frameRef.current) return
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = 0
        updateThumb(true)
      })
    }

    const onResize = () => updateThumb(false)
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null
    resizeObserver?.observe(document.documentElement)

    updateThumb(false)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      clearHideTimer()
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current)
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const scheduleHideAfterInteraction = () => {
    if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current)
    if (draggingRef.current || hoveredRef.current) return
    hideTimerRef.current = window.setTimeout(() => setVisible(false), 750)
  }

  return (
    <div
      ref={thumbRef}
      aria-hidden="true"
      data-visible={visible || dragging ? 'true' : 'false'}
      data-dragging={dragging ? 'true' : 'false'}
      className="echo-scrollbar-thumb"
      onPointerEnter={() => {
        hoveredRef.current = true
        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current)
          hideTimerRef.current = null
        }
      }}
      onPointerLeave={() => {
        hoveredRef.current = false
        scheduleHideAfterInteraction()
      }}
      onPointerDown={event => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        draggingRef.current = true
        setDragging(true)
        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current)
          hideTimerRef.current = null
        }
        dragStartRef.current = { y: event.clientY, scrollTop: window.scrollY }
      }}
      onPointerMove={event => {
        if (!draggingRef.current) return
        const { maxScroll, maxThumbY } = metricsRef.current
        if (maxThumbY <= 0) return
        const deltaY = event.clientY - dragStartRef.current.y
        const nextTop = dragStartRef.current.scrollTop + (deltaY / maxThumbY) * maxScroll
        window.scrollTo({ top: nextTop, behavior: 'instant' as ScrollBehavior })
      }}
      onPointerUp={event => {
        if (!draggingRef.current) return
        draggingRef.current = false
        setDragging(false)
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
        scheduleHideAfterInteraction()
      }}
      onPointerCancel={() => {
        draggingRef.current = false
        setDragging(false)
        scheduleHideAfterInteraction()
      }}
    >
      <div className="echo-scrollbar-pill" />
    </div>
  )
}

function BetaModal({ botUrl, onClose }: { botUrl: string; onClose: () => void }) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="beta-modal-title"
      className="echo-modal-backdrop fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/72 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="echo-modal-card relative isolate flex min-h-[490px] w-full max-w-[480px] flex-col justify-end overflow-hidden rounded-[24px] border border-white/14 bg-[#0c0c0e] text-white shadow-[0_32px_90px_rgba(0,0,0,.75)] sm:min-h-[520px]"
        onClick={event => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Закрыть окно"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 grid size-9 place-items-center rounded-full border border-white/12 bg-black/45 text-[#ccc] backdrop-blur-sm transition-colors hover:bg-white/12 hover:text-white"
        >
          <X aria-hidden="true" size={18} />
        </button>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Art
            src={publicFile('echo-waitlist-art.png')}
            className="absolute top-[-14%] left-1/2 h-[82%] w-auto max-w-none -translate-x-1/2 mix-blend-lighten sm:top-[-13%] sm:h-[84%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-[#0c0c0e]/85 via-[44%] to-transparent" />
        </div>
        <div className="relative z-10 px-6 pt-24 pb-8 text-center sm:px-8 sm:pb-9">
          <h2 id="beta-modal-title" className="whitespace-nowrap text-[clamp(1.2rem,5.2vw,1.65rem)] leading-[1.1] font-semibold tracking-[-.045em]">
            {ru('Руки чешутся попробовать?')}
          </h2>
          <p className={`mx-auto mt-3 max-w-sm text-sm leading-relaxed sm:text-base ${muted}`}>
            {ru('Залетай в бота, чтобы попасть в первую волну беты. Пришлём уведомление о запуске')}
          </p>
          <div className="mt-6 flex justify-center">
            <BotCta href={botUrl} placement="demo_modal" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const version = '1.1' as string
  const modern = false
  const refined = true
  const botUrl = getTelegramBotUrl()
  const [betaModalOpen, setBetaModalOpen] = useState(false)

  return <div id="top" className={`min-h-screen overflow-x-clip pb-15 ${modern ? 'bg-[#fafafa] text-[#171717] [color-scheme:light]' : 'bg-[#09090b] text-[#f5f5f5]'}`}>
    <OverlayScrollbar />
    {betaModalOpen && <BetaModal botUrl={botUrl} onClose={() => setBetaModalOpen(false)} />}
    <header className="mx-auto w-full max-w-[1300px] px-4 sm:px-8 echo-floating-header pt-3 sm:pt-4">
      <div className={`echo-header relative flex min-h-[66px] flex-wrap items-center gap-x-4 gap-y-1 rounded-[32px] border px-4 py-2 sm:rounded-full sm:pr-2 sm:pl-6 lg:justify-between ${modern ? 'border-black/10 bg-white/70' : 'border-white/12 bg-[#141417]/65'}`}>
        <a href="#top" aria-label="Echo — начало страницы" className="inline-flex min-h-11 items-center"><span className={modern ? 'invert' : ''}><Logo /></span></a>
        <nav aria-label="Разделы лендинга" className={`echo-header-nav flex w-full flex-wrap justify-center gap-1 text-sm sm:w-auto sm:gap-1.5 lg:absolute lg:left-1/2 lg:-translate-x-1/2 ${modern ? ink : muted}`}>{[['#features', 'Возможности'], ['#hosting', 'Размещение'], ['#roadmap', 'Роадмап']].map(([href, name]) => <a key={href} href={href} className={`inline-flex min-h-11 items-center rounded-full px-3.5 ${modern ? 'hover:bg-black/[0.05] hover:text-black' : 'hover:bg-white/[0.06] hover:text-white'}`}>{name}</a>)}</nav>
        <BotCta href={botUrl} placement="header" className="echo-header-cta" />
      </div>
    </header>
    <main className={refined ? '' : 'grayscale'}>
      {modern ? <ProductHero /> : <section aria-labelledby="hero-title" className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-[160px] -z-10 h-[1380px] overflow-hidden sm:-top-[100px] sm:h-[1580px] lg:h-[1760px] [mask-image:linear-gradient(to_bottom,black_78%,transparent_100%)]">
          {refined && <EchoWaves />}
          {refined && <div className="pointer-events-none absolute inset-0 bg-[url(/echo-grain.svg)] opacity-[0.12]" />}
        </div>
        <div className={wrap}>
          <div className="mx-auto max-w-[780px] pt-16 pb-14 text-center sm:pt-24 sm:pb-18 lg:pt-28 lg:pb-20">
            {!refined && <a href="#roadmap" className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/18 bg-[#1b1b1b] px-3.5 font-mono text-xs tracking-[.11em] text-[#ddd] hover:bg-[#2d2d2d]">{ru('ECHO / ПУТЬ К БЕТЕ')}</a>}
            <h1 id="hero-title" className="text-[clamp(2.35rem,5.4vw,4.75rem)] leading-[1.02] font-semibold tracking-[-.055em] text-balance">{ru('Смотрите и играйте')} <span className="text-[#ccc]">вместе</span></h1>
            <p className={`mx-auto mt-6 max-w-[560px] text-base leading-relaxed sm:mt-7 sm:text-lg ${muted}`}>{ru('Чёткие трансляции в 1080p 60fps, которые просто работают. Записывайтесь в первую волну беты в нашем боте')}</p>
            <div id="hero-waitlist" className="mt-8 flex justify-center scroll-mt-24 sm:mt-10">
              <BotCta href={botUrl} placement="hero" />
            </div>
          </div>
          <StreamDemo key={version} color={refined} onFeatureClick={() => setBetaModalOpen(true)} />
        </div>
      </section>}
      {refined && <SignalTicker />}
      <div className={`${wrap} flex flex-col gap-14 pt-16 sm:gap-22 sm:pt-24`}>
        {modern ? <><ProductFeatures /><ProductHosting /><ProductRoadmap /></> : <><FeatureCards key={version} /><Hosting />{refined ? <ScheduleRoadmap /> : <Roadmap />}</>}
        <section id="waitlist" className={`relative isolate scroll-mt-8 overflow-hidden border px-6 py-12 sm:px-12 sm:py-15 ${modern ? 'rounded-2xl border-[#222] bg-[#181818] text-white' : 'rounded-[24px] border-white/12 bg-[#151515]'}`}>
          <div className="relative z-10 max-w-md">
            <h2 className="text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">{ru('Залетай в бету первым')}</h2>
            <p className="mt-4 text-base text-[#ddd]">{ru('Расскажем в нашем Telegram-боте, когда можно будет попробовать Echo')}</p>
            <div className="mt-7">
              <BotCta href={botUrl} placement="waitlist" />
            </div>
          </div>
          {!modern && <div aria-hidden="true" className="pointer-events-none relative -mx-6 mt-4 -mb-12 h-[280px] overflow-hidden sm:-mx-12 sm:-mb-15 md:absolute md:top-1/2 md:right-[-140px] md:m-0 md:h-[740px] md:w-[755px] md:-translate-y-1/2 md:overflow-visible lg:h-[811px] lg:w-[827px]">
            <div className="absolute inset-0 overflow-hidden">
              <Art src={publicFile('echo-waitlist-art.png')} className="absolute top-[-4%] left-1/2 h-[145%] w-auto max-w-none -translate-x-1/2 md:top-[-0.48%] md:left-[0.05%] md:h-[111.4%] md:w-[102.15%] md:translate-x-0" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#151515_0%,rgba(21,21,21,.6)_22%,transparent_55%)] md:bg-[radial-gradient(96.7%_100.3%_at_100%_50%,rgba(21,21,21,0)_62%,#151515_100%)]" />
          </div>}
        </section>
      </div>
    </main>
    <footer className={`${wrap} mt-9 flex min-h-24 flex-wrap items-center justify-between gap-4 py-4 grayscale sm:mt-14`}>
      <a href="#top" aria-label="Echo — начало страницы" className="inline-flex min-h-11 items-center"><span className={modern ? 'invert' : ''}><Logo /></span></a>
      <a href="#top" className={`inline-flex min-h-11 items-center gap-2 text-sm ${modern ? `${ink} hover:text-black` : `${muted} hover:text-white`}`}>Наверх <Icon name="up" size={15} /></a>
    </footer>

  </div>
}
