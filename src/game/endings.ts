// Los cinco finales: el texto se arma con los números reales de la partida.
import type { EndingId, GameState } from './types'
import { fmt } from './format'
import { report } from './engine'
import { NAMES } from './scenarios'

export interface Ending {
  id: EndingId
  title: string
  tagline: string
  scene: 'amanecer' | 'pasillo' | 'cadenas' | 'refriVacio' | 'libreta'
  tone: 'bien' | 'meh' | 'mal'
  narrative: (s: GameState) => string[]
  lessons: [string, string][]
}

type R = ReturnType<typeof report>

const extras = (s: GameState, r: R) => {
  const out: string[] = []
  if (s.flags.toothPending) out.push('Y la muela sigue pendiente: lo que no se atiende a tiempo suele salir más caro.')
  if (s.flags.fiado) out.push(`En el cuaderno de Doña Chuy sigue tu nombre con $600.`)
  if (s.flags.spiral) out.push('El préstamo para tapar pagos solo movió el problema dos semanas y le sumó intereses.')
  if (s.flags.bici) out.push('La bici fue buena inversión: el próximo mes te ahorra los pasajes extra.')
  if (r.lateCount) out.push(`Tuviste ${r.lateCount} ${r.lateCount === 1 ? 'pago atrasado' : 'pagos atrasados'}, que generaron ${fmt(r.fees)} en comisiones.`)
  return out
}

export const ENDINGS: Record<EndingId, Ending> = {
  control: {
    id: 'control',
    title: 'Finanzas bajo control',
    tagline: 'Llegaste al día 30 con dinero en la bolsa y el próximo mes libre.',
    scene: 'amanecer',
    tone: 'bien',
    narrative: (s) => {
      const r = report(s)
      return [
        `Es día 30 y ${NAMES[s.character]} se toma el café en la azotea viendo amanecer. Cubriste la renta, la comida y los pasajes, y todavía te quedan ${fmt(r.moneyLeft)}.`,
        r.plansCount
          ? `Usaste ${r.plansCount === 1 ? 'un plan de pagos' : `${r.plansCount} planes de pagos`}, pero con cabeza: ${r.nextMonth ? `el próximo mes solo tienes ${fmt(r.nextMonth)} comprometidos, el ${r.debtPct}% de tu sueldo` : 'ya no te queda nada pendiente'}. Eso es usar los plazos como herramienta, no como trampa.`
          : 'No firmaste ningún plan de pagos. Cuando algo no alcanzaba, buscaste otra salida: usado, más barato o esperar.',
        ...extras(s, r),
      ]
    },
    lessons: [
      ['El colchón te salvó', 'Un apartado para imprevistos convierte una emergencia en un mal rato, no en una deuda.'],
      ['Lo esencial va primero', 'Renta, comida y transporte antes que cualquier antojo, por pequeño que sea el pago.'],
      ['Los plazos son herramienta', 'Pagar a meses algo necesario, con un pago fijo que ya sabes que puedes cubrir, puede ser buena idea. El problema es juntar muchos.'],
    ],
  },
  porPoco: {
    id: 'porPoco',
    title: 'Sobreviviste, pero por poco',
    tagline: 'Pagaste todo... y te quedaste con lo del pasaje.',
    scene: 'pasillo',
    tone: 'meh',
    narrative: (s) => {
      const r = report(s)
      return [
        `Día 30. Pagaste todo lo que tenías que pagar, pero en tu cuenta quedan ${fmt(r.moneyLeft)}. Las últimas noches fueron de sopa instantánea y cuentas en la libreta.`,
        r.nextMonth
          ? `Además, el próximo mes ya trae ${fmt(r.nextMonth)} comprometidos (${r.debtPct}% del sueldo) antes de que te caiga la nómina.`
          : 'Lo bueno: no arrastras pagos al próximo mes. Lo malo: no hay ni un peso de colchón.',
        'No hiciste nada terrible. Pero un solo imprevisto más y la historia hubiera sido otra.',
        ...extras(s, r),
      ]
    },
    lessons: [
      ['Sin margen no hay paz', 'Llegar en ceros significa que cualquier imprevisto se vuelve deuda. Aunque sea poquito, aparta.'],
      ['Los gastos chiquitos suman', 'Salidas, antojos y "nomás esto" se van comiendo el mes sin que te des cuenta.'],
      ['Planea la quincena', 'Antes de gastar, resta lo fijo: renta, comida, pasajes y pagos. Lo que sobra es lo que de verdad tienes.'],
    ],
  },
  atrapado: {
    id: 'atrapado',
    title: 'Atrapado en los pagos',
    tagline: 'Este mes la libraste. El próximo ya tiene dueño.',
    scene: 'cadenas',
    tone: 'mal',
    narrative: (s) => {
      const r = report(s)
      return [
        `Día 30. Te cae la nómina y antes de verla ya está repartida: ${fmt(r.nextMonth)} del próximo mes, el ${r.debtPct}% de tu sueldo, se van directo a ${r.activePlans} planes de pago.`,
        `Todo empezó con pagos que se veían pequeñitos. Pero sumados, te comprometiste a pagar ${fmt(r.totalCommitted)} por cosas que costaban ${fmt(r.bnplPurchases)} de contado${r.interest ? ` (${fmt(r.interest)} son intereses)` : ''}.${r.monthsTail ? ` Y vas a seguir pagando durante ${r.monthsTail} ${r.monthsTail === 1 ? 'mes' : 'meses'} más.` : ''}`,
        'No es que hayas hecho algo "malo". Es que cada compra parecía caber en el mes, y ninguna miró a las demás.',
        ...extras(s, r),
      ]
    },
    lessons: [
      ['Suma TODOS tus pagos', 'Un pago de $200 no se ve, pero cinco de $200 son $1,000 cada quincena. Antes de firmar uno nuevo, súmalo a los que ya tienes.'],
      ['Tu sueldo futuro ya está gastado', 'Cada plan es dinero de los próximos meses que ya no puedes usar para otra cosa, ni para emergencias.'],
      ['"Sin intereses" no es "gratis"', 'Aunque no pagues de más, sigue siendo una obligación. Y si te atrasas, llegan comisiones.'],
    ],
  },
  noAlcanzo: {
    id: 'noAlcanzo',
    title: 'No alcanzó',
    tagline: 'Los pagos llegaron antes que lo básico.',
    scene: 'refriVacio',
    tone: 'mal',
    narrative: (s) => {
      const r = report(s)
      const p: string[] = [
        `Día 30. Abres el refri y está casi vacío. El celular no deja de vibrar: ${r.overdue ? `tienes ${fmt(r.overdue)} vencidos con comisiones` : 'llamadas y mensajes de cobro'}.`,
      ]
      if (r.rentOwed) p.push(`Y lo más pesado: todavía le debes ${fmt(r.rentOwed)} de renta a Don Ramiro.`)
      p.push(`Tu sueldo era de ${fmt(r.income)}, pero entre lo que se gastó y lo que te comprometiste a pagar, no hubo forma de cubrir todo. El próximo mes empieza con ${fmt(r.nextMonth + r.informal)} encima.`)
      p.push('Esto le pasa a muchísima gente, y no por "no saber". Pasa cuando el dinero es justo y las ofertas están diseñadas para que dar el sí sea facilísimo.')
      return [...p, ...extras(s, r)]
    },
    lessons: [
      ['Lo básico no se negocia', 'Renta y comida van antes que cualquier pago. Si un plan te obliga a escoger, es señal de que era demasiado.'],
      ['Atrasarte cuesta', 'Según el contrato, un pago atrasado puede traer comisiones, intereses moratorios, cobranza y un mal historial en Buró de crédito.'],
      ['Se puede salir', 'Habla con quien le debes antes de que crezca: muchos ofrecen reestructurar. Y no pidas un préstamo para pagar otro.'],
    ],
  },
  aLaMala: {
    id: 'aLaMala',
    title: 'Aprendiste a la mala',
    tagline: 'El mes estuvo durísimo. Pero ya sabes dónde está la trampa.',
    scene: 'libreta',
    tone: 'meh',
    narrative: (s) => {
      const r = report(s)
      return [
        `Día 30. Fue un mes pesado: ${r.overdue ? `${fmt(r.overdue)} vencidos, ` : ''}${r.rentOwed ? `renta atrasada, ` : ''}${fmt(r.nextMonth)} comprometidos para el próximo mes. Pero esta vez hiciste algo distinto.`,
        'En el refri pegaste una hoja con todos tus pagos, sus fechas y cuánto falta de cada uno. Borraste las apps de crédito. Ya no hay compras nuevas hasta terminar lo que tienes.',
        `La cuenta es dura: firmaste por ${fmt(r.totalCommitted)} en ${r.plansCount} planes. Pero ahora puedes ver todo el panorama, y eso es lo primero para salir.`,
        ...extras(s, r),
      ]
    },
    lessons: [
      ['Ver todo junto cambia todo', 'Hacer una lista con todos tus pagos, montos y fechas es el primer paso para salir.'],
      ['Primero lo más caro', 'Liquida antes lo que cobra intereses o comisiones; lo que es "sin intereses" puede esperar a su fecha.'],
      ['Un plan a la vez', 'Antes de firmar uno nuevo, pregúntate: ¿esto cabe en mi sueldo junto con todo lo que ya debo?'],
    ],
  },
}
