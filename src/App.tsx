import { useEffect, useState } from 'react'
import { ArrowRight, HelpCircle, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import type { CharacterId, Choice, GameState } from './game/types'
import { advance, afterPayments, applyChoice, clearSave, load, newGame, save } from './game/engine'
import { NAMES } from './game/scenarios'
import { SceneArt } from './components/SceneArt'
import { Person } from './components/Character'
import { EndingScreen, Hud, OutcomeScreen, PaymentsScreen, PlansPanel, ScenarioScreen } from './components/GameScreens'
import { BigButton, isMuted, setMuted, sfx } from './components/ui'

declare global {
  interface Window {
    claude?: { hot?: { snapshot: (f: () => unknown) => void; ready?: (f: (d: unknown) => void) => void; data?: unknown } }
  }
}

const CHARS: { id: CharacterId; blurb: string }[] = [
  { id: 'dani', blurb: '23 años. Trabaja en un call center y estudia en línea los fines de semana.' },
  { id: 'lupita', blurb: '25 años. Atiende una farmacia en el centro y le manda dinero a su mamá.' },
  { id: 'beto', blurb: '22 años. Repartidor en moto prestada, sueña con poner su propio taller.' },
]

function initial(): GameState {
  const hot = window.claude?.hot?.data as GameState | undefined
  if (hot && hot.version === 1) return hot
  return { ...newGame(), phase: 'title' }
}

export default function App() {
  const [s, setS] = useState<GameState>(initial)
  const [saved] = useState<GameState | null>(() => load())
  const [howTo, setHowTo] = useState(false)
  const [plans, setPlans] = useState(false)
  const [mute, setMute] = useState(isMuted())

  useEffect(() => {
    if (s.phase === 'playing' || s.phase === 'ending') save(s)
    window.claude?.hot?.snapshot(() => s)
  }, [s])

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [s.screen, s.current, s.phase])

  const start = (c: CharacterId) => setS({ ...newGame(c), phase: 'intro' })
  const begin = () => setS((p) => advance({ ...p, phase: 'playing' }))
  const choose = (c: Choice) => setS((p) => applyChoice(p, c))
  const next = () => setS((p) => {
    const n = advance(p)
    if (n.screen === 'payments') sfx(n.pendingPayments?.lines.some((l) => l.status === 'atrasado') ? 'bad' : 'alert')
    if (n.phase === 'ending') sfx('good')
    return n
  })
  const restart = () => { clearSave(); setS({ ...newGame(), phase: 'select' }) }
  const toggleMute = () => { setMuted(!mute); setMute(!mute) }

  const topBar = (
    <div className="fixed right-3 top-3 z-40 flex gap-2">
      <button onClick={toggleMute} className="grid h-11 w-11 place-items-center rounded-full bg-plum2/90 text-paper" aria-label={mute ? 'Activar sonido' : 'Silenciar'}>{mute ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
      <button onClick={() => setHowTo(true)} className="grid h-11 w-11 place-items-center rounded-full bg-plum2/90 text-paper" aria-label="¿Cómo se juega?"><HelpCircle size={20} /></button>
    </div>
  )

  let body
  if (s.phase === 'title') {
    body = (
      <main className="relative flex min-h-full flex-col">
        <div className="absolute inset-0 -z-0"><SceneArt scene="titulo" character="dani" mood="feliz" time="tarde" /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-plum/10 via-plum/0 to-plum/95" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-end gap-5 px-4 pb-10 pt-28">
          <div className="enter max-w-2xl">
            <p className="inline-block -rotate-2 rounded-xl bg-oro px-3 py-1 font-display text-lg font-extrabold text-plum shadow-lg">Compra ahora, paga después</p>
            <h1 className="mt-3 font-display text-[clamp(52px,10vw,104px)] font-extrabold leading-[.9] text-white drop-shadow-[0_5px_0_#e2337d]">
              ¿Y Ahora<br />Cómo Pago?
            </h1>
          </div>
          <div className="enter max-w-xl rounded-3xl bg-paper/95 p-5 text-ink card-shadow" style={{ animationDelay: '.15s' }}>
            <p className="text-[17px] leading-relaxed">
              Es primero de mes. Acabas de recibir tu sueldo y tienes <b>$8,000 pesos</b> para sobrevivir las próximas cuatro semanas. Tienes cosas que comprar, cuentas que pagar y algunas tentaciones en el camino.
            </p>
            <p className="mt-2 font-display text-xl font-extrabold">¿Podrás llegar al final del mes sin quedarte sin dinero?</p>
          </div>
          <div className="enter flex flex-wrap gap-3" style={{ animationDelay: '.3s' }}>
            {saved && saved.phase !== 'title' && (
              <BigButton color="oro" onClick={() => setS(saved)} className="flex items-center gap-2" id="btn-continuar-partida">
                <Play size={20} /> Continuar (día {saved.day})
              </BigButton>
            )}
            <BigButton onClick={() => setS({ ...s, phase: 'select' })} className="flex items-center gap-2 text-xl" id="btn-comenzar">COMENZAR A JUGAR <ArrowRight size={22} /></BigButton>
            <BigButton color="paper" onClick={() => setHowTo(true)} className="flex items-center gap-2" id="btn-como">¿Cómo se juega?</BigButton>
          </div>
        </div>
      </main>
    )
  } else if (s.phase === 'select') {
    body = (
      <main className="talavera min-h-full px-4 py-10">
        <div className="mx-auto max-w-[1100px]">
          <h1 className="enter text-center font-display text-[clamp(36px,6vw,56px)] font-extrabold leading-none">¿Quién eres este mes?</h1>
          <p className="enter mt-2 text-center text-[17px] text-paper/80">Misma colonia, mismo sueldo, mismas tentaciones. Escoge con quién vivir el mes.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {CHARS.map((c, i) => (
              <button key={c.id} id={`pj-${c.id}`} onClick={() => { sfx('coin'); start(c.id) }} style={{ animationDelay: `${i * 0.1}s` }}
                className="enter group overflow-hidden rounded-3xl bg-paper text-left text-ink card-shadow transition hover:-translate-y-2">
                <div className={`grid h-56 place-items-end ${['bg-turq', 'bg-rosa', 'bg-oro'][i]}`}>
                  <svg viewBox="-80 -190 160 200" className="h-full transition group-hover:scale-105"><Person who={c.id} x={0} y={0} mood="feliz" pose={i === 1 ? 'wave' : 'stand'} /></svg>
                </div>
                <div className="p-4">
                  <p className="font-display text-3xl font-extrabold leading-none">{NAMES[c.id]}</p>
                  <p className="mt-1 text-[15px] text-mute">{c.blurb}</p>
                  <p className="mt-3 inline-flex items-center gap-1 font-display font-extrabold text-rosa">Jugar <ArrowRight size={18} /></p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>
    )
  } else if (s.phase === 'intro') {
    body = (
      <main className="talavera grid min-h-full place-items-center px-4 py-10">
        <div className="enter w-full max-w-2xl overflow-hidden rounded-3xl bg-paper text-ink card-shadow">
          <div className="aspect-[16/9]"><SceneArt scene="cuarto" character={s.character} mood="feliz" time="manana" /></div>
          <div className="p-6">
            <h1 className="font-display text-4xl font-extrabold leading-none">Hola, {NAMES[s.character]}.</h1>
            <p className="mt-3 text-[17px] leading-relaxed">
              Te van a pasar cosas normales de un mes normal: renta, despensa, los cuates, el celular que ya no da más... y en cada esquina, alguien ofreciéndote pagar "después".
            </p>
            <p className="mt-2 text-[17px] leading-relaxed">
              Los pagos a plazos se cobran <b>solos</b> en su fecha. Arriba siempre vas a ver tu dinero, lo que debes y lo que ya comprometiste. Nadie te va a regañar: solo vas a ver qué pasa.
            </p>
            <BigButton onClick={begin} className="mt-5 flex w-full items-center justify-center gap-2" id="btn-empezar-mes">Empezar el mes <ArrowRight size={20} /></BigButton>
          </div>
        </div>
      </main>
    )
  } else {
    body = (
      <main className="talavera min-h-full">
        {s.phase === 'playing' && <Hud s={s} onPlans={() => setPlans(true)} />}
        {s.phase === 'playing' && s.screen === 'scenario' && s.current && <ScenarioScreen s={s} onChoose={choose} />}
        {s.phase === 'playing' && s.screen === 'outcome' && <OutcomeScreen s={s} onNext={next} />}
        {s.phase === 'playing' && s.screen === 'payments' && <PaymentsScreen s={s} onNext={() => setS((p) => afterPayments(p))} />}
        {s.phase === 'ending' && <EndingScreen s={s} onRestart={restart} />}
        {s.phase === 'playing' && (
          <div className="mx-auto flex max-w-[1240px] items-center justify-end gap-2 px-4 pb-8">
            <button onClick={toggleMute} className="grid h-11 w-11 place-items-center rounded-full bg-plum2 text-paper" aria-label={mute ? 'Activar sonido' : 'Silenciar'}>{mute ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
            <button onClick={() => setHowTo(true)} className="grid h-11 w-11 place-items-center rounded-full bg-plum2 text-paper" aria-label="¿Cómo se juega?"><HelpCircle size={20} /></button>
            <button onClick={restart} className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-[15px] font-bold text-paper/60 hover:text-paper"><RotateCcw size={16} /> Reiniciar partida</button>
          </div>
        )}
      </main>
    )
  }

  return (
    <>
      {body}
      {(s.phase === 'title' || s.phase === 'select' || s.phase === 'intro') && topBar}
      {plans && <PlansPanel s={s} onClose={() => setPlans(false)} />}
      {howTo && <HowTo onClose={() => setHowTo(false)} />}
    </>
  )
}

function HowTo({ onClose }: { onClose: () => void }) {
  const steps: [string, string][] = [
    ['Vive el mes', 'Empiezas el día 1 con $8,000. Cada escena es un momento del mes con 2 a 4 decisiones.'],
    ['Mira tu tablero', 'Arriba ves tu dinero disponible, lo que has gastado, lo que debes y lo que ya comprometiste para los próximos 30 días.'],
    ['Ojo con los plazos', 'Cada tarjeta te dice cuánto pagas HOY y cuánto te comprometes a pagar EN TOTAL. No es lo mismo.'],
    ['Los cobros son automáticos', 'Pagos semanales (días 7, 14, 21, 28), quincenales (15 y 30) y mensuales (30) se descuentan solos. Si no te alcanza, hay comisión.'],
    ['Cinco finales', 'Tu final depende solo de tus decisiones. Juega varias veces y prueba otras estrategias.'],
  ]
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" onClick={onClose}>
      <div className="enter max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-paper p-6 text-ink sm:rounded-3xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Cómo se juega">
        <div className="flex items-start justify-between">
          <h2 className="font-display text-3xl font-extrabold leading-none">¿Cómo se juega?</h2>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-ink/10" aria-label="Cerrar"><X /></button>
        </div>
        <ol className="mt-4 space-y-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-lg font-extrabold ${['bg-oro', 'bg-turq text-white', 'bg-rosa text-white', 'bg-plum text-oro', 'bg-oro'][i]}`}>{i + 1}</span>
              <div><p className="font-display text-xl font-extrabold leading-tight">{t}</p><p className="text-[15px] text-mute">{d}</p></div>
            </li>
          ))}
        </ol>
        <p className="mt-4 rounded-xl bg-turq/10 p-3 text-[15px]">
          <b>Dato:</b> no todos los "compra ahora, paga después" cobran intereses. Algunos son de verdad sin intereses si pagas a tiempo. Pero todos son una obligación con tu dinero del futuro. Las marcas del juego son inventadas.
        </p>
        <BigButton onClick={onClose} className="mt-4 w-full">¡Entendido!</BigButton>
      </div>
    </div>
  )
}
