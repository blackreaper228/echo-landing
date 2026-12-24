import {useState, type FormEvent} from 'react'

export default function Waitlist({ centered = false }: { centered?: boolean }) {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')
  const endpoint = import.meta.env.VITE_WAITLIST_ENDPOINT || (import.meta.env.DEV ? '/api/waitlist' : 'https://formspree.io/f/xnpvowvq')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!consent || state === 'pending') return
    setState('pending')
    try {
      if (!endpoint) throw Error('Not configured')
      const query = new URLSearchParams(window.location.search)
      const attribution = Object.fromEntries(
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']
          .map(key => [key, (query.get(key) ?? '').trim().slice(0, 256)] as const)
          .filter(([, value]) => value.length > 0),
      )
      const response = await fetch(endpoint, {method: 'POST', headers: {'Content-Type':'application/json', Accept:'application/json'}, body: JSON.stringify({ email: email.trim(), consent, ...attribution })})
      if (!response.ok) throw Error('Request failed')
      setState('success')
    } catch { setState('error') }
  }
  if (state === 'success') return <div role="status" className={`mt-6 max-w-xl rounded-2xl border border-white/15 bg-white/5 p-5 ${centered ? 'mx-auto text-center' : ''}`}><p className="font-semibold text-lg">Вы в списке</p><p className="mt-1 text-sm text-[#bbb]">Сообщим на почту, когда откроется тестирование.</p></div>
  return <form onSubmit={submit} className={`mt-6 max-w-xl ${centered ? 'mx-auto' : ''}`}>
    <div className="flex flex-col gap-2 sm:flex-row">
      <input aria-label="Электронная почта" type="email" name="email" placeholder="name@example.com" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} className="min-h-12 min-w-0 flex-1 rounded-full border border-white/20 bg-[#141414] px-5 text-white placeholder:text-[#999] focus:outline-2 focus:outline-white" />
      <button type="submit" disabled={!consent || state === 'pending'} className="min-h-12 shrink-0 rounded-full bg-[#f1f1f1] px-5 text-sm font-semibold text-[#141414] transition-colors hover:bg-[#d4d4d4] disabled:opacity-50">{state === 'pending' ? 'Отправляем…' : 'Записаться на бету'}</button>
    </div>
    <label className={`mt-3 flex items-start gap-2 text-left text-sm text-[#bbb] ${centered ? 'justify-center' : ''}`}><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} required className="mt-1 shrink-0 accent-white" /> Согласен на обработку email для уведомлений о запуске Echo</label>
    {state === 'error' && <p role="alert" className="mt-3 text-sm text-[#ddd]">{endpoint ? 'Не удалось отправить заявку. Попробуйте ещё раз.' : 'Регистрация пока не открыта. Попробуйте позже.'}</p>}
  </form>
}

