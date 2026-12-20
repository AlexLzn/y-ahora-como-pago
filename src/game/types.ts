// Tipos centrales del juego. Todo el estado es JSON plano para poder guardarlo.

export type CharacterId = 'dani' | 'lupita' | 'beto'
export type Frequency = 'semanal' | 'quincenal' | 'mensual'
export type Mood = 'feliz' | 'normal' | 'preocupado' | 'estresado'

/** Un plan de pagos (BNPL, crédito de tienda o préstamo exprés). */
export interface Plan {
  id: string
  item: string // "Celular nuevo"
  provider: string // "PagaLuego"
  price: number // precio de contado del producto
  installment: number // monto de cada pago
  count: number // número total de pagos
  paid: number // pagos ya hechos
  frequency: Frequency
  interestFree: boolean
  lateFee: number // comisión por pago atrasado
  overdue: number // monto vencido sin pagar (incluye comisiones)
  missed: number // pagos que no se cubrieron
  startDay: number
  settledDay?: number // si se liquidó por adelantado
}

/** Lo que la persona jugadora firma al elegir una opción a plazos. */
export interface PlanSpec {
  item: string
  provider: string
  price: number
  installment: number
  count: number
  frequency: Frequency
  interestFree: boolean
  lateFee: number
}

export interface PaymentLine {
  planId: string
  item: string
  provider: string
  amount: number
  status: 'pagado' | 'atrasado'
  day: number
  note?: string
}

export interface PaymentEvent {
  day: number
  lines: PaymentLine[]
  usedSavings: number
}

export interface LogEntry {
  day: number
  scenario: string
  choice: string
  cashDelta: number
  tag: ChoiceTag
}

export type ChoiceTag = 'contado' | 'bnpl' | 'interes' | 'ahorro' | 'barato' | 'esperar' | 'neutral' | 'ingreso' | 'fiado'

export type Flags = Record<string, number | boolean | string>

export type Screen = 'scenario' | 'outcome' | 'payments' | 'ending'

export interface GameState {
  version: 1
  phase: 'title' | 'select' | 'intro' | 'playing' | 'ending'
  screen: Screen
  character: CharacterId
  day: number
  cash: number
  savings: number // apartado para imprevistos
  income: number
  spent: number // todo lo que salió de tu bolsa
  bnplPurchases: number // suma de precios comprados a plazos
  interestAndFees: number // lo que pagas de más (intereses + comisiones)
  informalDebt: number // fiado, renta debida, préstamos de familia
  plans: Plan[]
  flags: Flags
  mood: number // 0-100 ánimo
  log: LogEntry[]
  scenarioIdx: number
  current: string | null // id de escenario actual
  lastOutcome: Outcome | null
  pendingPayments: PaymentEvent | null
  history: string[] // ids de escenarios jugados
}

export interface Outcome {
  title: string
  text: string
  cashDelta: number
  savingsDelta: number
  hidden?: string // consecuencia oculta / a futuro
  plan?: { item: string; installment: number; count: number; frequency: Frequency; total: number; price: number; interestFree: boolean }
  tag: ChoiceTag
}

export interface Choice {
  id: string
  label: string
  bullets: string[]
  tag: ChoiceTag
  /** pesos que salen hoy */
  cost?: number
  /** dinero que entra hoy */
  gain?: number
  /** dinero que se aparta (sale de efectivo a apartado) */
  save?: number
  plan?: PlanSpec
  mood?: number
  flags?: Flags
  informalDebt?: number
  /** Texto de consecuencia inmediata */
  outcome: string | ((s: GameState) => string)
  /** Consecuencia oculta o a futuro, se muestra en la tarjeta de resultado */
  hidden?: string | ((s: GameState) => string | undefined)
  /** Efecto extra libre */
  effect?: (s: GameState) => GameState
  /** Etiqueta llamativa tipo anuncio */
  badge?: string
}

export type SceneId =
  | 'cuarto' | 'casero' | 'mercado' | 'taqueria' | 'tiendaCel' | 'tianguis' | 'online'
  | 'departamental' | 'micro' | 'chamba' | 'appCredito' | 'reparacion' | 'fiesta'
  | 'tiendita' | 'lluvia' | 'clinica' | 'cobranza' | 'calendario' | 'quincena'

export interface Scenario {
  id: string
  day: number
  week: 1 | 2 | 3 | 4
  title: string
  scene: SceneId
  time: 'manana' | 'tarde' | 'noche'
  speaker?: string
  /** Si devuelve false, el escenario se salta */
  when?: (s: GameState) => boolean
  text: (s: GameState) => string
  choices: (s: GameState) => Choice[]
}

export type EndingId = 'control' | 'porPoco' | 'atrapado' | 'noAlcanzo' | 'aLaMala'
