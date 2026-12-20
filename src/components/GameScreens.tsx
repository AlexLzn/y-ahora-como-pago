import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  AlertTriangle, ArrowRight, BadgePercent, CalendarClock, CheckCircle2, Clock, CreditCard, HandCoins,
  Lightbulb, PiggyBank, Receipt, RotateCcw, Sparkles, TrendingDown, TrendingUp, Wallet, X, XCircle,
} from 'lucide-react'
import type { Choice, ChoiceTag, GameState, Plan } from '../game/types'
import { SCENARIOS, WEEK_TITLES, NAMES } from '../game/scenarios'
import { ENDINGS } from '../game/endings'
import {
  FREQ_LABEL, FREQ_NOUN, MONTH_DAYS, canAfford, decideEnding, fmt, metrics, moodFace, planDates, planTotal, realization, remainingOwed, report,
} from '../game/engine'
import { SceneArt } from './SceneArt'
import { Person } from './Character'
import { BigButton, Money, sfx } from './ui'

// ───────── tablero ─────────

function Stat({ label, children, tone = 'paper', icon }: { label: string; children: ReactNode; tone?: 'paper' | 'oro' | 'rosa' | 'turq'; icon: ReactNode }) {
  const c = { paper: 'text-paper', oro: 'text-oro', rosa: 'text-[#ff7bb0]', turq: 'text-[#5fe0da]' }[tone]
  return (
    <div className="flex min-w-0 flex-col rounded-xl bg-white/6 px-3 py-2">
      <span className="flex items-center gap-1 text-[13px] font-bold text-paper/70">{icon}{label}</span>
      <span className={`font-display text-lg font-extrabold leading-tight sm:text-xl ${c}`}>{children}</span>
    </div>
  )
}

export function Hud({ s, onPlans }: { s: GameState; onPlans: () => void }) {
  const m = metrics(s)
  const face = moodFace(s)
  const dueDays = new Set<number>()
  for (const p of s.plans) for (const d of planDates(p)) if (d <= MONTH_DAYS) dueDays.add(d)
  const week = s.day <= 7 ? 1 : s.day <= 14 ? 2 : s.day <= 21 ? 3 : 4
  return (
    <>
    <header className="z-30 border-b-4 border-rosa bg-plum/95 backdrop-blur lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-2 px-3 py-2 sm:px-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-oro bg-turq">
            <svg viewBox="-34 -150 68 68" className="h-full w-full"><Person who={s.character} x={0} y={0} mood={face} /></svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate font-display text-lg font-extrabold leading-none">
                Día {s.day} <span className="text-paper/60">· Semana {week}: {WEEK_TITLES[week - 1]}</span>
              </p>
              <span className="shrink-0 text-[13px] font-bold text-paper/70">{m.daysLeft} {m.daysLeft === 1 ? 'día restante' : 'días restantes'}</span>
            </div>
            {/* línea del mes */}
            <div className="relative mt-2 flex h-3 gap-[2px]" aria-label={`Día ${s.day} de ${MONTH_DAYS}`}>
              {Array.from({ length: MONTH_DAYS }).map((_, i) => {
                const d = i + 1
                return (
                  <div key={d} title={dueDays.has(d) ? `Día ${d}: pagos` : `Día ${d}`}
                    className={`relative flex-1 rounded-sm ${d <= s.day ? 'bg-oro' : 'bg-white/15'} ${d % 7 === 0 ? 'mr-[3px]' : ''}`}>
                    {dueDays.has(d) && <span className={`absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-plum ${d > s.day ? 'bg-rosa' : 'bg-white/50'}`} />}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr_auto]">
          <Stat label="Dinero disponible" tone="oro" icon={<Wallet size={14} />}>
            <Money value={s.cash} />
            {s.savings > 0 && <span className="block text-[13px] font-bold text-[#5fe0da]">+ {fmt(s.savings)} apartado</span>}
          </Stat>
          <Stat label="Ingresos del mes" icon={<TrendingUp size={14} />}><Money value={s.income} /></Stat>
          <Stat label="Gastos acumulados" icon={<TrendingDown size={14} />}><Money value={s.spent} /></Stat>
          <Stat label="Deudas pendientes" tone={m.debt ? 'rosa' : 'paper'} icon={<Receipt size={14} />}>
            <Money value={m.debt} />
            {m.overdue > 0 && <span className="block text-[13px] font-bold text-[#ff7bb0]">{fmt(m.overdue)} vencido</span>}
          </Stat>
          <Stat label="Pagos comprometidos" tone={m.next30 ? 'rosa' : 'paper'} icon={<CalendarClock size={14} />}>
            <Money value={m.next30} />
            <span className="block text-[13px] font-bold text-paper/60">próximos 30 días</span>
          </Stat>
          <button onClick={() => { sfx('click'); onPlans() }}
            className="col-span-1 flex min-h-11 flex-col items-center justify-center rounded-xl bg-rosa px-3 py-2 font-display font-extrabold leading-tight text-white hover:bg-rosa2 lg:col-auto">
            <CreditCard size={18} />
            <span className="text-[15px]">Mis pagos</span>
            <span className="text-[13px] opacity-90">{m.activePlans} {m.activePlans === 1 ? 'plan' : 'planes'}</span>
          </button>
        </div>
        {m.nextPayDay && m.nextPayDay <= MONTH_DAYS && (
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-paper/80">
            <Clock size={14} className="text-oro" /><span>Próximo cobro automático: <span className="text-oro">día {m.nextPayDay}</span>, {fmt(m.nextPayAmount)}</span>
          </p>
        )}
      </div>
    </header>
    <div className="sticky top-0 z-30 flex items-center gap-3 border-b-2 border-rosa bg-plum/95 px-3 py-1.5 backdrop-blur lg:hidden">
      <span className="font-display font-extrabold">Día {s.day}</span>
      <span className="font-display font-extrabold text-oro">{fmt(s.cash)}</span>
      {m.next30 > 0 && <span className="truncate text-[13px] font-bold text-[#ff7bb0]">{fmt(m.next30)} comprometidos</span>}
      <button onClick={() => { sfx('click'); onPlans() }} className="ml-auto min-h-9 shrink-0 rounded-lg bg-rosa px-3 font-display text-[14px] font-extrabold">Mis pagos</button>
    </div>
    </>
  )
}

// ───────── panel de planes ─────────

export function PlansPanel({ s, onClose }: { s: GameState; onClose: () => void }) {
  const m = metrics(s)
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div className="enter max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-paper p-5 text-ink sm:rounded-3xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Mis pagos">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-none">Mis pagos</h2>
            <p className="mt-1 text-mute">Todo lo que ya te comprometiste a pagar. Se cobra solo en cada fecha.</p>
          </div>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-ink/10" aria-label="Cerrar"><X /></button>
        </div>
        {!s.plans.length ? (
          <div className="mt-6 rounded-2xl bg-turq/10 p-6 text-center">
            <CheckCircle2 className="mx-auto text-turq" size={40} />
            <p className="mt-2 font-display text-xl font-extrabold">Cero planes de pago</p>
            <p className="text-mute">Tu sueldo del próximo mes es completamente tuyo.</p>
          </div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-ink/5 p-3"><p className="text-[13px] font-bold text-mute">Debes en total</p><p className="font-display text-2xl font-extrabold text-rosa">{fmt(m.planDebt)}</p></div>
              <div className="rounded-2xl bg-ink/5 p-3"><p className="text-[13px] font-bold text-mute">Próximos 30 días</p><p className="font-display text-2xl font-extrabold">{fmt(m.next30)}</p></div>
              <div className="rounded-2xl bg-ink/5 p-3"><p className="text-[13px] font-bold text-mute">Del próximo mes</p><p className="font-display text-2xl font-extrabold">{Math.round((m.nextMonth / 8000) * 100)}%</p></div>
            </div>
            <ul className="mt-4 flex flex-col gap-2">
              {s.plans.map((p) => <PlanRow key={p.id} p={p} day={s.day} />)}
            </ul>
          </>
        )}
        <p className="mt-4 rounded-xl bg-oro/20 p-3 text-[15px]">
          <b>"Sin intereses"</b> significa que si pagas a tiempo no pagas más que el precio. <b>"Con intereses"</b> significa que el total es mayor que el precio de contado. En los dos casos, atrasarte trae comisiones.
        </p>
      </div>
    </div>
  )
}

function PlanRow({ p, day }: { p: Plan; day: number }) {
  const dates = planDates(p)
  const done = dates.filter((d) => d <= day).length
  const owed = remainingOwed(p, day)
  const pct = p.settledDay !== undefined ? 100 : (done / p.count) * 100
  const lastMonth = Math.ceil((dates.at(-1) || 0) / MONTH_DAYS)
  return (
    <li className={`rounded-2xl border-2 p-3 ${p.overdue ? 'border-rosa bg-rosa/5' : 'border-ink/10 bg-white'}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="font-display text-lg font-extrabold">{p.item} <span className="text-[13px] font-bold text-mute">· {p.provider}</span></p>
        <p className="font-display text-lg font-extrabold">{fmt(p.installment)} <span className="text-[13px] text-mute">{FREQ_LABEL[p.frequency]}</span></p>
      </div>
      <div className="mt-1 flex flex-wrap gap-1.5 text-[13px] font-bold">
        <span className={`rounded-full px-2 py-0.5 ${p.interestFree ? 'bg-turq/15 text-turq2' : 'bg-rosa/15 text-rosa2'}`}>{p.interestFree ? 'Sin intereses' : `Con intereses: +${fmt(planTotal(p) - p.price)}`}</span>
        <span className="rounded-full bg-ink/5 px-2 py-0.5">Precio {fmt(p.price)} · Total {fmt(planTotal(p))}</span>
        <span className="rounded-full bg-ink/5 px-2 py-0.5">{p.settledDay !== undefined ? 'Ya no debes nada' : lastMonth > 1 ? `Hasta el mes ${lastMonth}` : 'Termina este mes'}</span>
        {p.overdue > 0 && <span className="rounded-full bg-rosa px-2 py-0.5 text-white">Vencido: {fmt(p.overdue)}</span>}
        {p.settledDay !== undefined && <span className="rounded-full bg-turq px-2 py-0.5 text-white">Liquidado el día {p.settledDay}</span>}
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-turq" style={{ width: `${pct}%` }} /></div>
      <p className="mt-1 text-[13px] text-mute">{done} de {p.count} pagos {FREQ_NOUN[p.frequency]} · faltan {fmt(owed)}</p>
    </li>
  )
}

// ───────── escena + diálogo ─────────

function Stage({ s, children, sceneOverride, bubbles }: { s: GameState; children?: ReactNode; sceneOverride?: Parameters<typeof SceneArt>[0]['scene']; bubbles?: string[] }) {
  const sc = SCENARIOS.find((x) => x.id === s.current)
  return (
    <div className="relative overflow-hidden rounded-3xl border-4 border-plum2 bg-plum2 card-shadow">
      <div className="aspect-[16/10] w-full sm:aspect-[16/9]">
        <SceneArt scene={sceneOverride || sc?.scene || 'cuarto'} time={sc?.time} character={s.character} mood={moodFace(s)} bubbles={bubbles} />
      </div>
      {children}
    </div>
  )
}

const TAG_STYLE: Record<ChoiceTag, { label: string; cls: string; icon: ReactNode }> = {
  contado: { label: 'De contado', cls: 'bg-oro/25 text-[#8a5a00]', icon: <Wallet size={14} /> },
  bnpl: { label: 'Paga después', cls: 'bg-rosa/15 text-rosa2', icon: <CreditCard size={14} /> },
  interes: { label: 'Crédito con intereses', cls: 'bg-rosa text-white', icon: <BadgePercent size={14} /> },
  ahorro: { label: 'Ahorro', cls: 'bg-turq/15 text-turq2', icon: <PiggyBank size={14} /> },
  barato: { label: 'Opción económica', cls: 'bg-turq/15 text-turq2', icon: <HandCoins size={14} /> },
  esperar: { label: 'Esperar', cls: 'bg-ink/10 text-ink', icon: <Clock size={14} /> },
  neutral: { label: 'Decisión', cls: 'bg-ink/10 text-ink', icon: <Sparkles size={14} /> },
  ingreso: { label: 'Ingreso extra', cls: 'bg-turq/15 text-turq2', icon: <TrendingUp size={14} /> },
  fiado: { label: 'Fiado', cls: 'bg-oro/25 text-[#8a5a00]', icon: <Receipt size={14} /> },
}

function ChoiceCard({ c, s, i, onPick }: { c: Choice; s: GameState; i: number; onPick: () => void }) {
  const ok = canAfford(s, c)
  const t = TAG_STYLE[c.tag]
  const today = c.cost || 0
  const total = c.plan ? planTotal(c.plan) : null
  return (
    <button
      disabled={!ok}
      onClick={onPick}
      style={{ animationDelay: `${0.08 * i + 0.1}s` }}
      className={`enter group relative w-full rounded-2xl border-2 bg-paper p-4 text-left text-ink transition ${ok ? 'border-transparent hover:-translate-y-1 hover:border-oro hover:shadow-[0_8px_0_#b37a00]' : 'cursor-not-allowed opacity-55'} card-shadow`}
    >
      {c.badge && <span className="absolute -top-3 right-3 rotate-2 rounded-full bg-oro px-3 py-0.5 font-display text-[15px] font-extrabold text-plum shadow">{c.badge}</span>}
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-plum font-display text-lg font-extrabold text-oro">{String.fromCharCode(65 + i)}</span>
        <div className="min-w-0 flex-1">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[13px] font-extrabold ${t.cls}`}>{t.icon}{t.label}</span>
          <p className="mt-1 font-display text-xl font-extrabold leading-tight">{c.label}</p>
          <ul className="mt-1 space-y-0.5 text-[15px] text-mute">
            {c.bullets.map((b) => <li key={b} className="flex gap-1.5"><span className="text-rosa">•</span>{b}</li>)}
          </ul>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[13px] font-extrabold">
            <span className="rounded-lg bg-plum px-2 py-1 text-paper">Hoy: {c.gain ? `+${fmt(c.gain)}` : c.save ? `apartas ${fmt(c.save)}` : fmt(today)}</span>
            {total !== null && <span className="rounded-lg bg-rosa px-2 py-1 text-white">Te comprometes a: {fmt(total)}</span>}
            {total !== null && c.plan && !c.plan.interestFree && <span className="rounded-lg bg-oro px-2 py-1 text-plum">+{fmt(total - c.plan.price)} de intereses</span>}
          </div>
          {!ok && <p className="mt-2 flex items-center gap-1 text-[15px] font-extrabold text-rosa"><XCircle size={16} /> No te alcanza</p>}
        </div>
      </div>
    </button>
  )
}

export function ScenarioScreen({ s, onChoose }: { s: GameState; onChoose: (c: Choice) => void }) {
  const sc = SCENARIOS.find((x) => x.id === s.current)!
  const choices = sc.choices(s)
  return (
    <div key={sc.id} className="mx-auto grid max-w-[1240px] gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="enter flex flex-col gap-3">
        <Stage s={s}>
          <div className="absolute left-3 top-3 rounded-2xl bg-plum px-3 py-1 font-display font-extrabold text-oro shadow-lg">DÍA {sc.day}</div>
        </Stage>
        <div className="relative rounded-3xl bg-paper p-5 text-ink card-shadow">
          {sc.speaker && <span className="absolute -top-4 left-5 rounded-full bg-turq px-3 py-0.5 font-display font-extrabold text-white">{sc.speaker}</span>}
          <h2 className="font-display text-[clamp(26px,4vw,40px)] font-extrabold leading-[1.05]">{sc.title}</h2>
          <p className="mt-2 text-[17px] leading-relaxed">{sc.text(s)}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <p className="font-display text-lg font-extrabold text-oro">¿Qué haces?</p>
        {choices.map((c, i) => (
          <ChoiceCard key={c.id} c={c} s={s} i={i} onPick={() => { sfx(c.plan ? 'coin' : 'click'); onChoose(c) }} />
        ))}
      </div>
    </div>
  )
}

// ───────── resultado de una decisión ─────────

function Bar({ label, value, max, cls }: { label: string; value: number; max: number; cls: string }) {
  return (
    <div className="grid grid-cols-[7.5em_minmax(0,1fr)_auto] items-center gap-2 text-[15px]">
      <span className="font-bold text-mute">{label}</span>
      <div className="h-4 overflow-hidden rounded-full bg-ink/10"><div className={`h-full rounded-full ${cls}`} style={{ width: `${Math.max(2, (value / max) * 100)}%`, transition: 'width .8s' }} /></div>
      <span className="font-display font-extrabold tabular-nums">{fmt(value)}</span>
    </div>
  )
}

export function OutcomeScreen({ s, onNext }: { s: GameState; onNext: () => void }) {
  const o = s.lastOutcome!
  const delta = o.cashDelta + o.savingsDelta
  return (
    <div className="mx-auto grid max-w-[1240px] items-start gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <Stage s={s} />
      <div className="enter flex flex-col gap-3 rounded-3xl bg-paper p-5 text-ink card-shadow">
        <p className="font-display text-[15px] font-extrabold text-rosa">Elegiste</p>
        <h2 className="font-display text-3xl font-extrabold leading-[1.05]">{o.title}</h2>
        <p className="text-[17px] leading-relaxed">{o.text}</p>
        <div className="flex flex-wrap gap-2">
          <span className={`rounded-xl px-3 py-1.5 font-display text-lg font-extrabold ${delta < 0 ? 'bg-rosa/15 text-rosa2' : delta > 0 ? 'bg-turq/15 text-turq2' : 'bg-ink/10'}`}>
            {delta === 0 ? 'Hoy: $0' : `${delta > 0 ? '+' : ''}${fmt(delta)} hoy`}
          </span>
          {o.savingsDelta !== 0 && <span className="rounded-xl bg-turq/15 px-3 py-1.5 font-display text-lg font-extrabold text-turq2">Apartado {o.savingsDelta > 0 ? '+' : ''}{fmt(o.savingsDelta)}</span>}
        </div>
        {o.plan && (
          <div className="rounded-2xl border-2 border-dashed border-rosa bg-rosa/5 p-4">
            <p className="flex items-center gap-1.5 font-display text-lg font-extrabold text-rosa2"><CreditCard size={18} /> Firmaste un plan de pagos</p>
            <p className="text-[15px]">{o.plan.count} pagos {FREQ_NOUN[o.plan.frequency]} de <b>{fmt(o.plan.installment)}</b>. {o.plan.interestFree ? 'Sin intereses si pagas a tiempo.' : <b>Con intereses.</b>}</p>
            <div className="mt-3 space-y-2">
              <Bar label="Precio real" value={o.plan.price} max={o.plan.total} cls="bg-oro" />
              <Bar label="Pagaste hoy" value={0} max={o.plan.total} cls="bg-turq" />
              <Bar label="Comprometido" value={o.plan.total} max={o.plan.total} cls="bg-rosa" />
            </div>
          </div>
        )}
        {o.hidden && (
          <p className="flex gap-2 rounded-2xl bg-oro/25 p-3 text-[15px]"><Lightbulb className="shrink-0 text-[#8a5a00]" size={20} /><span><b>Ojo:</b> {o.hidden}</span></p>
        )}
        <BigButton onClick={onNext} className="mt-auto flex items-center justify-center gap-2" id="btn-continuar">Continuar <ArrowRight size={20} /></BigButton>
      </div>
    </div>
  )
}

// ───────── día de cobro ─────────

export function PaymentsScreen({ s, onNext }: { s: GameState; onNext: () => void }) {
  const ev = s.pendingPayments!
  const total = ev.lines.filter((l) => l.status === 'pagado' || l.status === 'atrasado').reduce((a, l) => a + l.amount, 0)
  const late = ev.lines.filter((l) => l.status === 'atrasado')
  const days = [...new Set(ev.lines.map((l) => l.day))].sort((a, b) => a - b)
  const quincena = days.some((d) => d === 15 || d === 30)
  const dayLabel = days.length === 1 ? `Día ${days[0]}` : `Días ${days.slice(0, -1).join(', ')} y ${days.at(-1)}`
  return (
    <div className="mx-auto grid max-w-[900px] gap-4 px-3 py-4 sm:px-4">
      <div className={`enter rounded-3xl bg-paper p-5 text-ink card-shadow ${late.length ? 'shake' : ''}`} style={late.length ? { animationIterationCount: 2 } : undefined}>
        <div className="alarm mx-auto -mt-1 mb-3 grid h-16 w-16 place-items-center rounded-full bg-rosa text-white"><AlertTriangle size={34} /></div>
        <p className="text-center font-display text-[15px] font-extrabold text-rosa">{dayLabel} · cobro automático</p>
        <h2 className="text-center font-display text-[clamp(28px,5vw,46px)] font-extrabold leading-[1.05]">
          ¡ATENCIÓN! {quincena ? 'Esta quincena' : 'Esta semana'} tienes {fmt(total)} en pagos pendientes.
        </h2>
        <ul className="mt-4 flex flex-col gap-2">
          {ev.lines.map((l, i) => (
            <li key={i} style={{ animationDelay: `${i * 0.12}s` }} className={`enter flex items-center gap-3 rounded-2xl p-3 ${l.status === 'atrasado' ? 'bg-rosa text-white' : 'bg-ink/5'}`}>
              {l.status === 'pagado' ? <CheckCircle2 className="shrink-0 text-turq" /> : <XCircle className="shrink-0" />}
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-extrabold leading-tight">{l.item} <span className="text-[13px] font-bold opacity-70">· {l.provider}</span></p>
                {l.note && <p className="text-[13px] font-bold opacity-80">{l.note}</p>}
              </div>
              <span className="font-display text-xl font-extrabold tabular-nums">{fmt(l.amount)}</span>
            </li>
          ))}
        </ul>
        {ev.usedSavings > 0 && <p className="mt-3 rounded-xl bg-turq/15 p-3 text-[15px] font-bold text-turq2">No alcanzaba con lo de la cuenta: se tomaron {fmt(ev.usedSavings)} de tu apartado.</p>}
        {late.length > 0 && (
          <p className="mt-3 rounded-xl bg-oro/30 p-3 text-[15px]">
            <b>No te alcanzó para {late.length === 1 ? 'un pago' : `${late.length} pagos`}.</b> Se cobró comisión por atraso y lo vencido se intentará cobrar en la siguiente fecha. Si sigues sin pagar, pueden llegar más comisiones, llamadas de cobranza y un mal historial en Buró de crédito.
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px] font-bold text-mute">Te quedan <span className="font-display text-xl text-ink">{fmt(s.cash)}</span>{s.savings ? ` + ${fmt(s.savings)} apartados` : ''}</p>
          <BigButton onClick={onNext} className="flex items-center gap-2" id="btn-continuar">Seguir <ArrowRight size={20} /></BigButton>
        </div>
      </div>
    </div>
  )
}

// ───────── final ─────────

export function EndingScreen({ s, onRestart }: { s: GameState; onRestart: () => void }) {
  const [showLog, setShowLog] = useState(false)
  const id = decideEnding(s)
  const e = ENDINGS[id]
  const r = report(s)
  const real = realization(s, MONTH_DAYS)
  const bubbles = s.plans.filter((p) => remainingOwed(p, MONTH_DAYS) > 0).map((p) => `${fmt(p.installment)} ${p.frequency === 'semanal' ? '/sem' : p.frequency === 'quincenal' ? '/quin' : '/mes'}`)
  const toneCls = { bien: 'bg-turq', meh: 'bg-oro text-plum', mal: 'bg-rosa' }[e.tone]
  const stats: [string, string, string?][] = [
    ['Ingresos del mes', fmt(r.income)],
    ['Gasto total', fmt(r.spent), 'Todo lo que salió de tu bolsa, incluidos los pagos a plazos.'],
    ['Compras a plazos y créditos', fmt(r.bnplPurchases), 'Precio de contado de todo lo que sacaste a pagos.'],
    ['Comprometido a futuro', fmt(r.futureCommitted), 'Lo que todavía debes pagar después de este mes.'],
    ['Planes de pago', String(r.plansCount)],
    ['Dinero que te quedó', fmt(r.moneyLeft)],
  ]
  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-3 py-5 sm:px-4">
      <section className="enter grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-3xl border-4 border-plum2 card-shadow">
          <div className="aspect-[16/10] sm:aspect-[16/9]"><SceneArt scene={e.scene === 'cadenas' ? 'cadenas' : e.scene} character={s.character} mood={moodFace({ ...s, day: MONTH_DAYS })} bubbles={bubbles} /></div>
        </div>
        <div className="flex flex-col gap-3 rounded-3xl bg-paper p-5 text-ink card-shadow">
          <span className={`self-start rounded-full px-3 py-1 font-display font-extrabold text-white ${toneCls}`}>Final · Día 30</span>
          <h1 className="font-display text-[clamp(34px,5vw,52px)] font-extrabold leading-[1.02]">{e.title}</h1>
          <p className="font-display text-xl font-bold text-mute">{e.tagline}</p>
          {e.narrative(s).map((p, i) => <p key={i} className="text-[17px] leading-relaxed">{p}</p>)}
        </div>
      </section>

      {real && (
        <section className="enter rounded-3xl bg-rosa p-6 text-center text-white card-shadow">
          <p className="font-display text-[clamp(24px,4vw,40px)] font-extrabold leading-[1.1]">
            "Al principio solo eran {real.first}. ¿Cómo terminé debiendo {fmt(r.futureCommitted + r.overdue)}?"
          </p>
          <p className="mx-auto mt-2 max-w-2xl text-[17px] opacity-95">
            Firmaste {real.plans} {real.plans === 1 ? 'plan' : 'planes'}. Cada pago se veía chiquito por separado; juntos, el próximo mes se llevan {fmt(r.nextMonth)} de tu sueldo antes de que lo veas.
          </p>
        </section>
      )}

      <section className="enter rounded-3xl bg-paper p-5 text-ink card-shadow">
        <h2 className="font-display text-3xl font-extrabold leading-tight">Tu reporte del mes</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
          {stats.map(([k, v, hint]) => (
            <div key={k} className="rounded-2xl bg-ink/5 p-3">
              <p className="text-[13px] font-bold text-mute">{k}</p>
              <p className="font-display text-2xl font-extrabold">{v}</p>
              {hint && <p className="text-[13px] text-mute">{hint}</p>}
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-plum p-4 text-paper">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-lg font-extrabold">Tu sueldo del próximo mes que ya está comprometido</p>
            <p className="font-display text-4xl font-extrabold text-oro">{r.debtPct}%</p>
          </div>
          <div className="relative mt-2 h-6 overflow-hidden rounded-full bg-white/15">
            <div className={`h-full rounded-full ${r.debtPct >= 25 ? 'bg-rosa' : r.debtPct >= 15 ? 'bg-oro' : 'bg-turq'}`} style={{ width: `${Math.min(100, r.debtPct)}%` }} />
            <span className="absolute inset-y-0 left-[15%] w-0.5 bg-white/60" /><span className="absolute inset-y-0 left-[25%] w-0.5 bg-white/60" />
          </div>
          <p className="mt-1 flex justify-between text-[13px] font-bold text-paper/70"><span>0%</span><span>15%: con cuidado</span><span>25%: zona de riesgo</span><span>100%</span></p>
          <p className="mt-3 text-[15px] text-paper/90">
            {r.nextMonth
              ? `De los ${fmt(8000)} que te van a depositar, ${fmt(r.nextMonth)} ya tienen dueño. `
              : 'Tu próximo sueldo llega completo: no debes nada a plazos. '}
            Como referencia, mucha gente que asesora en finanzas sugiere que el total de tus pagos de deuda no pase de una cuarta parte, más o menos, de lo que ganas; arriba de eso, cualquier imprevisto te deja sin margen.
            {r.interest > 0 && ` Además, por usar créditos con intereses te comprometiste a pagar ${fmt(r.interest)} más que el precio de contado.`}
            {r.fees > 0 && ` Y pagaste ${fmt(r.fees)} en comisiones por atraso.`}
          </p>
        </div>
        {s.plans.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">{s.plans.map((p) => <PlanRow key={p.id} p={p} day={MONTH_DAYS} />)}</ul>
        )}
      </section>

      <section className="enter grid gap-3 md:grid-cols-3">
        {e.lessons.map(([t, d], i) => (
          <div key={t} className="rounded-3xl bg-paper p-5 text-ink card-shadow">
            <span className={`grid h-10 w-10 place-items-center rounded-xl font-display text-xl font-extrabold ${['bg-oro text-plum', 'bg-turq text-white', 'bg-rosa text-white'][i]}`}><Lightbulb size={20} /></span>
            <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight">{t}</h3>
            <p className="mt-1 text-[16px]">{d}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl bg-white/6 p-5">
        <button onClick={() => setShowLog((v) => !v)} className="font-display text-xl font-extrabold text-oro underline-offset-4 hover:underline">
          {showLog ? 'Ocultar' : 'Ver'} todas tus decisiones del mes ({s.log.length})
        </button>
        {showLog && (
          <ol className="mt-3 space-y-1.5">
            {s.log.map((l, i) => (
              <li key={i} className="grid grid-cols-[4em_minmax(0,1fr)_auto] gap-2 rounded-xl bg-white/5 px-3 py-2 text-[15px]">
                <span className="font-bold text-paper/60">Día {l.day}</span>
                <span><b>{l.scenario}:</b> {l.choice}</span>
                <span className={`font-display font-extrabold tabular-nums ${l.cashDelta < 0 ? 'text-[#ff7bb0]' : 'text-[#5fe0da]'}`}>{l.cashDelta ? fmt(l.cashDelta) : '$0'}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="flex flex-col items-center gap-2 pb-8 text-center">
        <p className="font-display text-2xl font-extrabold">¿Qué hubiera pasado si {NAMES[s.character]} decidía distinto?</p>
        <BigButton onClick={onRestart} color="oro" className="flex items-center gap-2" id="btn-reiniciar"><RotateCcw size={20} /> Jugar otra vez con otra estrategia</BigButton>
      </div>
    </div>
  )
}
