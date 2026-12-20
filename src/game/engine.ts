// Motor de simulación financiera: calendario de pagos, cobros automáticos,
// atrasos, métricas del tablero y cálculo de finales.
import type { Choice, EndingId, Frequency, GameState, Outcome, PaymentEvent, PaymentLine, Plan, PlanSpec } from './types'
import { SCENARIOS } from './scenarios'
import { fmt, FREQ_LABEL, FREQ_NOUN } from './format'

export const START_INCOME = 8000
export const MONTH_DAYS = 30
const SAVE_KEY = 'yacp-partida-v1'

export { fmt, FREQ_LABEL, FREQ_NOUN }

/** Días de cobro dentro de un mes de 30 días. */
const DUE_IN_MONTH: Record<Frequency, number[]> = {
  semanal: [7, 14, 21, 28],
  quincenal: [15, 30],
  mensual: [30],
}

/** Fechas absolutas (mes 1 = días 1-30, mes 2 = 31-60...) de cada pago del plan. */
export function planDates(p: Pick<Plan, 'frequency' | 'count' | 'startDay'> & { settledDay?: number }): number[] {
  const out: number[] = []
  for (let m = 0; out.length < p.count && m < 60; m++) {
    for (const d of DUE_IN_MONTH[p.frequency]) {
      const abs = m * MONTH_DAYS + d
      if (abs > p.startDay && out.length < p.count) out.push(abs)
    }
  }
  return p.settledDay !== undefined ? out.filter((d) => d <= p.settledDay!) : out
}

export const planTotal = (p: { installment: number; count: number }) => p.installment * p.count

export function newGame(character: GameState['character'] = 'dani'): GameState {
  return {
    version: 1,
    phase: 'title',
    screen: 'scenario',
    character,
    day: 1,
    cash: START_INCOME,
    savings: 0,
    income: START_INCOME,
    spent: 0,
    bnplPurchases: 0,
    interestAndFees: 0,
    informalDebt: 0,
    plans: [],
    flags: {},
    mood: 65,
    log: [],
    scenarioIdx: -1,
    current: null,
    lastOutcome: null,
    pendingPayments: null,
    history: [],
  }
}

// ---------- métricas ----------

export function remainingOwed(p: Plan, day: number) {
  return planDates(p).filter((d) => d > day).length * p.installment + p.overdue
}

export function dueBetween(s: GameState, from: number, to: number) {
  let sum = 0
  for (const p of s.plans) {
    for (const d of planDates(p)) if (d > from && d <= to) sum += p.installment
  }
  return sum
}

export function metrics(s: GameState) {
  const overdue = s.plans.reduce((a, p) => a + p.overdue, 0)
  const planDebt = s.plans.reduce((a, p) => a + remainingOwed(p, s.day), 0)
  const rentOwed = Number(s.flags.rentOwed || 0)
  const debt = planDebt + s.informalDebt + rentOwed
  const next30 = dueBetween(s, s.day, s.day + 30) + overdue
  const nextMonth = dueBetween(s, MONTH_DAYS, MONTH_DAYS * 2) + overdue
  const activePlans = s.plans.filter((p) => remainingOwed(p, s.day) > 0).length
  // próximo día de pago
  let nextPayDay = Infinity
  let nextPayAmount = 0
  for (const p of s.plans)
    for (const d of planDates(p))
      if (d > s.day && d < nextPayDay) nextPayDay = d
  if (nextPayDay !== Infinity) {
    for (const p of s.plans) for (const d of planDates(p)) if (d === nextPayDay) nextPayAmount += p.installment
  }
  return {
    overdue, planDebt, debt, next30, nextMonth, activePlans, rentOwed,
    available: s.cash + s.savings,
    daysLeft: Math.max(0, MONTH_DAYS - s.day),
    nextPayDay: nextPayDay === Infinity ? null : nextPayDay,
    nextPayAmount,
  }
}

export function moodFace(s: GameState) {
  const m = metrics(s)
  if (m.overdue > 0 || m.rentOwed > 0 || m.available < 300) return 'estresado'
  if (m.next30 / s.income > 0.25 || m.available < 900) return 'preocupado'
  if (s.mood >= 60) return 'feliz'
  return 'normal'
}

// ---------- dinero ----------

function spend(s: GameState, amount: number): { s: GameState; usedSavings: number } {
  const fromCash = Math.min(s.cash, amount)
  const fromSavings = amount - fromCash
  return {
    s: { ...s, cash: s.cash - fromCash, savings: s.savings - fromSavings, spent: s.spent + amount },
    usedSavings: fromSavings,
  }
}

export function canAfford(s: GameState, c: Choice) {
  const need = (c.cost || 0) + (c.save || 0)
  if (c.save && !c.cost) return s.cash >= c.save
  return s.cash + s.savings >= need
}

export function makePlan(spec: PlanSpec, day: number, id: string): Plan {
  return { ...spec, id, paid: 0, overdue: 0, missed: 0, startDay: day }
}

// ---------- decisiones ----------

export function applyChoice(state: GameState, choice: Choice): GameState {
  let s: GameState = { ...state, flags: { ...state.flags }, plans: state.plans.map((p) => ({ ...p })) }
  const before = { cash: s.cash, savings: s.savings }
  let usedSavings = 0
  if (choice.cost) {
    const r = spend(s, choice.cost)
    s = r.s
    usedSavings = r.usedSavings
  }
  if (choice.gain) s = { ...s, cash: s.cash + choice.gain, income: s.income + choice.gain }
  if (choice.save) s = { ...s, cash: s.cash - choice.save, savings: s.savings + choice.save }
  if (choice.informalDebt) s = { ...s, informalDebt: s.informalDebt + choice.informalDebt }
  if (choice.mood) s = { ...s, mood: Math.max(0, Math.min(100, s.mood + choice.mood)) }
  if (choice.flags) s = { ...s, flags: { ...s.flags, ...choice.flags } }
  let planInfo: Outcome['plan']
  if (choice.plan) {
    const p = makePlan(choice.plan, s.day, `${state.current}-${choice.id}-${s.plans.length}`)
    s = {
      ...s,
      plans: [...s.plans, p],
      bnplPurchases: s.bnplPurchases + p.price,
      interestAndFees: s.interestAndFees + Math.max(0, planTotal(p) - p.price),
      flags: { ...s.flags, bnplCount: Number(s.flags.bnplCount || 0) + 1 },
    }
    planInfo = { item: p.item, installment: p.installment, count: p.count, frequency: p.frequency, total: planTotal(p), price: p.price, interestFree: p.interestFree }
  }
  if (choice.effect) s = choice.effect(s)

  const sc = SCENARIOS.find((x) => x.id === state.current)
  let text = typeof choice.outcome === 'function' ? choice.outcome(s) : choice.outcome
  if (usedSavings > 0) text += ` Como no te alcanzaba con lo de la bolsa, sacaste ${fmt(usedSavings)} de tu apartado.`
  const hidden = typeof choice.hidden === 'function' ? choice.hidden(s) : choice.hidden
  const outcome: Outcome = {
    title: choice.label,
    text,
    cashDelta: s.cash - before.cash,
    savingsDelta: s.savings - before.savings,
    hidden,
    plan: planInfo,
    tag: choice.tag,
  }
  return {
    ...s,
    screen: 'outcome',
    lastOutcome: outcome,
    history: [...s.history, state.current || ''],
    log: [
      ...s.log,
      { day: s.day, scenario: sc?.title || '', choice: choice.label, cashDelta: s.cash + s.savings - before.cash - before.savings, tag: choice.tag },
    ],
  }
}

/** Cobra automáticamente todos los pagos que vencen entre `from` (exclusivo) y `to` (inclusivo). */
export function processPayments(state: GameState, from: number, to: number): { s: GameState; event: PaymentEvent | null } {
  let s: GameState = { ...state, plans: state.plans.map((p) => ({ ...p })) }
  const due: { plan: Plan; day: number }[] = []
  for (const p of s.plans) for (const d of planDates(p)) if (d > from && d <= to) due.push({ plan: p, day: d })
  if (!due.length) return { s, event: null }
  due.sort((a, b) => a.day - b.day || a.plan.installment - b.plan.installment)
  const lines: PaymentLine[] = []
  let usedSavings = 0
  for (const { plan, day } of due) {
    // primero intenta cubrir lo vencido
    if (plan.overdue > 0 && s.cash + s.savings >= plan.overdue) {
      const r = spend(s, plan.overdue)
      s = r.s
      usedSavings += r.usedSavings
      lines.push({ planId: plan.id, item: plan.item, provider: plan.provider, amount: plan.overdue, status: 'pagado', day, note: 'Pusiste al corriente lo atrasado' })
      plan.overdue = 0
    }
    if (s.cash + s.savings >= plan.installment) {
      const r = spend(s, plan.installment)
      s = r.s
      usedSavings += r.usedSavings
      plan.paid += 1
      lines.push({ planId: plan.id, item: plan.item, provider: plan.provider, amount: plan.installment, status: 'pagado', day, note: `Pago ${plan.paid + plan.missed} de ${plan.count} · día ${day}` })
    } else {
      const extra = plan.overdue > 0 && !plan.interestFree ? Math.round(plan.overdue * 0.1) : 0
      const fee = plan.lateFee + extra
      plan.missed += 1
      plan.overdue += plan.installment + fee
      s = { ...s, interestAndFees: s.interestAndFees + fee, mood: Math.max(0, s.mood - 6) }
      lines.push({
        planId: plan.id, item: plan.item, provider: plan.provider, amount: plan.installment, status: 'atrasado', day,
        note: `No alcanzó. Comisión por atraso ${fmt(plan.lateFee)}${extra ? ` + intereses moratorios ${fmt(extra)}` : ''}`,
      })
    }
  }
  return { s, event: { day: to, lines, usedSavings } }
}

/** Busca el siguiente escenario que aplique y avanza el calendario cobrando lo que venza. */
export function advance(state: GameState): GameState {
  let idx = state.scenarioIdx + 1
  while (idx < SCENARIOS.length && SCENARIOS[idx].when && !SCENARIOS[idx].when!(state)) idx++
  const target = idx < SCENARIOS.length ? SCENARIOS[idx] : null
  const toDay = target ? Math.max(state.day, target.day) : MONTH_DAYS
  const { s, event } = processPayments(state, state.day, toDay)
  const next: GameState = {
    ...s,
    day: toDay,
    scenarioIdx: idx,
    current: target ? target.id : null,
    lastOutcome: null,
    pendingPayments: event,
  }
  if (event) return { ...next, screen: 'payments' }
  if (!target) return finish(next)
  return { ...next, screen: 'scenario' }
}

/** Después de la alerta de pagos, continúa al escenario o al final. */
export function afterPayments(state: GameState): GameState {
  const s = { ...state, pendingPayments: null }
  if (!s.current) return finish(s)
  return { ...s, screen: 'scenario' }
}

function finish(s: GameState): GameState {
  return { ...s, phase: 'ending', screen: 'ending', day: MONTH_DAYS }
}

// ---------- finales ----------

export function report(s: GameState) {
  const m = metrics({ ...s, day: MONTH_DAYS })
  const totalCommitted = s.plans.reduce((a, p) => a + planTotal(p), 0)
  const futureCommitted = s.plans.reduce((a, p) => a + remainingOwed(p, MONTH_DAYS), 0)
  const paidInstallments = s.plans.reduce((a, p) => a + p.paid * p.installment, 0)
  const moneyLeft = s.cash + s.savings
  const debtPct = s.income ? Math.round((m.nextMonth / START_INCOME) * 100) : 0
  const lateCount = s.plans.reduce((a, p) => a + p.missed, 0)
  const fees = s.plans.reduce((a, p) => a + p.missed * p.lateFee, 0)
  const interest = s.plans.reduce((a, p) => a + Math.max(0, planTotal(p) - p.price), 0)
  const longest = s.plans.reduce((a, p) => Math.max(a, planDates(p).at(-1) || 0), 0)
  const monthsTail = longest > MONTH_DAYS ? Math.ceil((longest - MONTH_DAYS) / MONTH_DAYS) : 0
  return {
    ...m,
    income: s.income,
    spent: s.spent,
    bnplPurchases: s.bnplPurchases,
    totalCommitted,
    futureCommitted,
    paidInstallments,
    plansCount: s.plans.length,
    moneyLeft,
    debtPct,
    lateCount,
    fees,
    interest,
    monthsTail,
    informal: s.informalDebt + m.rentOwed,
  }
}

export function decideEnding(s: GameState): EndingId {
  const r = report(s)
  const crisis = r.overdue > 0 || r.rentOwed > 0 || !!s.flags.foodFailed || r.informal > 800
  if (crisis) return s.flags.learned ? 'aLaMala' : 'noAlcanzo'
  if (r.debtPct >= 25 || r.activePlans >= 3) return s.flags.learned && r.debtPct >= 35 ? 'aLaMala' : 'atrapado'
  if (r.moneyLeft >= 1000 && r.debtPct < 15) return 'control'
  return 'porPoco'
}

/** La frase clave del juego, armada con los datos reales de la partida. */
export function realization(s: GameState, day = s.day) {
  if (!s.plans.length) return null
  const first = s.plans[0]
  const owed = s.plans.reduce((a, p) => a + remainingOwed(p, day), 0)
  const nextMonth = dueBetween(s, MONTH_DAYS, MONTH_DAYS * 2)
  return {
    first: `${fmt(first.installment)} ${FREQ_LABEL[first.frequency]}`,
    owed,
    nextMonth,
    plans: s.plans.length,
  }
}

// ---------- guardado ----------

export function save(s: GameState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s))
  } catch { /* sin almacenamiento disponible */ }
}

export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as GameState
    return s && s.version === 1 ? s : null
  } catch {
    return null
  }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY) } catch { /* nada */ }
}
