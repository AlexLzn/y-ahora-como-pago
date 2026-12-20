// Los escenarios del mes. Cada uno es dato puro + funciones que leen el estado,
// así que agregar uno nuevo es agregar un objeto a la lista.
import type { Choice, GameState, PlanSpec, Scenario } from './types'
import { fmt, FREQ_LABEL } from './format'
import { metrics, planDates, remainingOwed } from './engine'

export const NAMES: Record<GameState['character'], string> = { dani: 'Dani', lupita: 'Lupita', beto: 'Beto' }
const name = (s: GameState) => NAMES[s.character]

// Proveedores ficticios: dos tipos de producto muy distintos.
const PAGALUEGO = { provider: 'PagaLuego', interestFree: true, lateFee: 150 } // pagos sin intereses si pagas a tiempo
const ABONITO = { provider: 'Abonito', interestFree: false, lateFee: 120 } // crédito de tienda con intereses
const MODATOTAL = { provider: 'Crédito Moda Total', interestFree: false, lateFee: 120 }
const LANAYA = { provider: 'LanaYa', interestFree: false, lateFee: 250 } // préstamo exprés por app

const plan = (base: typeof PAGALUEGO, rest: Omit<PlanSpec, 'provider' | 'interestFree' | 'lateFee'>): PlanSpec => ({ ...base, ...rest })

const totalOverdue = (s: GameState) => s.plans.reduce((a, p) => a + p.overdue, 0)
const rentOwed = (s: GameState) => Number(s.flags.rentOwed || 0)

const LIST: Scenario[] = [
  // ───────────── SEMANA 1 ─────────────
  {
    id: 'nomina', day: 1, week: 1, scene: 'cuarto', time: 'manana',
    title: 'Te cayó la nómina',
    text: (s) =>
      `Bzzz. Bzzz. El celular vibra en el buró: "Depósito recibido: $8,000.00". ${name(s)} se estira y sonríe. Es primero de mes y la cuenta por fin se ve llena. La renta, la comida, los pasajes... y lo que se atraviese. Antes de que empiece la vorágine, ¿apartas algo para imprevistos?`,
    choices: (): Choice[] => [
      {
        id: 'mil', label: 'Apartar $1,000 para imprevistos', tag: 'ahorro', save: 1000,
        bullets: ['Lo guardas en un "apartado" aparte', 'Te quedan $7,000 para el mes', 'Si pasa algo, tienes colchón'],
        outcome: 'Mueves $1,000 a un apartado que dice "NO TOCAR". Duele verlo fuera de la cuenta, pero se siente bien tener un colchón.',
        hidden: 'Un fondo de emergencia no es para gastarse: es para que un imprevisto no se convierta en deuda.',
      },
      {
        id: 'quinientos', label: 'Apartar $500, por si acaso', tag: 'ahorro', save: 500,
        bullets: ['Un colchón chiquito', 'Te quedan $7,500 libres'],
        outcome: 'Apartas $500. No es mucho, pero es algo. Algo es mucho mejor que nada.',
      },
      {
        id: 'nada', label: 'No apartar nada, ya veré', tag: 'neutral',
        bullets: ['Todo el dinero disponible', 'Sin colchón para emergencias'],
        outcome: 'Dejas los $8,000 juntos. Se ve un montón. ¿Qué podría salir mal?',
        hidden: 'Sin ahorro, cualquier imprevisto se paga con lo de la comida... o con deuda.',
      },
    ],
  },
  {
    id: 'renta', day: 1, week: 1, scene: 'casero', time: 'tarde', speaker: 'Don Ramiro',
    title: 'Don Ramiro toca la puerta',
    text: () =>
      `Toc, toc. "Buenas tardes, ¿cómo le va? Vengo por lo de la renta, son $2,200 con todo y agua", dice Don Ramiro, el casero, con su libretita en la mano. Es buena gente, pero no le gusta esperar.`,
    choices: (): Choice[] => [
      {
        id: 'completa', label: 'Pagar la renta completa', tag: 'contado', cost: 2200,
        bullets: ['Cuesta $2,200 hoy', 'Techo asegurado todo el mes', 'Cero pendientes con Don Ramiro'],
        outcome: 'Don Ramiro anota en su libreta y te da tu recibo. Lo más importante del mes, ya quedó.',
        mood: 3,
      },
      {
        id: 'mitad', label: 'Pagar la mitad y el resto en quincena', tag: 'neutral', cost: 1100,
        bullets: ['Pagas $1,100 hoy', 'Debes $1,100 para el día 15', 'Más dinero disponible ahorita'],
        outcome: '"Órale, pero el 15 sin falta, ¿eh?". Te quedas con más dinero en la bolsa... por ahora.',
        hidden: 'Tienes $1,100 de renta comprometidos para el día 15. Ese dinero ya no es tuyo, aunque lo veas en la cuenta.',
        effect: (s) => ({ ...s, flags: { ...s.flags, rentOwed: 1100, rentHalf: true } }),
      },
      {
        id: 'chance', label: 'Pedirle chance hasta el día 10', tag: 'esperar',
        bullets: ['$0 hoy', 'El 10 pagas $2,200 + $200 de recargo', 'A Don Ramiro no le encanta'],
        outcome: 'Don Ramiro suspira. "Está bien, pero el 10 me da los $2,200 más $200 por el retraso". Cierras la puerta con todo el sueldo intacto.',
        hidden: 'Pedir tiempo no es gratis: el recargo de $200 es el "interés" de tu casero.',
        mood: -4,
        effect: (s) => ({ ...s, flags: { ...s.flags, rentOwed: 2400, rentLater: true } }),
      },
    ],
  },
  {
    id: 'despensa', day: 2, week: 1, scene: 'mercado', time: 'manana',
    title: 'La despensa de la quincena',
    text: () =>
      `Sábado de mercado. Huele a cilantro y a fruta recién cortada. Necesitas comida para las próximas dos semanas. En el súper de enfrente hay un letrero gigante: "Paga tu despensa en 4 quincenas, sin intereses con PagaLuego".`,
    choices: (): Choice[] => [
      {
        id: 'mercado', label: 'Despensa planeada en el mercado', tag: 'contado', cost: 900,
        bullets: ['$900 hoy', 'Comida para dos semanas', 'Lista hecha y respetada'],
        outcome: 'Frijol, arroz, huevo, verdura, tortillas y un pollito. Comparaste precios y te alcanzó para todo lo de la lista.',
      },
      {
        id: 'super', label: 'Súper con todo y antojitos', tag: 'contado', cost: 1400, mood: 5,
        bullets: ['$1,400 hoy', 'Papitas, refrescos, galletas...', 'Más rico, más caro'],
        outcome: 'Te llevas de todo, hasta las galletas que te gustan. El carrito se ve bonito; la cuenta, no tanto.',
      },
      {
        id: 'minimo', label: 'Lo mínimo indispensable', tag: 'barato', cost: 500, mood: -5,
        bullets: ['$500 hoy', 'Va a estar justo', 'Puede que te quedes sin comida antes'],
        outcome: 'Compras lo básico. Vas a tener que estirarlo bastante.',
        hidden: 'Comprar de menos también cuesta: se acaba antes y terminas comprando más caro en la tiendita.',
        flags: { lowFood: true },
      },
      {
        id: 'bnpl', label: 'Súper con PagaLuego, 4 quincenas', tag: 'bnpl', badge: '¡Paga $0 hoy!',
        bullets: ['$0 hoy', '4 pagos quincenales de $350', 'Total: $1,400, sin intereses'],
        plan: plan(PAGALUEGO, { item: 'Despensa del súper', price: 1400, installment: 350, count: 4, frequency: 'quincenal' }),
        outcome: 'Llenas el carrito y no pagas nada en caja. Se siente casi mágico.',
        hidden: 'Vas a seguir pagando esta comida hasta dos meses después de habértela comido. Primer pago: día 15.',
      },
    ],
  },
  {
    id: 'cuates', day: 4, week: 1, scene: 'taqueria', time: 'noche', speaker: 'El Chino',
    title: 'Los cuates te invitan',
    text: (s) =>
      `Mensaje del grupo "Los de siempre": "¡${name(s)}! Hoy es viernes y el cuerpo lo sabe. Vamos a los tacos y luego al antro, ¿o qué?". Llevas toda la semana chambeando y la neta, sí se te antoja.`,
    choices: (): Choice[] => [
      {
        id: 'todo', label: 'Tacos, antro y Uber de regreso', tag: 'contado', cost: 750, mood: 12,
        bullets: ['$750 hoy', 'La noche completa', 'Ánimo hasta arriba'],
        outcome: 'Bailas hasta que cierran. Fue una gran noche y la cartera lo resintió.',
      },
      {
        id: 'tacos', label: 'Solo tacos y unas chelas', tag: 'contado', cost: 280, mood: 8,
        bullets: ['$280 hoy', 'Te vas antes del antro', 'Convives sin desbalancearte'],
        outcome: 'Tacos al pastor, risas y te regresas en micro. Saliste, conviviste y no te arrepientes de nada.',
      },
      {
        id: 'casa', label: 'Invitarlos mejor a tu casa', tag: 'barato', cost: 150, mood: 6,
        bullets: ['$150 en botana', 'Música, cartas y plática', 'Barato y divertido'],
        outcome: 'Llegan con chelas, tú pones botana. Terminan jugando lotería hasta tarde.',
      },
      {
        id: 'no', label: 'Decir que no esta vez', tag: 'esperar', mood: -8,
        bullets: ['$0', 'Te quedas en casa', 'Te pierdes la convivencia'],
        outcome: 'Ves las historias de todos en el antro desde tu cama. Ahorraste, pero te sientes un poco fuera.',
        hidden: 'Ahorrar no significa no vivir: también cuenta cómo te sientes. El chiste es encontrar el equilibrio.',
      },
    ],
  },
  {
    id: 'celular', day: 5, week: 1, scene: 'tiendaCel', time: 'tarde',
    title: 'Tu celular ya no funciona bien',
    text: () =>
      `Tu celular tiene la pantalla estrellada y se apaga solo cada rato. Ayer no te llegó un mensaje del trabajo. En la tienda hay uno nuevo que cuesta $4,800 y un anuncio enorme: "Llévatelo hoy. 12 pagos pequeños, sin intereses. ¡Aprobación inmediata!".`,
    choices: (): Choice[] => [
      {
        id: 'contado', label: 'Comprar el celular de contado', tag: 'contado', cost: 4800,
        bullets: ['$4,800 hoy', 'Sin deuda', 'Mucho menos dinero para el resto del mes'],
        outcome: 'Sales con tu celular nuevo y sin deber nada. Eso sí, la cuenta se ve flaquita para lo que falta del mes.',
        flags: { phone: 'nuevo' }, mood: 6,
      },
      {
        id: 'bnpl', label: 'Comprarlo con PagaLuego, 12 meses', tag: 'bnpl', badge: 'Solo $400 al mes',
        bullets: ['$0 hoy', '12 pagos mensuales de $400', 'Total: $4,800, sin intereses'],
        plan: plan(PAGALUEGO, { item: 'Celular nuevo', price: 4800, installment: 400, count: 12, frequency: 'mensual' }),
        outcome: 'Te aprueban en dos minutos. Sales con tu cel nuevo y la cuenta intacta. ¿Qué tanto son $400 al mes?',
        hidden: 'Primer pago: día 30. Y el último... dentro de un año. Tu sueldo de los próximos 12 meses ya tiene $400 apartados.',
        flags: { phone: 'nuevoBnpl' }, mood: 6,
      },
      {
        id: 'usado', label: 'Buscar un celular usado', tag: 'barato', cost: 1800,
        bullets: ['$1,800 hoy', 'Funciona bien, no es el más bonito', 'Sin deuda'],
        outcome: 'En el grupo de compra-venta de la colonia encuentras uno de dos años, bien cuidado. Funciona perfecto.',
        flags: { phone: 'usado' }, mood: 2,
      },
      {
        id: 'esperar', label: 'Esperar y ahorrar', tag: 'esperar',
        bullets: ['$0 hoy', 'Te quedas con tu dinero', 'Sigues con el cel que se apaga'],
        outcome: 'Le pones una mica nueva con cinta y sigues. Se apaga, pero aguanta... por ahora.',
        hidden: 'Esperar está bien cuando algo todavía sirve. Pero si es esencial para tu trabajo, el problema puede regresar.',
        flags: { phone: 'viejo' }, mood: -3,
      },
    ],
  },

  // ───────────── SEMANA 2 ─────────────
  {
    id: 'tenis', day: 8, week: 2, scene: 'tianguis', time: 'manana',
    title: 'A tus tenis ya se les ve el calcetín',
    text: () =>
      `Caminando al trabajo sientes una piedrita... y es que la suela ya tiene un hoyo. En el tianguis hay unos tenis sencillos; en la plaza, los de marca están "en oferta" a $1,800 y la vendedora te dice: "Llévatelos hoy por $0, joven, y los pagas en quincenas".`,
    choices: (): Choice[] => [
      {
        id: 'bnpl', label: 'Tenis de marca con PagaLuego', tag: 'bnpl', badge: '¡Llévatelos por $0!',
        bullets: ['$0 hoy', '6 pagos quincenales de $300', 'Total: $1,800, sin intereses'],
        plan: plan(PAGALUEGO, { item: 'Tenis de marca', price: 1800, installment: 300, count: 6, frequency: 'quincenal' }),
        outcome: 'Estrenas tenis y no sacaste ni un peso. Se ven increíbles.',
        hidden: 'Son 6 quincenas: los vas a seguir pagando hasta dentro de tres meses.',
        flags: { shoes: 'bnpl' }, mood: 6,
      },
      {
        id: 'marca', label: 'Tenis de marca de contado', tag: 'contado', cost: 1800,
        bullets: ['$1,800 hoy', 'Sin deuda', 'Un golpe fuerte al bolsillo'],
        outcome: 'Pagas completo. Están padrísimos y son tuyos desde ya.',
        flags: { shoes: 'marca' }, mood: 6,
      },
      {
        id: 'tianguis', label: 'Tenis sencillos del tianguis', tag: 'barato', cost: 450,
        bullets: ['$450 hoy', 'Cumplen su función', 'Sin deuda'],
        outcome: 'Unos tenis negros sin logo, cómodos. Problema resuelto por una cuarta parte del precio.',
        flags: { shoes: 'tianguis' },
      },
      {
        id: 'pegar', label: 'Pegarlos y aguantar', tag: 'esperar', cost: 45,
        bullets: ['$45 de pegamento', 'Aguantan... quién sabe cuánto', 'Pies mojados si llueve'],
        outcome: 'Pegamento, una noche de prensa con libros, y listo. Más o menos.',
        hidden: 'Estamos en temporada de lluvias...',
        flags: { shoesGlued: true }, mood: -2,
      },
    ],
  },
  {
    id: 'rentaTarde', day: 10, week: 2, scene: 'casero', time: 'tarde', speaker: 'Don Ramiro',
    when: (s) => !!s.flags.rentLater && rentOwed(s) > 0,
    title: 'Ya es día 10',
    text: (s) =>
      `Don Ramiro regresa, ahora sin sonrisa. "Quedamos en el 10. Son $2,200 más los $200 del retraso: ${fmt(rentOwed(s))}". Revisas tu cuenta: tienes ${fmt(s.cash)} disponibles.`,
    choices: (s): Choice[] => [
      {
        id: 'pagar', label: `Pagar todo: ${fmt(rentOwed(s))}`, tag: 'contado', cost: rentOwed(s),
        bullets: [`${fmt(rentOwed(s))} hoy`, 'Incluye $200 de recargo', 'Quedas al corriente'],
        outcome: 'Pagas completo. Los $200 de recargo te los pudiste ahorrar, pero ya quedó.',
        effect: (st) => ({ ...st, flags: { ...st.flags, rentOwed: 0 } }), mood: 4,
      },
      {
        id: 'mitad', label: 'Dar la mitad, el resto el 15', tag: 'neutral', cost: Math.ceil(rentOwed(s) / 2),
        bullets: [`${fmt(Math.ceil(rentOwed(s) / 2))} hoy`, `Debes ${fmt(Math.floor(rentOwed(s) / 2))} para el 15`],
        outcome: 'Don Ramiro acepta a regañadientes. La renta te va a perseguir hasta la quincena.',
        effect: (st) => ({ ...st, flags: { ...st.flags, rentOwed: Math.floor(rentOwed(s) / 2), rentHalf: true } }),
      },
      {
        id: 'nada', label: 'Decirle que todavía no tienes', tag: 'esperar', mood: -12,
        bullets: ['$0 hoy', 'Sigues debiendo la renta', 'Don Ramiro se va muy molesto'],
        outcome: '"Mire, no quiero problemas, pero si para fin de mes no me paga, voy a tener que buscar a alguien más".',
        hidden: 'Deber la renta pone en riesgo lo más básico: dónde vives.',
        effect: (st) => ({ ...st, flags: { ...st.flags, rentHalf: true } }),
      },
    ],
  },
  {
    id: 'audifonos', day: 9, week: 2, scene: 'online', time: 'noche',
    title: '"Solo $180 a la semana"',
    text: () =>
      `11 de la noche, scrolleando en la cama. Te sale un anuncio: audífonos inalámbricos con cancelación de ruido, $1,440. "Llévatelos por solo $180 a la semana con PagaLuego. Sin intereses. Envío gratis". Llevan tres días persiguiéndote en todas las apps.`,
    choices: (): Choice[] => [
      {
        id: 'bnpl', label: 'Comprar en pagos semanales', tag: 'bnpl', badge: 'Sin intereses',
        bullets: ['$0 hoy', '8 pagos semanales de $180', 'Total: $1,440'],
        plan: plan(PAGALUEGO, { item: 'Audífonos inalámbricos', price: 1440, installment: 180, count: 8, frequency: 'semanal' }),
        outcome: 'Un clic. "¡Felicidades! Tu pedido llega el jueves". Fue demasiado fácil.',
        hidden: 'Los pagos semanales llegan rapidísimo: el primero es el día 14 y luego cada siete días, durante dos meses.',
        mood: 5,
      },
      {
        id: 'contado', label: 'Comprarlos de contado', tag: 'contado', cost: 1440,
        bullets: ['$1,440 hoy', 'Sin pagos pendientes'],
        outcome: 'Los pagas completos. Llegan el jueves y suenan increíble.', mood: 5,
      },
      {
        id: 'carrito', label: 'Dejarlos en el carrito 48 horas', tag: 'esperar',
        bullets: ['$0 hoy', 'Si en dos días todavía los quieres, lo piensas', 'La regla de las 48 horas'],
        outcome: 'Cierras la app y te duermes. A ver si mañana todavía se te antojan tanto.',
        hidden: 'Muchas compras por impulso se desvanecen cuando les das tiempo.',
        flags: { wishlist: true },
      },
      {
        id: 'no', label: 'Mis audífonos todavía sirven', tag: 'esperar',
        bullets: ['$0', 'Siguen funcionando, aunque con cable'],
        outcome: 'Tus audífonos de cable tienen sus años, pero suenan bien. Cierras el anuncio.',
      },
    ],
  },
  {
    id: 'ropa', day: 11, week: 2, scene: 'departamental', time: 'tarde',
    title: 'La chamarra perfecta',
    text: () =>
      `En la tienda departamental de la plaza ves una chamarra y un pantalón que te quedan perfectos: $1,500. La cajera sonríe: "¿Ya tiene nuestra tarjeta? Se la abrimos en cinco minutos y se lo lleva por solo $99 a la semana".`,
    choices: (): Choice[] => [
      {
        id: 'credito', label: 'Abrir el crédito de la tienda', tag: 'interes', badge: 'Solo $99 a la semana',
        bullets: ['$0 hoy', '26 pagos semanales de $99', 'Total: $2,574 (¡con intereses!)'],
        plan: plan(MODATOTAL, { item: 'Chamarra y pantalón', price: 1500, installment: 99, count: 26, frequency: 'semanal' }),
        outcome: 'Te dan la tarjeta y te llevas la ropa puesta. En el ticket, en letra chiquita: "CAT 98% sin IVA".',
        hidden: 'Vas a pagar $1,074 más que de contado. El CAT (Costo Anual Total) dice cuánto te cuesta de verdad un crédito en un año. Aquí casi lo duplica. Son 26 semanas: medio año.',
        mood: 5,
      },
      {
        id: 'contado', label: 'Pagar de contado', tag: 'contado', cost: 1500,
        bullets: ['$1,500 hoy', 'Precio real, sin intereses'],
        outcome: 'Pagas en efectivo. Te queda increíble.', mood: 5,
      },
      {
        id: 'bazar', label: 'Buscar algo parecido en el bazar', tag: 'barato', cost: 350,
        bullets: ['$350', 'Ropa de segunda en buen estado', 'Toma más tiempo encontrarla'],
        outcome: 'Después de una hora en el bazar del domingo, encuentras una chamarra casi igual. Ni quien note la diferencia.',
        mood: 3,
      },
      {
        id: 'no', label: 'Hoy no', tag: 'esperar', mood: -2,
        bullets: ['$0', 'Tu ropa de siempre sigue funcionando'],
        outcome: 'Te la pruebas, te ves al espejo, te la quitas. Hoy no.',
      },
    ],
  },
  {
    id: 'transporte', day: 12, week: 2, scene: 'micro', time: 'manana',
    title: 'Te cambiaron de turno',
    text: () =>
      `Tu jefa te avisa que las próximas dos semanas entras más temprano y sales más tarde. A esa hora ya no pasa el micro directo: necesitas combi, metro y otra combi. Sacas cuentas: son $480 extra de pasajes.`,
    choices: (): Choice[] => [
      {
        id: 'pagar', label: 'Pagar los pasajes extra', tag: 'contado', cost: 480,
        bullets: ['$480 en dos semanas', 'Llegas a tiempo, sin broncas'],
        outcome: 'Recargas tu tarjeta y le sigues. No hay de otra: el trabajo es primero.',
      },
      {
        id: 'bici', label: 'Comprar una bici usada', tag: 'barato', cost: 550,
        bullets: ['$550 hoy', 'Ya no pagas esos pasajes', 'Sirve también el próximo mes'],
        outcome: 'Un vecino te vende su bici con todo y candado. Llegas sudando, pero llegas.',
        hidden: 'Cuesta un poco más este mes, pero te ahorra cerca de $1,000 al mes en adelante. Eso es invertir en algo que te ahorra dinero.',
        flags: { bici: true }, mood: 3,
      },
      {
        id: 'lanaya', label: 'Pedir $500 a LanaYa', tag: 'interes', badge: '¡Dinero en 5 minutos!',
        bullets: ['Recibes $500 y pagas los pasajes', '2 pagos quincenales de $340', 'Pagas $680 por $500 prestados'],
        plan: plan(LANAYA, { item: 'Préstamo para pasajes', price: 500, installment: 340, count: 2, frequency: 'quincenal' }),
        effect: (s) => ({ ...s, cash: s.cash + 20, spent: s.spent + 480 }),
        outcome: 'La app te deposita en cinco minutos. Pagas los pasajes y hasta te sobran $20.',
        hidden: 'Pedir $500 te cuesta $180 en solo un mes: 36%. Los préstamos exprés son de los créditos más caros que hay.',
      },
      {
        id: 'caminar', label: 'Caminar un tramo y pedir raite', tag: 'barato', cost: 150, mood: -7,
        bullets: ['$150', 'Te levantas 40 minutos antes', 'Llegas con prisas y sin energía'],
        outcome: 'Un compañero te da raite algunos días y el resto caminas. Ahorras, pero llegas sin pila.',
      },
    ],
  },
  {
    id: 'chamba', day: 13, week: 2, scene: 'chamba', time: 'tarde', speaker: 'Doña Chela',
    title: 'Una chambita extra',
    text: (s) =>
      `Doña Chela, la de las quesadillas de la esquina, te para en la calle: "Oye, ${name(s)}, este fin de semana tengo un evento grande y necesito manos. Te pago $600 por sábado y domingo".`,
    choices: (): Choice[] => [
      {
        id: 'dos', label: 'Aceptar los dos días', tag: 'ingreso', gain: 600, mood: -5,
        bullets: ['+$600 de ingreso', 'Te quedas sin descanso el fin', 'Más margen para el mes'],
        outcome: 'Terminas oliendo a comal, con las piernas molidas y $600 en la bolsa.',
        hidden: 'Un ingreso extra ayuda, pero no arregla un problema de gastos: si ya debes mucho, se va directo a los pagos.',
      },
      {
        id: 'uno', label: 'Ir solo el sábado', tag: 'ingreso', gain: 300,
        bullets: ['+$300', 'Descansas el domingo'],
        outcome: 'Ayudas el sábado y el domingo descansas. Doña Chela te regala unas quesadillas extra.',
      },
      {
        id: 'no', label: 'Descansar, lo necesitas', tag: 'neutral', mood: 7,
        bullets: ['$0', 'Recargas pilas'],
        outcome: 'Duermes hasta tarde el domingo. Lo necesitabas.',
      },
    ],
  },

  // ───────────── SEMANA 3 ─────────────
  {
    id: 'rentaQuincena', day: 15, week: 3, scene: 'casero', time: 'tarde', speaker: 'Don Ramiro',
    when: (s) => rentOwed(s) > 0,
    title: 'Lo que falta de la renta',
    text: (s) =>
      `Es 15. Don Ramiro está en el pasillo: "¿Cómo ve lo que quedó pendiente? Son ${fmt(rentOwed(s))}". Tienes ${fmt(s.cash)} en la cuenta${s.savings ? ` y ${fmt(s.savings)} en tu apartado` : ''}.`,
    choices: (s): Choice[] => [
      {
        id: 'pagar', label: `Pagar los ${fmt(rentOwed(s))}`, tag: 'contado', cost: rentOwed(s),
        bullets: [`${fmt(rentOwed(s))} hoy`, 'Renta al corriente'],
        outcome: 'Pagas lo que faltaba. Don Ramiro por fin sonríe otra vez.',
        effect: (st) => ({ ...st, flags: { ...st.flags, rentOwed: 0 } }), mood: 5,
      },
      {
        id: 'parte', label: 'Dar $500 y el resto después', tag: 'neutral', cost: Math.min(500, rentOwed(s)),
        bullets: ['$500 hoy', `Sigues debiendo ${fmt(Math.max(0, rentOwed(s) - 500))}`],
        outcome: 'Le das $500. "Ándele pues, pero ya no me haga esto".',
        effect: (st) => ({ ...st, flags: { ...st.flags, rentOwed: Math.max(0, rentOwed(s) - 500) } }), mood: -4,
      },
      {
        id: 'nada', label: 'Pedirle hasta la próxima nómina', tag: 'esperar', mood: -10,
        bullets: ['$0 hoy', 'La deuda de renta sigue'],
        outcome: 'Don Ramiro se queda callado un buen rato. "Pues ya veremos". No suena bien.',
        hidden: 'Retrasar la renta para seguir con otros gastos es señal de que el dinero del mes ya no alcanza.',
      },
    ],
  },
  {
    id: 'linea', day: 16, week: 3, scene: 'appCredito', time: 'noche',
    title: '¡Felicidades! Subió tu línea de crédito',
    text: (s) => {
      const hasPlans = s.plans.length > 0
      return `Notificación: "¡${name(s)}, eres cliente preferente! Tu línea en Abonito subió a $9,000". ${hasPlans ? 'Como ya tienes compras a plazos, la app dice que eres "buen cliente". ' : ''}Te enseñan una pantalla de 50 pulgadas de $7,990: "¡Llévatela por solo $199 a la semana!". La tuya es de 32 y funciona... pero 50 pulgadas.`
    },
    choices: (): Choice[] => [
      {
        id: 'tv', label: 'Llevarte la pantalla de 50"', tag: 'interes', badge: 'Solo $199 a la semana',
        bullets: ['$0 hoy', '52 pagos semanales de $199', 'Total: $10,348 (¡con intereses!)'],
        plan: plan(ABONITO, { item: 'Pantalla de 50"', price: 7990, installment: 199, count: 52, frequency: 'semanal' }),
        outcome: 'El domingo te la entregan en tu casa. Se ve espectacular.',
        hidden: 'Un año entero de pagos semanales. Pagas $2,358 más que su precio, y eso si nunca te atrasas.',
        mood: 8,
      },
      {
        id: 'bocina', label: 'Mejor una bocina, "nomás $129"', tag: 'interes',
        bullets: ['$0 hoy', '20 pagos semanales de $129', 'Total: $2,580 por una bocina de $1,600'],
        plan: plan(ABONITO, { item: 'Bocina Bluetooth', price: 1600, installment: 129, count: 20, frequency: 'semanal' }),
        outcome: 'Te convences de que es "la opción responsable". Suena fuertísimo.',
        hidden: 'Casi 5 meses de pagos y $980 de intereses. "Más barato" no es lo mismo que "barato".',
        mood: 4,
      },
      {
        id: 'ignorar', label: 'Ignorar la notificación', tag: 'esperar',
        bullets: ['$0', 'Tu tele de 32" sigue jalando'],
        outcome: 'Deslizas la notificación. La tele de 32 te sigue pasando el fut igualito.',
        hidden: 'Que te suban la línea no significa que te alcance. Significa que te pueden prestar más.',
      },
      {
        id: 'borrar', label: 'Desactivar las notificaciones', tag: 'esperar', mood: 2,
        bullets: ['$0', 'Menos tentaciones', 'Más paz mental'],
        outcome: 'Quitas las notificaciones de promociones de todas las apps. Silencio. Qué paz.',
        flags: { noApps: true },
      },
    ],
  },
  {
    id: 'reparacion', day: 17, week: 3, scene: 'reparacion', time: 'tarde',
    title: 'El celular otra vez',
    text: (s) => {
      const ph = s.flags.phone
      if (ph === 'viejo') return 'Tu celular viejo por fin murió: pantalla negra y no prende. Sin celular no te llegan los turnos del trabajo. En el local de reparaciones del mercado te dicen que lo pueden revivir.'
      if (ph === 'usado') return 'Al celular usado se le está inflando la batería: la tapa ya se levanta. El técnico del local te dice que es peligroso dejarlo así.'
      const extra = ph === 'nuevoBnpl'
        ? ` Lo peor: todavía debes ${fmt(s.plans.filter((p) => p.item === 'Celular nuevo').reduce((a, p) => a + remainingOwed(p, s.day), 0))} de ese celular. Vas a pagar 12 meses por un celular estrellado.`
        : ''
      return `Se te cayó el celular nuevo en el micro. La pantalla quedó estrellada de una esquina, aunque todavía funciona.${extra}`
    },
    choices: (s) => {
      const ph = s.flags.phone
      if (ph === 'viejo')
        return [
          { id: 'reparar', label: 'Repararlo: pantalla y batería', tag: 'contado', cost: 900, bullets: ['$900', 'Te dura otro rato', 'Sin deuda'], outcome: 'Te lo entregan como nuevo... bueno, casi. Funciona.', flags: { phone: 'reparado' } },
          { id: 'usado', label: 'Comprar uno usado', tag: 'barato', cost: 1800, bullets: ['$1,800', 'Uno de dos años, bien cuidado'], outcome: 'Encuentras uno usado en buen estado. Problema resuelto.', flags: { phone: 'usado' } },
          {
            id: 'bnpl', label: 'Ahora sí, el nuevo con PagaLuego', tag: 'bnpl', badge: 'Solo $400 al mes',
            bullets: ['$0 hoy', '12 pagos mensuales de $400', 'Total: $4,800'],
            plan: plan(PAGALUEGO, { item: 'Celular nuevo', price: 4800, installment: 400, count: 12, frequency: 'mensual' }),
            outcome: 'Te lo aprueban al instante. Celular nuevo y un año de pagos.', flags: { phone: 'nuevoBnpl' },
            hidden: 'Esta vez es algo esencial y el pago es fijo: puede ser una buena decisión si lo demás está en orden. La clave es no juntarlo con otros planes.',
          },
          { id: 'prestado', label: 'Usar el viejito de tu prima', tag: 'esperar', mood: -6, bullets: ['$0', 'Lento y con la pila cansada', 'Pero funciona'], outcome: 'Tu prima te presta su cel viejo. Va lento, pero te llegan los mensajes.' },
        ]
      if (ph === 'usado')
        return [
          { id: 'bateria', label: 'Cambiarle la batería', tag: 'contado', cost: 350, bullets: ['$350', 'Seguro y funcionando'], outcome: 'Batería nueva y tapa en su lugar. Otros dos años, mínimo.' },
          { id: 'ignorar', label: 'Dejarlo así', tag: 'esperar', mood: -5, bullets: ['$0', 'Riesgoso', 'Se puede dañar del todo'], outcome: 'Le pones una liga para que no se abra. No es lo ideal.', flags: { phoneRisk: true } },
        ]
      const bnpl: Choice = {
        id: 'bnpl', label: 'Cambiar la pantalla a meses', tag: 'bnpl',
        bullets: ['$0 hoy', '4 pagos quincenales de $300', 'Total: $1,200'],
        plan: plan(PAGALUEGO, { item: 'Pantalla del celular', price: 1200, installment: 300, count: 4, frequency: 'quincenal' }),
        outcome: 'Te cambian la pantalla y lo pagas en quincenas. Un plan más a la lista.',
      }
      return [
        { id: 'pantalla', label: 'Cambiar la pantalla', tag: 'contado', cost: 1200, bullets: ['$1,200', 'Como nuevo'], outcome: 'Pantalla nueva. Ahora sí, con funda y mica.' },
        { id: 'mica', label: 'Ponerle mica y funda', tag: 'barato', cost: 250, bullets: ['$250', 'Que no avance la estrellada', 'Funciona igual'], outcome: 'Mica de cristal, funda gruesa. La esquina estrellada ni se nota.' },
        bnpl,
        { id: 'nada', label: 'Dejarlo así', tag: 'esperar', mood: -3, bullets: ['$0', 'Funciona, aunque se ve feo'], outcome: 'Ni modo. Una estrellita más para la colección.' },
      ]
    },
  },
  {
    id: 'cumple', day: 18, week: 3, scene: 'fiesta', time: 'noche', speaker: 'Vane',
    title: 'El cumpleaños de Vane',
    text: (s) =>
      `Vane, tu mejor amiga desde la secundaria, cumple 25 y lo va a festejar en un restaurante-bar de la plaza. "¡No me puedes fallar, ${name(s)}!". Entre cena, bebidas, regalo y Uber, la cuenta se puede ir arriba de $1,200.`,
    choices: (): Choice[] => [
      {
        id: 'todo', label: 'Ir con todo y buen regalo', tag: 'contado', cost: 1200, mood: 12,
        bullets: ['$1,200', 'Regalo bonito, cena completa', 'Noche memorable'],
        outcome: 'Vane abre tu regalo y te abraza. Fue la mejor noche del mes.',
      },
      {
        id: 'sencillo', label: 'Ir, cenar ligero y regalo sencillo', tag: 'barato', cost: 450, mood: 9,
        bullets: ['$450', 'Cooperas para el pastel', 'Una carta escrita a mano'],
        outcome: 'Tu carta hace llorar a Vane. Lo que importaba era estar.',
      },
      {
        id: 'perfume', label: 'Cena y perfume con PagaLuego', tag: 'bnpl',
        bullets: ['$400 hoy de cena', 'Perfume: 3 pagos quincenales de $300', 'Total del perfume: $900'],
        cost: 400,
        plan: plan(PAGALUEGO, { item: 'Perfume de regalo', price: 900, installment: 300, count: 3, frequency: 'quincenal' }),
        outcome: 'Vane ama el perfume. Tú vas a pagar el regalo hasta mes y medio después de la fiesta.', mood: 11,
        hidden: 'Pagar a plazos un regalo es pagar en el futuro algo que ya se disfrutó. Ojo con eso.',
      },
      {
        id: 'no', label: 'Mandar un mensaje bonito y no ir', tag: 'esperar', mood: -10,
        bullets: ['$0', 'Vane lo va a entender... o eso esperas'],
        outcome: 'Le mandas un audio cantándole las mañanitas. Te contesta con un corazón, pero sabes que le hubiera gustado verte.',
      },
    ],
  },
  {
    id: 'despensa2', day: 20, week: 3, scene: 'tiendita', time: 'tarde', speaker: 'Doña Chuy',
    title: 'Otra vez el refri vacío',
    text: (s) =>
      s.flags.lowFood
        ? 'La despensa mínima de hace dos semanas se acabó hace días. Llevas tres días comprando en la tiendita lo del día, que sale más caro. Toca resurtir, y esta vez necesitas más.'
        : 'Se acabó la despensa. Ya no hay ni huevo. Doña Chuy, la de la tiendita, te saluda desde el mostrador: "¿Qué va a llevar, mi vida? Si quiere se lo apunto".',
    choices: (s) => {
      const extra = s.flags.lowFood ? 150 : 0
      return [
        { id: 'mercado', label: 'Despensa planeada en el mercado', tag: 'contado', cost: 900 + extra, bullets: [`${fmt(900 + extra)}`, 'Para lo que queda del mes'], outcome: 'Refri lleno otra vez. Tranquilidad.' },
        { id: 'minimo', label: 'Lo mínimo para aguantar', tag: 'barato', cost: 550 + extra, mood: -5, bullets: [`${fmt(550 + extra)}`, 'Justo para llegar a fin de mes'], outcome: 'Arroz, frijol, huevo, tortilla. Sin lujos, pero llegas.' },
        {
          id: 'bnpl', label: 'Súper con PagaLuego', tag: 'bnpl', badge: '$0 hoy',
          bullets: ['$0 hoy', '4 pagos quincenales de $350', 'Comida que pagarás dos meses'],
          plan: plan(PAGALUEGO, { item: 'Despensa (2a vez)', price: 1400, installment: 350, count: 4, frequency: 'quincenal' }),
          outcome: 'Otra despensa a plazos. Tu app ya tiene más planes que la tele de paga.',
          hidden: 'Usar pagos diferidos para lo de todos los días es una señal de alerta: significa que el sueldo ya no está cubriendo lo básico.',
        },
        {
          id: 'fiado', label: 'Que Doña Chuy te lo apunte', tag: 'fiado', informalDebt: 600,
          bullets: ['$0 hoy', 'Debes $600 a la tiendita', 'Se paga con la siguiente nómina'],
          outcome: 'Doña Chuy anota en su cuaderno: "' + NAMES[s.character] + ' — $600". Confía en ti.',
          hidden: 'El fiado también es deuda. Sin intereses, pero con algo más valioso en juego: la confianza.',
          flags: { fiado: true },
        },
      ]
    },
  },
  {
    id: 'lluvia', day: 21, week: 3, scene: 'lluvia', time: 'tarde',
    when: (s) => !!s.flags.shoesGlued,
    title: 'Y se soltó el aguacero',
    text: () => 'Tormenta de las que inundan la calle. A medio camino, el pegamento de tus tenis se rinde: la suela se despega y llegas al trabajo con los calcetines empapados.',
    choices: (): Choice[] => [
      { id: 'tianguis', label: 'Ahora sí, tenis del tianguis', tag: 'barato', cost: 450, bullets: ['$450', 'Pies secos'], outcome: 'Tenis nuevos y sencillos. Debiste hacerlo desde antes, pero ya quedó.', flags: { shoesGlued: false } },
      {
        id: 'bnpl', label: 'Los de marca con PagaLuego', tag: 'bnpl',
        bullets: ['$0 hoy', '6 pagos quincenales de $300', 'Total: $1,800'],
        plan: plan(PAGALUEGO, { item: 'Tenis de marca', price: 1800, installment: 300, count: 6, frequency: 'quincenal' }),
        outcome: 'Ya que vas a comprar, ¿por qué no los buenos? Eso dice la app.', flags: { shoesGlued: false }, mood: 4,
      },
      { id: 'aguantar', label: 'Secarlos y aguantar', tag: 'esperar', mood: -10, bullets: ['$0', 'Pies mojados una semana más'], outcome: 'Los secas con la secadora y más pegamento. Te da gripa.' },
    ],
  },

  // ───────────── SEMANA 4 ─────────────
  {
    id: 'imprevisto', day: 23, week: 4, scene: 'clinica', time: 'manana',
    title: 'La muela que no te deja dormir',
    text: (s) =>
      `Llevas tres noches sin dormir: una muela te está matando. El dentista particular dice que necesitas una endodoncia: $1,500. ${s.savings > 0 ? `Tu apartado de ${fmt(s.savings)} está ahí, justo para esto.` : 'No tienes nada apartado para emergencias.'}`,
    choices: (s): Choice[] => [
      {
        id: 'contado', label: 'Dentista particular de contado', tag: 'contado', cost: 1500,
        bullets: ['$1,500', 'Atención rápida y completa', s.savings > 0 ? 'Puedes usar tu apartado' : 'Sale de lo del mes'],
        outcome: s.savings > 0 ? 'Te atienden ese mismo día. Gracias a tu apartado, el dolor se fue y el mes sigue en pie.' : 'Te atienden ese mismo día. El dolor se fue, pero el dinero también.',
        mood: 8,
      },
      {
        id: 'lanaya', label: 'Pedir un préstamo en LanaYa', tag: 'interes', badge: 'Depósito inmediato',
        bullets: ['Recibes $1,500 hoy', '3 pagos quincenales de $650', 'Pagas $1,950 en total'],
        plan: plan(LANAYA, { item: 'Préstamo para el dentista', price: 1500, installment: 650, count: 3, frequency: 'quincenal' }),
        effect: (st) => ({ ...st, spent: st.spent + 1500 }),
        outcome: 'El dinero llega en minutos y vas directo al dentista.', mood: 6,
        hidden: 'Pagas $450 de intereses en mes y medio. Primer pago: día 30, el mismo día que todo lo demás.',
      },
      {
        id: 'salud', label: 'Ir al centro de salud', tag: 'barato', cost: 250, mood: -3,
        bullets: ['$250', 'Te forma desde las 6 a.m.', 'Faltas medio día al trabajo'],
        outcome: 'Esperas horas, pero te atienden y te dan tratamiento. No es lo más cómodo, pero se acabó el dolor.',
        hidden: 'Los servicios públicos de salud son una opción real para emergencias cuando el dinero no alcanza.',
      },
      {
        id: 'aguantar', label: 'Aguantarte con pastillas', tag: 'esperar', cost: 90, mood: -14,
        bullets: ['$90 de analgésicos', 'El problema sigue ahí', 'Puede empeorar y salir más caro'],
        outcome: 'Las pastillas ayudan unas horas. La muela sigue ahí, esperando.',
        flags: { toothPending: true },
      },
    ],
  },
  {
    id: 'cobranza', day: 25, week: 4, scene: 'cobranza', time: 'tarde',
    when: (s) => totalOverdue(s) > 0,
    title: 'Número desconocido',
    text: (s) => {
      const late = s.plans.filter((p) => p.overdue > 0)
      return `"Buenas tardes, le llamamos del área de cobranza de ${late[0]?.provider}. Tiene un saldo vencido de ${fmt(totalOverdue(s))} con todo y comisiones por atraso". Te suda la mano. Tienes ${fmt(s.cash + s.savings)} en total.`
    },
    choices: (s) => {
      const od = totalOverdue(s)
      return [
        {
          id: 'pagar', label: `Ponerte al corriente: ${fmt(od)}`, tag: 'contado', cost: od,
          bullets: [`${fmt(od)} hoy`, 'Se acaban las llamadas', 'Te quedas con menos para fin de mes'],
          outcome: 'Pagas todo lo vencido. Cuelgas y respiras por primera vez en días.',
          effect: (st) => ({ ...st, plans: st.plans.map((p) => ({ ...p, overdue: 0 })) }), mood: 6,
        },
        {
          id: 'mitad', label: 'Pagar una parte', tag: 'neutral', cost: Math.ceil(od / 2),
          bullets: [`${fmt(Math.ceil(od / 2))} hoy`, 'Sigues con saldo vencido'],
          outcome: '"Le registramos su abono. El resto sigue generando comisiones". Algo es algo.',
          effect: (st) => {
            let left = Math.ceil(od / 2)
            const plans = st.plans.map((p) => {
              const pay = Math.min(p.overdue, left)
              left -= pay
              return { ...p, overdue: p.overdue - pay }
            })
            return { ...st, plans }
          },
        },
        {
          id: 'ignorar', label: 'Colgar y no contestar más', tag: 'esperar', mood: -12,
          bullets: ['$0', 'Las llamadas siguen', 'La deuda sigue creciendo'],
          outcome: 'Cuelgas. Diez minutos después, otra llamada. Y otra.',
          hidden: 'No pagar puede traer más comisiones, intereses moratorios, llamadas de cobranza y un reporte negativo en tu historial de crédito (Buró), según el contrato de cada empresa.',
          flags: { ignoredCollections: true },
        },
      ]
    },
  },
  {
    id: 'corte', day: 28, week: 4, scene: 'calendario', time: 'noche',
    title: 'Ya casi es quincena... pero',
    text: (s) => {
      const m = metrics(s)
      if (!s.plans.length)
        return `Noche del 28. Te sientas con una libreta a sacar cuentas antes de que caiga la nómina. Tienes ${fmt(m.available)} y ningún pago a plazos pendiente. El próximo mes tu sueldo es todo tuyo.`
      const first = s.plans[0]
      const day30 = s.plans.reduce((a, p) => a + (planDates(p).includes(30) ? p.installment : 0), 0)
      return `Noche del 28. Abres la app y haces algo que no habías hecho: sumar todo. Al principio solo eran ${fmt(first.installment)} ${FREQ_LABEL[first.frequency]}. Ahora tienes ${s.plans.length} planes, debes ${fmt(m.planDebt)} en total y el día 30 te cobran ${fmt(day30)}${m.overdue ? `, más ${fmt(m.overdue)} atrasados` : ''}. Tienes ${fmt(m.available)}. ¿Cómo terminaste debiendo tanto?`
    },
    choices: (s) => {
      const m = metrics(s)
      const out: Choice[] = []
      const ro = rentOwed(s)
      if (ro > 0)
        out.push({
          id: 'renta', label: `Pagarle a Don Ramiro los ${fmt(ro)}`, tag: 'contado', cost: ro,
          bullets: [`${fmt(ro)} hoy`, 'Lo básico primero: el techo'],
          outcome: 'Tocas la puerta de Don Ramiro y le pagas lo que debías. Lo esencial, primero.',
          effect: (st) => ({ ...st, flags: { ...st.flags, rentOwed: 0 } }), mood: 6,
        })
      if (!s.plans.length) {
        out.push(
          { id: 'apartar', label: 'Apartar lo que sobró', tag: 'ahorro', save: Math.floor(s.cash / 2 / 50) * 50, bullets: [`Mover ${fmt(Math.floor(s.cash / 2 / 50) * 50)} a tu apartado`, 'Empiezas el próximo mes con colchón'], outcome: 'La mitad de lo que te sobró se va al apartado. Tu yo del próximo mes te lo agradece.', flags: { learned: true } },
          { id: 'gusto', label: 'Darte un gustito de fin de mes', tag: 'contado', cost: 300, mood: 10, bullets: ['$300', 'Unas pizzas y una peli'], outcome: 'Pizza, peli y cero culpa. Te lo ganaste.' },
          { id: 'plan', label: 'Hacer el presupuesto del próximo mes', tag: 'neutral', mood: 4, bullets: ['$0', 'Lista de gastos fijos y metas'], outcome: 'Anotas renta, comida, pasajes y una meta de ahorro. Se siente bien tener un plan.', flags: { learned: true } },
        )
        return out.slice(0, 4)
      }
      // liquidar el plan más chico que se pueda pagar
      const payable = s.plans
        .map((p) => ({ p, owed: remainingOwed(p, s.day) }))
        .filter((x) => x.owed > 0 && x.owed <= m.available)
        .sort((a, b) => (Number(a.p.interestFree) - Number(b.p.interestFree)) || a.owed - b.owed)[0]
      if (payable)
        out.push({
          id: 'liquidar', label: `Liquidar "${payable.p.item}" de una vez`, tag: 'contado', cost: payable.owed,
          bullets: [`${fmt(payable.owed)} hoy`, payable.p.interestFree ? 'Un plan menos que te persiga' : 'Primero lo que tiene intereses', 'Y no sacar nada nuevo'],
          outcome: `Pagas completo "${payable.p.item}". Un plan menos. Se siente como quitarte una mochila de encima.`,
          effect: (st) => ({ ...st, flags: { ...st.flags, learned: true }, plans: st.plans.map((p) => (p.id === payable.p.id ? { ...p, settledDay: st.day, paid: planDates(p).filter((d) => d <= st.day).length - p.missed, overdue: 0 } : p)) }),
          mood: 6,
        })
      out.push({
        id: 'borrar', label: 'Borrar las apps y hacer un presupuesto', tag: 'neutral', mood: 5,
        bullets: ['$0', 'Ningún plan nuevo hasta terminar los que tienes', 'Anotar cada pago en el calendario'],
        outcome: 'Borras PagaLuego, Abonito y LanaYa del celular. Pegas en el refri una hoja con todas las fechas de pago. Ya no te van a agarrar desprevenido.',
        flags: { learned: true, noApps: true },
      })
      if (m.overdue > 0 || m.available < 1500)
        out.push({
          id: 'espiral', label: 'Pedir $1,500 a LanaYa para tapar los pagos', tag: 'interes', badge: 'Dinero hoy',
          bullets: ['Recibes $1,500', '3 pagos quincenales de $650', 'Una deuda para pagar otra'],
          plan: plan(LANAYA, { item: 'Préstamo para pagar deudas', price: 1500, installment: 650, count: 3, frequency: 'quincenal' }),
          effect: (st) => ({ ...st, cash: st.cash + 1500, flags: { ...st.flags, spiral: true } }),
          outcome: 'Te depositan $1,500. Respiras... por dos días.',
          hidden: 'Pedir prestado para pagar lo que debes es la forma más rápida de hacer crecer una deuda: ahora debes $1,950 extra.',
        })
      out.push({ id: 'verse', label: 'Ya se verá el próximo mes', tag: 'esperar', bullets: ['$0', 'Todo sigue igual'], outcome: 'Cierras la app y te duermes. El día 30 llega igual.' })
      return out.slice(0, 4)
    },
  },
]

export const SCENARIOS: Scenario[] = [...LIST].sort((a, b) => a.day - b.day)

export const WEEK_TITLES = ['Arranca el mes', 'Tentaciones', 'La presión', 'Las consecuencias']
