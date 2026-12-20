import type { Frequency } from './types'

export const fmt = (n: number) =>
  (n < 0 ? '-' : '') + '$' + Math.round(Math.abs(n)).toLocaleString('es-MX')

export const FREQ_LABEL: Record<Frequency, string> = { semanal: 'a la semana', quincenal: 'a la quincena', mensual: 'al mes' }
export const FREQ_NOUN: Record<Frequency, string> = { semanal: 'semanales', quincenal: 'quincenales', mensual: 'mensuales' }
