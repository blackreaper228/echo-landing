import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, AudioLines, ChevronRight, Clapperboard, Cloud, Download, FlaskConical, Gamepad2, Maximize, Mic, MicOff, MonitorOff, MonitorUp, Pause, PhoneOff, Play, Send, Server, SlidersHorizontal, Smartphone, Theater, Users, Video, VideoOff, Volume2, VolumeX, X } from 'lucide-react'

const publicFile = (file: string) => import.meta.env.BASE_URL + file
const assets = publicFile('assets/')
import Waitlist from './Waitlist'
const wrap = 'mx-auto w-full max-w-[1240px] px-5 sm:px-10'
const primary = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#f1f1f1] px-5 text-sm font-semibold text-[#141414] transition-colors hover:bg-[#d4d4d4]'
const secondary = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-white/20 bg-[#161616] px-5 text-sm font-medium text-white transition-colors hover:bg-[#282828]'
const muted = 'text-[#b9b9b9]'
const card = 'overflow-hidden rounded-[22px] border border-white/11 bg-[#151515]'
const grain = 'pointer-events-none absolute inset-0 bg-[url(/echo-grain.svg)] opacity-35'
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
  screen: MonitorUp, wave: AudioLines, mobile: Smartphone, flask: FlaskConical, users: Users,
  chevron: ChevronRight, micOff: MicOff, camera: Video, cameraOff: VideoOff, screenOff: MonitorOff,
  settings: SlidersHorizontal, masks: Theater, hangup: PhoneOff,
} as const

function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  const LucideIcon = icons[name]
  return <LucideIcon aria-hidden="true" size={size} strokeWidth={1.65} className="shrink-0" />
}

function Art({ src, alt = '', className = '', fallback }: { src: string; alt?: string; className?: string; fallback?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return fallback ? <span className={`${className} grid place-items-center bg-[#222] p-2 text-center text-sm text-white`}>{fallback}</span> : null
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />
}

const logoParts = [
  ['dcac936126d35d59.svg', 'left-0 top-0'],
  ['feb0e2a8104eb4d6.svg', 'left-[6.67px] top-[4.59px]'],
  ['6d7a9f93afce4def.svg', 'left-[13.76px] top-[8.75px]'],
  ['4d249ad52d7746ac.svg', 'left-[22.51px] top-[4.59px] -scale-x-100'],
  ['d137bfea22cbe04c.svg', 'left-[27.09px] top-0 -scale-x-100'],
]

function Logo() {
  return <span className="inline-flex items-center gap-[6.734px]"><span aria-hidden="true" className="relative block h-[24.595px] w-[35.014px] shrink-0">{logoParts.map(([file, position]) => <Art key={file} src={assets + file} className={`absolute max-w-none ${position}`} />)}</span><Art src={assets + '90204298adc56428.svg'} alt="Echo" fallback="Echo" className="max-w-none" /></span>
}

function Signal({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`pointer-events-none absolute -inset-16 motion-safe:animate-[echo-drift_2.4s_ease-in-out_2] bg-[radial-gradient(ellipse_at_68%_40%,#b5b5b5_0%,#777_12%,#303030_26%,transparent_55%)] [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_73%)] ${className}`} />
}

const scenes = [
  { id: 'scene', button: 'Игра', name: 'Игровая', text: 'Друг видит каждый поворот и слышит игру, пока вы общаетесь.', icon: 'game' },
  { id: 'film', button: 'Кино', name: 'Кинозал', text: 'Один включает фильм. Остальные слышат и диалоги, и ваши комментарии.', icon: 'film' },
] as const

function Avatar({ src, letter }: { src: string; letter: string }) {
  return <Art src={assets + src} className="size-8 rounded-full border border-white/20 object-cover sm:size-10" fallback={letter} />
}

function StreamDemo({ compact = false, color = false }: { compact?: boolean; color?: boolean }) {
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [volume, setVolume] = useState(75)
  const [mutedAudio, setMutedAudio] = useState(true)
  const [micOn, setMicOn] = useState(false)
  const [cameraOn, setCameraOn] = useState(false)
  const [sharing, setSharing] = useState(true)
  const [inCall, setInCall] = useState(true)
  const [panel, setPanel] = useState<'settings' | 'masks' | 'wave' | 'film' | null>(null)
  const [mask, setMask] = useState('Без маски')
  const [status, setStatus] = useState('')
  const [failed, setFailed] = useState(false)
  const media = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const panelTrigger = useRef<HTMLButtonElement>(null)
  const active = scenes[scene]
  const route = publicFile(active.id === 'scene' ? 'echo-gaming-demo' : 'echo-cinema-demo')
  const poster = `${route}.webp`
  const controls = 'grid size-11 place-items-center rounded-full border border-white/18 text-white hover:bg-white/15'

  useEffect(() => { if (media.current) media.current.volume = volume / 100 }, [volume, scene, sharing, inCall, failed])

  function togglePanel(name: typeof panel, button: HTMLButtonElement) {
    panelTrigger.current = button
    setPanel(panel === name ? null : name)
  }

  async function soundSample(name: string, notes: number[]) {
    try {
      const context = new AudioContext()
      await context.resume()
      const now = context.currentTime
      notes.forEach((frequency, i) => {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        const start = now + i * 0.13
        oscillator.frequency.value = frequency
        gain.gain.setValueAtTime(0.001, start)
        gain.gain.exponentialRampToValueAtTime(0.13 * (volume / 100) + 0.001, start + 0.025)
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22)
        oscillator.connect(gain).connect(context.destination)
        if (i === notes.length - 1) oscillator.onended = () => { void context.close() }
        oscillator.start(start)
        oscillator.stop(start + 0.23)
      })
      setStatus(`Саундпад: ${name}`)
    } catch { setStatus('Не удалось воспроизвести звук.') }
  }

  async function play() {
    if (!media.current) return
    if (!media.current.paused) media.current.pause()
    else try { await media.current.play() } catch { setStatus('Не удалось воспроизвести демо.') }
  }

  return <figure id="demo" className={`scroll-mt-5 text-white ${color ? '' : 'grayscale'}`}>
    <div className={`overflow-hidden border border-white/16 bg-[#101010] ${compact ? 'rounded-xl' : 'rounded-[22px]'}`}>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-1.5 sm:px-5">
        <div className="flex min-h-11 items-center gap-3 text-sm font-medium"><Logo /><span className={`hidden sm:inline ${muted}`}>{active.name}</span></div>
        <div className="flex gap-1 rounded-full bg-[#1c1c1c] p-0.5" aria-label="Сценарий трансляции" role="group">
          {scenes.map((item, i) => <button key={item.id} type="button" aria-pressed={i === scene} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-sm text-[#c6c6c6] hover:text-white aria-pressed:bg-[#383838] aria-pressed:text-white sm:px-3.5" onClick={() => { if (i !== scene) { media.current?.pause(); setScene(i); setStarted(false); setPlaying(false); setFailed(false); setStatus('') } }}><Icon name={item.icon} size={16} />{item.button}</button>)}
        </div>
      </div>
      <div className={`grid gap-2.5 bg-[#131313] p-2.5 sm:p-3 ${compact || !inCall ? '' : 'sm:grid-cols-[minmax(0,1fr)_155px] lg:grid-cols-[minmax(0,1fr)_186px]'}`}>
        <div ref={stage} className={`relative isolate aspect-[16/9] overflow-hidden rounded-[14px] border border-white/10 bg-[#242424] ${color ? '' : 'grayscale'}`}>
          {sharing && inCall ? <>
          <Art key={route} src={poster} fallback="Предпросмотр трансляции" className="absolute inset-0 size-full object-cover" />
          {!failed && <video key={route} ref={media} aria-label={`${active.name}: демо трансляции`} className="absolute inset-0 size-full object-contain motion-safe:transition-opacity" style={{ opacity: started ? 1 : 0 }} src={`${route}.mp4`} poster={poster} preload="none" playsInline loop muted={mutedAudio} onPlaying={() => { setStatus(''); setStarted(true); setPlaying(true) }} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); setStatus('Видео недоступно. Показан кадр трансляции.') }} />}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-23 bg-gradient-to-b from-black/75 to-transparent" />
          <div className="absolute inset-x-2.5 top-2.5 flex flex-wrap justify-between gap-1.5 sm:inset-x-3.5 sm:top-3.5">
            <span className="flex items-center gap-1.5 rounded-full bg-[#181818] px-2.5 py-1.5 text-xs font-medium text-white"><span className="size-1.5 rounded-full bg-[#e0e0e0]" /> ДЕМО</span>
            <span className="rounded-full bg-[#181818] px-2.5 py-1.5 text-xs font-semibold text-white">1080p <span className="px-0.5 text-[#e0e0e0]">·</span> 60 fps</span>
          </div>
          {!playing && !failed && <button onClick={play} type="button" aria-label="Воспроизвести демо" className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/35 bg-[#171717]/95 text-white hover:bg-[#383838] sm:size-16"><Icon name="play" size={23} /></button>}
          <div className="absolute right-2 bottom-2 flex gap-1.5 sm:right-3 sm:bottom-3">
            {playing && <button type="button" onClick={play} className={`${controls} bg-[#181818]/95 hover:bg-[#383838]`} aria-label="Поставить ролик на паузу"><Icon name="pause" /></button>}
            <button type="button" onClick={async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else if (stage.current?.requestFullscreen) await stage.current.requestFullscreen(); else throw new Error() } catch { setStatus('Полноэкранный режим недоступен в этом браузере.') } }} className={`${controls} bg-[#181818]/95 hover:bg-[#383838]`} aria-label="Переключить полноэкранный режим"><Icon name="expand" /></button>
          </div>
          </> : <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-[#181818] px-4 text-center text-sm text-white">
            <Icon name={inCall ? 'screenOff' : 'hangup'} size={25} />
            <p>{inCall ? 'Демонстрация экрана выключена' : 'Вы вышли из демокомнаты'}</p>
            {!inCall && <button type="button" className={secondary} onClick={() => { setInCall(true); setSharing(true); setStatus('') }}>{ru('Вернуться в комнату')}</button>}
          </div>}
        </div>
        {!compact && inCall && <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-1 sm:grid-rows-2">
          {[['82e146ff71d1fc7b.png', 'Вы', 'В'], ['d2771405eb34c0b8.png', 'zaum', 'Z']].map(([image, name, letter], i) => <div key={name} className={`relative flex min-h-16 items-center gap-2 rounded-[14px] border bg-[#212121] p-2 sm:min-h-0 sm:justify-center ${i || cameraOn ? 'border-[#6eaf97]/70' : 'border-white/12'}`}>
            <Avatar src={image} letter={letter} /><span className="text-sm text-white sm:absolute sm:bottom-2.5 sm:left-3">{name}</span><span className={`ml-auto grid size-6 place-items-center rounded-full sm:absolute sm:bottom-2 sm:right-2 ${i || micOn ? 'bg-[#9ddbc1] text-[#141414]' : 'bg-white/10 text-white'}`}><Icon name={i || micOn ? 'mic' : 'micOff'} size={13} /></span>
          </div>)}
        </div>}
      </div>
      <div className="p-2.5 sm:px-5 sm:py-3" onKeyDown={event => { if (event.key === 'Escape' && panel) { setPanel(null); panelTrigger.current?.focus() } }}>
        {inCall && <div role="group" aria-label="Управление звонком Echo" className="mx-auto flex w-fit flex-wrap justify-center gap-1.5 rounded-[24px] bg-[#191919] p-2 sm:rounded-full">
          <button type="button" title="Микрофон" aria-label="Микрофон" aria-pressed={micOn} className={`${controls} ${micOn ? 'bg-[#254338]' : 'bg-[#692b2b]'}`} onClick={() => { setMicOn(!micOn); setStatus(`Микрофон: ${micOn ? 'выкл.' : 'вкл.'} · только в демо`) }}><Icon name={micOn ? 'mic' : 'micOff'} /></button>
          <button type="button" title="Звук экрана" aria-label="Звук экрана" aria-pressed={!mutedAudio} className={controls} onClick={() => setMutedAudio(!mutedAudio)}><Icon name={mutedAudio ? 'mute' : 'sound'} /></button>
          <button type="button" title="Камера" aria-label="Камера" aria-pressed={cameraOn} className={`${controls} ${cameraOn ? 'bg-[#254338]' : ''}`} onClick={() => { setCameraOn(!cameraOn); setStatus(`Камера: ${cameraOn ? 'выкл.' : 'вкл.'} · только в демо`) }}><Icon name={cameraOn ? 'camera' : 'cameraOff'} /></button>
          <button type="button" title="Демонстрация экрана" aria-label="Демонстрация экрана" aria-pressed={sharing} className={`${controls} ${sharing ? 'bg-[#254338]' : ''}`} onClick={() => { media.current?.pause(); setSharing(!sharing); setPlaying(false); setStarted(false) }}><Icon name={sharing ? 'screen' : 'screenOff'} /></button>
          {([['settings', 'Настройки'], ['masks', 'Маска голоса'], ['wave', 'Саундпад'], ['film', 'Клипы']] as const).map(([id, label]) => <button key={id} type="button" title={label} aria-label={label} aria-expanded={panel === id} aria-controls={panel === id ? 'demo-tools' : undefined} className={`${controls} aria-expanded:bg-[#383838]`} onClick={event => togglePanel(id, event.currentTarget)}><Icon name={id} /></button>)}
          <button type="button" title="Завершить звонок" aria-label="Завершить звонок" className={`${controls} bg-[#752b2b] hover:bg-[#933939]`} onClick={() => { media.current?.pause(); setInCall(false); setPlaying(false); setStarted(false); setMicOn(false); setCameraOn(false); setPanel(null); setStatus('Вы вышли из демокомнаты.') }}><Icon name="hangup" /></button>
        </div>}
        {inCall && panel && <div id="demo-tools" className="mx-auto mt-2.5 max-w-md rounded-xl border border-white/14 bg-[#191919] p-3.5">
          {panel === 'settings' && <label className="flex flex-wrap items-center gap-3 text-sm"><span>Громкость демо</span><input type="range" min="0" max="100" value={volume} onChange={event => setVolume(Number(event.currentTarget.value))} className="min-h-11 min-w-26 flex-1 accent-white" /><span>{volume}%</span></label>}
          {panel === 'masks' && <div role="group" aria-label="Маски голоса" className="flex flex-wrap gap-2">{['Без маски', 'Робот', 'Рация', 'Эхо', 'Хор', 'Великан', 'Бурундук'].map(name => <button key={name} type="button" aria-pressed={mask === name} className={`${secondary} aria-pressed:bg-white aria-pressed:text-black`} onClick={() => { setMask(name); setStatus(`Маска голоса: ${name} · предпросмотр интерфейса`) }}>{name}</button>)}</div>}
          {panel === 'wave' && <div role="group" aria-label="Демо-звуки" className="flex flex-wrap gap-2">{([['Сигнал', [440, 660]], ['Победа', [392, 494, 659]]] as const).map(([name, notes]) => <button key={name} type="button" className={secondary} onClick={() => { void soundSample(name, [...notes]) }}><Icon name="play" size={16} />{name}</button>)}</div>}
          {panel === 'film' && <a className={secondary} href={`${route}.mp4`} download="echo-demo-clip.mp4"><Icon name="download" /> Скачать пример клипа</a>}
        </div>}
      </div>
    </div>
    {compact ? <figcaption role="status" className={`mt-3 px-0.5 text-sm ${ink}`}>{ru(status || active.text)}</figcaption> :
      <figcaption className={`mt-3 flex flex-wrap justify-between gap-x-5 gap-y-1 px-1 text-sm ${muted}`}><span>{ru(active.text)}</span><span role="status">{ru(status || 'Демо: камера и микрофон не подключаются')}</span></figcaption>}
  </figure>
}

const progress = [
  ['Закрытая бета', 'Первые участники проверят звонки, звук и трансляции.'],
  ['Открытое тестирование', 'Пригласим больше людей и проверим Echo на разных устройствах и в разных сетях.'],
  ['Self-host', 'Можно будет развернуть Echo на своём компьютере или сервере.'],
  ['Мобильное приложение', 'В комнату можно будет заходить с телефона через приложение.'],
]

const audioFeatures = [
  { name: 'Саундпад', body: 'Добавьте свои звуки. Включайте их прямо во время звонка.', image: assets + 'dadd62a2e868ca33.png', alt: 'Саундпад Echo: личные звуки и звуки комнаты' },
  { name: 'Маска голоса', body: 'Примерьте голос робота или великана. Верните свой одним нажатием.', image: publicFile('echo-mask.png'), alt: 'Маска голоса Echo: робот, рация, эхо, хор, великан и бурундук' },
]

const plans = [
  { tag: 'SELF-HOST', metric: 'Бесплатно', title: 'На вашем сервере', text: 'Запустите Echo на своём компьютере или сервере. Подписка не нужна.', icon: 'server', foot: '* Возможно, потребуется открыть порты на роутере.' },
  { tag: 'ПОДПИСКА', metric: '24/7', title: 'На сервере Echo', text: 'Комната всегда доступна по ссылке, даже когда ваш компьютер выключен.', icon: 'cloud', foot: 'О запуске подписки сообщим по почте.' },
] as const

const tickerItems = [['screen', '1080p / 60 fps'], ['sound', 'Звук экрана'], ['game', 'Игры с друзьями'], ['film', 'Кино вместе'], ['wave', 'Клипы до 5 минут']] as const

function SignalTicker() {
  const row = useRef<HTMLDivElement>(null)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!row.current || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setRunning(true); observer.disconnect() }
    }, { threshold: 0.4 })
    observer.observe(row.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={row} className={`${wrap} mt-8 sm:mt-11`}>
    <div className="relative isolate grid overflow-hidden rounded-2xl bg-[#151515]">
      <div aria-hidden="true" className={`${grain} -z-10`} />
      {running && <div aria-hidden="true" className="col-start-1 row-start-1 flex self-center overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] motion-reduce:hidden">
        <div className="flex w-max motion-safe:animate-[echo-ticker_4.5s_ease-out_both]" onAnimationEnd={() => setRunning(false)}>
          {[0, 1].map(copy => <ul key={copy} className="flex min-w-[1200px] shrink-0 items-center justify-around gap-8 whitespace-nowrap pr-8 text-sm font-medium text-white">
            {tickerItems.map(([icon, text]) => <li key={icon} className="flex items-center gap-2.5"><Icon name={icon} size={19} />{text}</li>)}
          </ul>)}
        </div>
      </div>}
      <ul className={`col-start-1 row-start-1 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 py-5 text-sm font-medium text-white sm:gap-x-9 ${running ? 'motion-safe:opacity-0 motion-safe:animate-[echo-ticker-settle_4.5s_linear_both]' : ''}`}>
        {tickerItems.map(([icon, text]) => <li key={icon} className="flex items-center gap-2.5"><Icon name={icon} size={19} />{text}</li>)}
      </ul>
    </div>
  </div>
}

function ClipWave({ animated }: { animated: boolean }) {
  const waveRef = useRef<HTMLDivElement>(null)
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    if (!animated || entered || !waveRef.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEntered(true); observer.disconnect() }
    }, { threshold: 0.3 })
    observer.observe(waveRef.current)
    return () => observer.disconnect()
  }, [animated, entered])
  return <div ref={waveRef} aria-hidden="true" className="flex h-6 items-center gap-[3px]">
    {Array.from({ length: animated ? 40 : 56 }, (_, i) => <span key={i} className={`flex-1 rounded-full bg-[#bcbcbc] ${entered && animated ? 'motion-safe:animate-[echo-wave_1s_ease-in-out_3]' : ''}`} style={{ height: 4 + ((i * 23 + i % 7 * 17) % 20), animationDelay: `${i * 24}ms` }} />)}
  </div>
}

function FeatureCards({ refined = false }: { refined?: boolean }) {
  return <section id="features" className="scroll-mt-8">
    <h2 className="mb-8 text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">{ru('То, что делает звонок вашим')}</h2>
    <article className={`${card} grid md:grid-cols-2`}>
      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
        <h3 className="max-w-sm text-3xl leading-tight font-semibold tracking-[-.045em] sm:text-4xl">{ru('Последние 5 минут — в клип')}</h3>
        <p className={`mt-3 max-w-sm text-base ${muted}`}>{ru('Удачный момент уже случился? Сохраните последние пять минут трансляции на компьютер.')}</p>
        <a href={publicFile('echo-scene.mp4')} download="echo-demo-clip.mp4" className={`${secondary} mt-6 w-fit`}><Icon name="download" /> Скачать пример клипа</a>
      </div>
      <div className="relative isolate flex min-h-58 items-end overflow-hidden bg-[#252525] p-4 lg:p-6">
        <Art src={publicFile('echo-scene.webp')} alt="Кадр из примера клипа" fallback="Предпросмотр клипа" className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#111] via-transparent to-transparent" />
        <div className="w-full rounded-xl border border-white/20 bg-[#171717]/95 p-3.5 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2 text-sm"><span className="flex items-center gap-2"><Icon name="wave" size={16} /> Буфер клипа</span><span className="font-mono text-[#ddd]">05:00</span></div>
          <ClipWave animated={refined} />
        </div>
      </div>
    </article>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {audioFeatures.map(item => <article key={item.name} className={`${card} flex flex-col`}>
        <div className="p-6 sm:px-8 sm:pt-8"><h3 className="text-3xl font-semibold tracking-[-.045em]">{item.name}</h3><p className={`mt-2 max-w-sm text-base ${muted}`}>{ru(item.body)}</p></div>
        <div className="echo-feature-stage mt-auto"><Art src={item.image} alt={item.alt} fallback="Скриншот недоступен" className="echo-feature-screenshot" /></div>
      </article>)}
    </div>
  </section>
}

function Hosting() {
  return <section id="hosting" className="scroll-mt-8">
    <h2 className="mb-8 text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">{ru('У себя или у нас')}</h2>
    <div className="grid gap-4 md:grid-cols-2">
      {plans.map(item => <article key={item.tag} className={`${card} flex flex-col p-6 sm:p-8`}>
        <div className="flex items-center justify-between gap-2"><span className="rounded-full border border-white/15 px-3 py-1.5 text-xs tracking-[.08em] text-[#ddd]">{item.tag}</span><span className="grid size-11 place-items-center rounded-full border border-white/15 text-[#ddd]"><Icon name={item.icon} size={21} /></span></div>
        <p className="mt-6 text-[clamp(2.5rem,5vw,4.3rem)] leading-none font-semibold tracking-[-.065em]">{item.metric}{item.tag === 'SELF-HOST' && <sup className="ml-1 text-lg text-[#ddd]">*</sup>}</p>
        <h3 className="mt-5 text-xl font-semibold">{ru(item.title)}</h3>
        <p className={`mt-2 mb-6 max-w-sm text-base ${muted}`}>{ru(item.text)}</p>
        <p className={`mt-auto text-sm ${muted}`}>{ru(item.foot)}</p>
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

function ScheduleRoadmap() {
  const [selected, setSelected] = useState(0)
  return <section id="roadmap" aria-labelledby="schedule-title" className="scroll-mt-8">
    <h2 id="schedule-title" className="mb-7 text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">План запуска</h2>
    <div className="relative isolate overflow-hidden rounded-[22px] border border-white/15 bg-[#141414] p-2.5 sm:p-5 lg:p-7">
      <Art src={publicFile('echo-rings.webp')} className="pointer-events-none absolute inset-0 -z-10 size-full object-cover opacity-75 grayscale" />
      <div aria-hidden="true" className={`${grain} -z-10`} />
      <div aria-hidden="true" className="hidden grid-cols-[minmax(15rem,.85fr)_2fr] gap-3 px-3 pb-3 text-sm text-[#ccc] md:grid">
        <span className="font-['Onest:Regular',Onest,sans-serif]">Этап</span>
        <span className="grid grid-cols-2 font-['Onest:Regular',Onest,sans-serif]"><span>Тестирование</span><span>Развитие продукта</span></span>
      </div>
      <ol className="space-y-1">
        {progress.map(([name], i) => {
          const active = selected === i
          return <li key={name}>
            <button type="button" aria-controls="schedule-detail" aria-pressed={active} onClick={() => setSelected(i)} className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-3 text-left hover:bg-white/8 focus-visible:outline-offset-[-3px] aria-pressed:bg-white/10 sm:px-4 md:min-h-16 md:grid-cols-[minmax(15rem,.85fr)_2fr]">
              <span className="flex min-w-0 items-center gap-2.5 font-['Onest:Medium',Onest,sans-serif] text-sm font-medium text-white sm:text-base"><span className={active ? 'text-white' : 'text-[#b8b8b8]'}><Icon name={milestoneIcons[i]} size={19} /></span>{name}</span>
              <span aria-hidden="true" className={`md:hidden ${active ? 'text-white' : 'text-[#b8b8b8]'}`}><Icon name="chevron" /></span>
              <span aria-hidden="true" className="relative hidden h-full grid-cols-4 items-center border-x border-white/12 md:grid">
                <span className="pointer-events-none absolute inset-0 grid grid-cols-4">{milestoneIcons.map(icon => <span key={icon} className="border-r border-white/12 last:border-0" />)}</span>
                <span className={`relative mx-1.5 h-4 origin-left rounded-[4px] sm:mx-2 ${active ? 'bg-[#ededed] motion-safe:animate-[echo-schedule_.42s_ease-out]' : 'bg-[#818181]'}`} style={{ gridColumn: i + 1 }} />
              </span>
            </button>
          </li>
        })}
      </ol>
      <div id="schedule-detail" role="status" aria-atomic="true" className="mt-2.5 flex min-h-[90px] items-start gap-3 rounded-xl border border-white/12 bg-white/5 p-3.5 sm:mt-4 sm:p-5">
        <span className="font-mono text-sm text-[#ccc]">{String(selected + 1).padStart(2, '0')} / 04</span>
        <div><p className="text-base font-semibold">{progress[selected][0]}</p><p className="mt-1 text-sm text-[#ccc]">{ru(progress[selected][1])}</p></div>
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
        {[['1080p', 'Разрешение'], ['60 fps', 'Плавность'], ['Со звуком', 'Звук экрана']].map(([name, body], index) => <div key={name} className={`py-4 sm:py-6 ${index ? 'border-l border-[#ddd] pl-2.5 sm:pl-7' : 'pr-2'}`}>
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
        <p className="mt-5 text-[clamp(2.4rem,5vw,4.1rem)] leading-none font-semibold tracking-[-.065em]">{item.metric}{index === 0 && <sup className="ml-1 text-lg">*</sup>}</p>
        <p className={`mt-3 mb-6 max-w-sm text-base ${index ? 'text-[#d2d2d2]' : ink}`}>{ru(item.text)}</p>
        <p className={`mt-auto text-sm ${index ? 'text-[#d2d2d2]' : ink}`}>{ru(item.foot)}</p>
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

export default function App() {
  const version = '1.1' as string
  const modern = false
  const refined = true
  const [headerHidden, setHeaderHidden] = useState(false)

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY)
    let travel = 0
    let frame = 0
    const update = () => {
      frame = 0
      const y = Math.max(0, window.scrollY)
      const delta = y - lastY
      lastY = y
      if (y < 24) {
        travel = 0
        setHeaderHidden(false)
        return
      }
      if (!delta) return
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0
      travel += delta
      if (travel > 10) {
        setHeaderHidden(true)
        travel = 0
      } else if (travel < -10) {
        setHeaderHidden(false)
        travel = 0
      }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return <div id="top" className={`min-h-screen overflow-x-clip pb-15 ${modern ? 'bg-[#fafafa] text-[#171717] [color-scheme:light]' : 'bg-[#0d0d0d] text-[#f5f5f5]'}`}>
    <header className={`${wrap} echo-floating-header pt-3 sm:pt-4`} data-hidden={headerHidden}>
      <div className={`echo-header flex min-h-[66px] flex-wrap items-center gap-x-4 gap-y-1 rounded-[22px] border px-3 py-2 sm:px-5 ${modern ? 'border-black/10 bg-white/70' : 'border-white/12 bg-[#181818]/55'}`}>
        <a href="#top" aria-label="Echo — начало страницы" className="inline-flex min-h-11 items-center"><span className={modern ? 'invert' : ''}><Logo /></span></a>
        <nav aria-label="Разделы лендинга" className={`echo-header-nav flex w-full flex-wrap gap-x-4 text-sm sm:w-auto sm:gap-x-6 lg:gap-x-8 ${modern ? ink : muted}`}>{[['#features', 'Возможности'], ['#hosting', 'Размещение'], ['#roadmap', 'Роадмап']].map(([href, name]) => <a key={href} href={href} className={`inline-flex min-h-11 items-center ${modern ? 'hover:text-black' : 'hover:text-white'}`}>{name}</a>)}</nav>
        <a href={modern ? '#waitlist' : '#hero-waitlist'} className={`echo-header-cta ${modern ? lightOutline : 'inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-[#171717] px-3.5 text-sm hover:bg-[#2b2b2b] sm:px-4'}`}>Записаться на бету <Icon name="upRight" size={15} /></a>
      </div>
    </header>
    <main className={refined ? '' : 'grayscale'}>
      {modern ? <ProductHero /> : <section aria-labelledby="hero-title" className="group/pointer relative isolate" onPointerMove={followPointer} onPointerLeave={resetPointer}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-[160px] -z-10 h-[840px] overflow-hidden sm:-top-[100px] sm:h-[780px] [mask-image:linear-gradient(to_bottom,black_65%,transparent)]">
          {refined && <Art src={publicFile('echo-rings.webp')} className="absolute -inset-4 size-[calc(100%+2rem)] max-w-none object-cover object-right grayscale brightness-[1.6] motion-safe:translate-x-[var(--px,0px)] motion-safe:translate-y-[var(--py,0px)] motion-safe:transition-transform motion-safe:duration-500" />}
          <Signal className={refined ? 'opacity-28' : 'opacity-45'} />
          {refined && <div className={grain} />}
        </div>
        <div aria-hidden="true" className={`${pointerLight} echo-hero-light -z-10 bg-[radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,50%),#ffffff20,transparent)]`} />
        <div className={wrap}>
          <div className="mx-auto max-w-[940px] pt-10 pb-8 text-center sm:pt-14 sm:pb-10">
            {!refined && <a href="#roadmap" className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/18 bg-[#1b1b1b] px-3.5 font-mono text-xs tracking-[.11em] text-[#ddd] hover:bg-[#2d2d2d]">{ru('ECHO / ПУТЬ К БЕТЕ')}</a>}
            <h1 id="hero-title" className="text-[clamp(2.6rem,8.2vw,7.1rem)] leading-[.94] font-semibold tracking-[-.075em] text-balance">{ru('Смотрите и играйте')} <span className="text-[#ccc]">вместе</span></h1>
            <p className={`mx-auto mt-5 max-w-[550px] text-base leading-relaxed sm:text-lg ${muted}`}>{ru('Показывайте друзьям игры и фильмы в 1080p при 60 кадрах в секунду. Они услышат и звук экрана, и ваш голос.')}</p>
            <div id="hero-waitlist" className="scroll-mt-24"><Waitlist centered /></div>
            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1">
              <a href="#demo" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#d5d5d5] hover:text-white"><Icon name="play" size={16} /> Смотреть демо</a>
              <a href="#hosting" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#b9b9b9] hover:text-white">Варианты размещения <Icon name="down" size={16} /></a>
            </div>
          </div>
          <StreamDemo key={version} color={refined} />
        </div>
      </section>}
      {refined && <SignalTicker />}
      <div className={`${wrap} flex flex-col gap-14 pt-16 sm:gap-22 sm:pt-24`}>
        {modern ? <><ProductFeatures /><ProductHosting /><ProductRoadmap /></> : <><FeatureCards key={version} refined={refined} /><Hosting />{refined ? <ScheduleRoadmap /> : <Roadmap />}</>}
        <section id="waitlist" className={`relative isolate scroll-mt-8 overflow-hidden border px-6 py-12 sm:px-12 sm:py-15 ${modern ? 'rounded-2xl border-[#222] bg-[#181818] text-white' : 'rounded-[24px] border-white/12 bg-[radial-gradient(ellipse_at_75%_35%,#2b2b2b,#151515_62%)]'}`}>
          {!modern && <Signal className="-z-10 opacity-25" />}
          {refined && <div aria-hidden="true" className={`${grain} -z-10`} />}
          <h2 className="max-w-2xl text-[clamp(2.15rem,5.4vw,3.8rem)] leading-[1.04] font-semibold tracking-[-.055em]">Узнайте, когда откроется бета</h2>
          <p className="mt-4 max-w-md text-base text-[#ddd]">{ru('Оставьте почту — сообщим о запуске тестирования и новых возможностях Echo.')}</p>
          <Waitlist />
        </section>
      </div>
    </main>
    <footer className={`${wrap} mt-9 flex min-h-24 flex-wrap items-center justify-between gap-4 py-4 grayscale sm:mt-14`}>
      <a href="#top" aria-label="Echo — начало страницы" className="inline-flex min-h-11 items-center"><span className={modern ? 'invert' : ''}><Logo /></span></a>
      <a href="#top" className={`inline-flex min-h-11 items-center gap-2 text-sm ${modern ? `${ink} hover:text-black` : `${muted} hover:text-white`}`}>Наверх <Icon name="up" size={15} /></a>
    </footer>

  </div>
}
