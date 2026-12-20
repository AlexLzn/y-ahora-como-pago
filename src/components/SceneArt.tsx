// Ilustraciones de cada escena, armadas con piezas reutilizables:
// cielo, colonia, papel picado, puestos, cuartos y personajes.
import { useId } from 'react'
import type { ReactNode } from 'react'
import type { CharacterId, Mood, SceneId } from '../game/types'
import { Person } from './Character'

type Time = 'manana' | 'tarde' | 'noche'
const SKY: Record<Time, [string, string]> = {
  manana: ['#8fd6f2', '#fde7c4'],
  tarde: ['#ff9f6b', '#ffd59a'],
  noche: ['#1d1a4a', '#5a3a78'],
}
const FONT = "'Baloo 2', system-ui, sans-serif"

function Sky({ time, id }: { time: Time; id: string }) {
  const [a, b] = SKY[time]
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill={`url(#${id}sky)`} />
      {time === 'noche' ? (
        <g>
          <circle cx="660" cy="80" r="30" fill="#fff6d8" />
          <circle cx="672" cy="72" r="28" fill="#2a2458" />
          {[[90, 60], [200, 40], [320, 90], [460, 50], [540, 110], [740, 140], [140, 130]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 2.4} fill="#fff" opacity=".8" className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
        </g>
      ) : (
        <g>
          <circle cx={time === 'manana' ? 120 : 640} cy={time === 'manana' ? 90 : 150} r="42" fill={time === 'manana' ? '#fff3c4' : '#ffe08a'} />
          <g className="drift" fill="#fff" opacity=".85">
            <ellipse cx="300" cy="80" rx="60" ry="16" />
            <ellipse cx="330" cy="68" rx="34" ry="16" />
            <ellipse cx="560" cy="60" rx="46" ry="12" />
          </g>
        </g>
      )}
    </g>
  )
}

const HOUSE_COLORS = ['#e2337d', '#13a5a0', '#ffb000', '#e8643a', '#4b6fd1', '#f2a6c4', '#7cc6a4']

/** Fila de casas de colonia: fachadas de colores, ventanas, tinacos y cables. */
function Houses({ y = 380, night, far }: { y?: number; night?: boolean; far?: boolean }) {
  const hs = [
    { x: -10, w: 130, h: 170 }, { x: 120, w: 110, h: 130 }, { x: 230, w: 140, h: 190 }, { x: 370, w: 100, h: 140 },
    { x: 470, w: 150, h: 175 }, { x: 620, w: 95, h: 125 }, { x: 715, w: 110, h: 165 },
  ]
  if (far)
    return (
      <g opacity={night ? 0.55 : 0.5} fill={night ? '#3b2f66' : '#c9b8d8'}>
        {[0, 90, 160, 260, 330, 430, 520, 600, 690, 760].map((x, i) => (
          <rect key={x} x={x} y={y - 120 - ((i * 37) % 70)} width={80} height={200} />
        ))}
      </g>
    )
  return (
    <g>
      {hs.map((h, i) => {
        const c = HOUSE_COLORS[i % HOUSE_COLORS.length]
        const top = y - h.h
        return (
          <g key={i}>
            <rect x={h.x} y={top} width={h.w} height={h.h} fill={c} />
            <rect x={h.x + h.w - 16} y={top} width={16} height={h.h} fill="#000" opacity=".14" />
            <rect x={h.x - 4} y={top - 8} width={h.w + 8} height={10} fill="#fff" opacity=".55" />
            {/* tinaco */}
            {i % 2 === 0 && (
              <g transform={`translate(${h.x + 24} ${top - 34})`}>
                <rect x="0" y="0" width="30" height="28" rx="6" fill="#1e1e24" />
                <rect x="4" y="-4" width="22" height="6" rx="3" fill="#2c2c36" />
                <rect x="20" y="0" width="5" height="28" fill="#fff" opacity=".12" />
              </g>
            )}
            {/* ventanas */}
            {Array.from({ length: Math.floor(h.h / 60) }).map((_, r) =>
              Array.from({ length: Math.max(1, Math.floor(h.w / 55)) }).map((_, k) => (
                <g key={`${r}-${k}`}>
                  <rect x={h.x + 16 + k * 50} y={top + 22 + r * 56} width="28" height="32" rx="3" fill={night ? ((r + k + i) % 3 ? '#ffd982' : '#2a2050') : '#fff7e6'} />
                  <rect x={h.x + 14 + k * 50} y={top + 52 + r * 56} width="32" height="5" fill="#000" opacity=".18" />
                </g>
              )),
            )}
          </g>
        )
      })}
      {/* cables de luz */}
      <path d={`M0 ${y - 150} Q200 ${y - 120} 400 ${y - 150} T800 ${y - 140}`} stroke="#1e1e24" strokeWidth="2" fill="none" opacity=".6" />
      <path d={`M0 ${y - 135} Q260 ${y - 100} 520 ${y - 135} T800 ${y - 120}`} stroke="#1e1e24" strokeWidth="1.5" fill="none" opacity=".45" />
    </g>
  )
}

function Street({ y = 380, night, wet }: { y?: number; night?: boolean; wet?: boolean }) {
  return (
    <g>
      <rect x="0" y={y} width="800" height={450 - y} fill={night ? '#2a2440' : '#9a8f86'} />
      <rect x="0" y={y} width="800" height="14" fill={night ? '#3a3356' : '#c9bcae'} />
      <rect x="0" y={y + 14} width="800" height="4" fill="#000" opacity=".15" />
      {[60, 220, 380, 540, 700].map((x) => (
        <rect key={x} x={x} y={y + 40} width="70" height="6" rx="3" fill="#fff" opacity={night ? 0.25 : 0.55} />
      ))}
      {wet && [120, 420, 650].map((x) => <ellipse key={x} cx={x} cy={y + 50} rx="60" ry="8" fill="#9fd3ee" opacity=".45" />)}
    </g>
  )
}

function PapelPicado({ y = 30, colors = ['#e2337d', '#ffb000', '#13a5a0', '#4b6fd1', '#e8643a'] }: { y?: number; colors?: string[] }) {
  return (
    <g className="sway">
      <path d={`M0 ${y} Q400 ${y + 26} 800 ${y}`} stroke="#5a3a2a" strokeWidth="1.5" fill="none" />
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 20 + i * 56
        const dy = Math.sin((i / 13) * Math.PI) * 13
        return (
          <g key={i} transform={`translate(${x} ${y + dy})`}>
            <path d="M0 0 H40 V30 L34 36 L28 30 L20 36 L12 30 L6 36 L0 30Z" fill={colors[i % colors.length]} />
            <path d="M20 5 L27 14 L20 23 L13 14Z" fill="#fff" opacity=".45" />
            <path d="M5 5 L10 5 L5 10Z M35 5 L30 5 L35 10Z" fill="#fff" opacity=".45" />
            <circle cx="20" cy="27" r="2" fill="#fff" opacity=".45" />
          </g>
        )
      })}
    </g>
  )
}

/** Toldo a rayas para puestos. */
function Awning({ x, y, w, a, b }: { x: number; y: number; w: number; a: string; b: string }) {
  const n = Math.round(w / 28)
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={`M${x + i * (w / n)} ${y} h${w / n} v30 q-${w / n / 2} 14 -${w / n} 0Z`} fill={i % 2 ? a : b} />
      ))}
      <rect x={x} y={y - 6} width={w} height="8" fill={a} />
    </g>
  )
}

function Room({ wall, night, id, children }: { wall: string; night?: boolean; id: string; children?: ReactNode }) {
  return (
    <g>
      <rect width="800" height="450" fill={wall} />
      <rect x="0" y="0" width="800" height="450" fill="#000" opacity={night ? 0.35 : 0} />
      {/* ventana con la colonia */}
      <g>
        <clipPath id={`${id}win`}><rect x="520" y="60" width="210" height="170" rx="6" /></clipPath>
        <g clipPath={`url(#${id}win)`}>
          <g transform="translate(520 60) scale(.27 .38)">
            <Sky time={night ? 'noche' : 'manana'} id={`${id}w`} />
            <Houses night={night} />
          </g>
        </g>
        <rect x="520" y="60" width="210" height="170" rx="6" fill="none" stroke="#fff" strokeWidth="10" />
        <path d="M625 60 V230 M520 145 H730" stroke="#fff" strokeWidth="6" />
        <rect x="508" y="230" width="234" height="12" rx="4" fill="#fff" />
      </g>
      {/* piso */}
      <rect x="0" y="360" width="800" height="90" fill={night ? '#5a3d38' : '#c98a5e'} />
      {[0, 100, 200, 300, 400, 500, 600, 700].map((x) => <rect key={x} x={x} y="360" width="2" height="90" fill="#000" opacity=".12" />)}
      <rect x="0" y="356" width="800" height="8" fill="#fff" opacity=".3" />
      {children}
    </g>
  )
}

function Bed({ night }: { night?: boolean }) {
  return (
    <g>
      <rect x="40" y="290" width="300" height="80" rx="10" fill="#6a4a3a" />
      <rect x="40" y="270" width="300" height="40" rx="14" fill={night ? '#5b6ab8' : '#7f8fe0'} />
      <rect x="50" y="250" width="80" height="34" rx="12" fill="#fff6ea" />
      <path d="M140 270 Q240 250 340 272 L340 310 L140 310Z" fill="#e2337d" opacity=".85" />
      <rect x="30" y="220" width="18" height="150" rx="6" fill="#5a3a2a" />
    </g>
  )
}

/** Celular gigante con pantalla personalizada. */
function BigPhone({ x, y, s = 1, children, tilt = -6 }: { x: number; y: number; s?: number; children: ReactNode; tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}><g className="bob">
      <rect x="-8" y="10" width="176" height="320" rx="30" fill="#000" opacity=".2" />
      <rect x="-14" y="-6" width="176" height="320" rx="30" fill="#1b1a24" />
      <rect x="-4" y="6" width="156" height="296" rx="22" fill="#fff" />
      <rect x="52" y="12" width="44" height="8" rx="4" fill="#1b1a24" />
      <g transform="translate(-4 26)">{children}</g>
    </g></g>
  )
}

function Sign({ x, y, w, h, bg, fg, text, sub, rot = 0 }: { x: number; y: number; w: number; h: number; bg: string; fg: string; text: string; sub?: string; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x="4" y="6" width={w} height={h} rx="10" fill="#000" opacity=".2" />
      <rect width={w} height={h} rx="10" fill={bg} />
      <text x={w / 2} y={sub ? h / 2 - 2 : h / 2 + 9} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="26" fill={fg}>{text}</text>
      {sub && <text x={w / 2} y={h / 2 + 22} textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="16" fill={fg} opacity=".9">{sub}</text>}
    </g>
  )
}

function Coin({ x, y, d = 0 }: { x: number; y: number; d?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="coin" style={{ animationDelay: `${d}s` }}>
        <circle r="14" fill="#ffb000" />
        <circle r="10" fill="none" stroke="#d68f00" strokeWidth="2" />
        <text y="5" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="14" fill="#a86800">$</text>
      </g>
    </g>
  )
}

export interface SceneProps {
  scene: SceneId | 'titulo' | 'amanecer' | 'pasillo' | 'cadenas' | 'refriVacio' | 'libreta'
  time?: Time
  character: CharacterId
  mood: Mood
  /** pagos pendientes para dibujar en la escena del calendario */
  bubbles?: string[]
}

export function SceneArt({ scene, time = 'manana', character, mood, bubbles = [] }: SceneProps) {
  const id = useId().replace(/:/g, '')
  const me = (x: number, y = 395, extra: Partial<Parameters<typeof Person>[0]> = {}) => (
    <Person who={character} x={x} y={y} s={1.25} mood={mood} {...extra} />
  )
  const outdoor = (children: ReactNode, opts: { t?: Time; wet?: boolean; picado?: boolean } = {}) => {
    const t = opts.t || time
    return (
      <g>
        <Sky time={t} id={id} />
        <Houses far night={t === 'noche'} y={330} />
        <Houses night={t === 'noche'} y={382} />
        <Street night={t === 'noche'} wet={opts.wet} y={382} />
        {opts.picado && <PapelPicado />}
        {children}
      </g>
    )
  }

  let body: ReactNode
  switch (scene) {
    case 'titulo':
      body = outdoor(
        <g>
          <Awning x={470} y={250} w={250} a="#e2337d" b="#fff" />
          <rect x="480" y="280" width="230" height="100" fill="#6a4a3a" />
          <rect x="480" y="280" width="230" height="16" fill="#000" opacity=".15" />
          {[500, 545, 590, 635, 680].map((x, i) => <circle key={x} cx={x} cy={276} r="14" fill={['#ffb000', '#e8643a', '#7cc6a4', '#e2337d', '#ffb000'][i]} />)}
          <Person who="chino" x={660} y={395} s={1.1} mood="feliz" pose="wave" flip />
          {me(520, 405, { pose: 'phone', mood: 'feliz' })}
          <Coin x={560} y={200} /><Coin x={600} y={160} d={0.5} /><Coin x={530} y={140} d={1} />
        </g>,
        { t: 'tarde', picado: true },
      )
      break
    case 'cuarto':
      body = (
        <Room wall="#f6c7a1" id={id}>
          <Bed />
          <rect x="360" y="300" width="70" height="70" rx="6" fill="#8a5a3c" />
          <rect x="370" y="270" width="12" height="30" fill="#ffb000" />
          <path d="M360 270 h40 l-8 -22 h-24z" fill="#fff6ea" />
          <rect x="80" y="70" width="110" height="140" rx="4" fill="#13a5a0" />
          <text x="135" y="130" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#fff">LUCHA</text>
          <text x="135" y="160" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#ffb000">LIBRE</text>
          {me(250, 330, { pose: 'phone', mood: 'feliz', s: 1.1 } as never)}
          <g className="pop">
            <rect x="300" y="110" width="200" height="74" rx="18" fill="#fff" />
            <path d="M310 176 l-14 22 l30 -14z" fill="#fff" />
            <text x="400" y="140" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="16" fill="#6b5a6e">Depósito recibido</text>
            <text x="400" y="170" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="30" fill="#0d7f7b">+$8,000.00</text>
          </g>
        </Room>
      )
      break
    case 'casero':
      body = outdoor(
        <g>
          <rect x="250" y="160" width="300" height="222" fill="#ffb000" />
          <rect x="530" y="160" width="20" height="222" fill="#000" opacity=".14" />
          <rect x="330" y="220" width="110" height="162" rx="6" fill="#6b3d2a" />
          <rect x="342" y="232" width="86" height="60" rx="4" fill="#80503a" />
          <rect x="342" y="302" width="86" height="70" rx="4" fill="#80503a" />
          <circle cx="425" cy="310" r="5" fill="#ffd982" />
          <text x="385" y="208" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#6b3d2a">Int. 4</text>
          <path d="M240 160 h320 v-14 h-320z" fill="#e8643a" />
          {[180, 600].map((x) => (
            <g key={x}><rect x={x - 20} y="330" width="40" height="50" rx="6" fill="#c65b2e" /><circle cx={x} cy="316" r="26" fill="#3f9a5a" /><circle cx={x - 10} cy="306" r="6" fill="#e2337d" /></g>
          ))}
          <Person who="ramiro" x={480} y={400} s={1.2} mood={mood === 'estresado' ? 'preocupado' : 'normal'} pose="hold" flip />
          {me(280)}
        </g>,
      )
      break
    case 'mercado':
      body = outdoor(
        <g>
          {[[40, '#e2337d', '#fff'], [300, '#13a5a0', '#fff'], [560, '#ffb000', '#e8643a']].map(([x, a, b], i) => (
            <g key={i}>
              <Awning x={x as number} y={220} w={210} a={a as string} b={b as string} />
              <rect x={(x as number) + 10} y={250} width="190" height="12" fill="#000" opacity=".12" />
              <rect x={(x as number) + 10} y={300} width="190" height="80" fill="#8a5a3c" />
              <rect x={(x as number) + 10} y={300} width="190" height="10" fill="#fff" opacity=".2" />
              {Array.from({ length: 6 }).map((_, k) => (
                <circle key={k} cx={(x as number) + 30 + k * 30} cy={292} r={13} fill={[['#e8643a', '#ffb000', '#7cc6a4'], ['#3f9a5a', '#7cc6a4', '#e2337d'], ['#ffb000', '#e8643a', '#f2a6c4']][i][k % 3]} />
              ))}
            </g>
          ))}
          <Sign x={600} y={120} w={180} h={70} bg="#e2337d" fg="#fff" text="4 quincenas" sub="sin intereses" rot={3} />
          {me(380, 410, { pose: 'hold' })}
        </g>,
        { picado: true },
      )
      break
    case 'taqueria':
      body = outdoor(
        <g>
          <g>
            {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={30 + i * 50} cy={170 + Math.sin(i) * 8} r="5" fill="#ffd982" className="twinkle" style={{ animationDelay: `${i * 0.2}s` }} />)}
            <path d="M0 170 Q400 200 800 170" stroke="#1e1e24" strokeWidth="1.5" fill="none" />
          </g>
          <rect x="430" y="240" width="300" height="140" rx="8" fill="#e8643a" />
          <rect x="430" y="240" width="300" height="34" rx="8" fill="#fff6ea" />
          <text x="580" y="265" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="24" fill="#e8643a">TACOS EL GÜERO</text>
          <g transform="translate(500 300)">
            <rect x="-4" y="-50" width="8" height="70" fill="#555" />
            <path d="M-22 -40 Q0 -50 22 -40 L18 10 Q0 16 -18 10Z" fill="#c0461f" />
            <path d="M-18 -28 Q0 -34 18 -28 M-18 -10 Q0 -16 18 -10" stroke="#8a2d10" strokeWidth="4" fill="none" />
            <circle cx="0" cy="-54" r="8" fill="#ffb000" />
          </g>
          <Person who="chino" x={620} y={400} s={1.1} mood="feliz" pose="wave" flip />
          <Person who="vane" x={700} y={400} s={1.05} mood="feliz" flip />
          {me(300, 405, { pose: 'phone' })}
        </g>,
        { t: 'noche' },
      )
      break
    case 'tiendaCel':
      body = outdoor(
        <g>
          <rect x="200" y="120" width="420" height="262" fill="#fff" />
          <rect x="200" y="120" width="420" height="52" fill="#4b6fd1" />
          <text x="410" y="156" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="28" fill="#fff">CELULARES CENTRO</text>
          <rect x="220" y="190" width="380" height="180" fill="#dff4ff" />
          <BigPhone x={250} y={198} s={0.5} tilt={-4}>
            <rect width="156" height="270" fill="#13a5a0" />
            <circle cx="78" cy="120" r="50" fill="#ffb000" />
          </BigPhone>
          <Sign x={370} y={200} w={210} h={100} bg="#e2337d" fg="#fff" text="12 pagos" sub="pequeños, sin intereses" rot={-3} />
          <Sign x={390} y={310} w={170} h={46} bg="#ffb000" fg="#2b1838" text="¡Aprobación ya!" rot={2} />
          {me(130, 400, { pose: 'phone' })}
        </g>,
        { t: 'tarde' },
      )
      break
    case 'tianguis':
      body = outdoor(
        <g>
          {[[30, '#4b6fd1'], [300, '#e2337d'], [560, '#13a5a0']].map(([x, c], i) => (
            <g key={i}>
              <path d={`M${x} 220 L${(x as number) + 220} 220 L${(x as number) + 200} 260 L${(x as number) + 20} 260Z`} fill={c as string} />
              <rect x={(x as number) + 20} y={260} width="4" height="80" fill="#555" /><rect x={(x as number) + 196} y={260} width="4" height="80" fill="#555" />
              <rect x={(x as number) + 10} y={320} width="200" height="60" fill="#f2efe9" />
              {Array.from({ length: 4 }).map((_, k) => (
                <g key={k} transform={`translate(${(x as number) + 30 + k * 45} 310)`}>
                  <path d="M0 0 C0 -16 18 -18 24 -8 L36 -4 C40 -2 40 6 36 8 L0 8Z" fill={['#fff', '#1e1e24', '#ffb000', '#e8643a'][(k + i) % 4]} />
                  <rect y="6" width="38" height="4" fill="#c8322a" />
                </g>
              ))}
            </g>
          ))}
          <Sign x={560} y={140} w={200} h={62} bg="#ffb000" fg="#2b1838" text="Llévatelos por $0" rot={-2} />
          {me(330, 410, { mood: mood === 'feliz' ? 'normal' : mood })}
        </g>,
        { picado: true },
      )
      break
    case 'online':
    case 'appCredito':
    case 'cobranza':
      body = (
        <Room wall="#5a4a8a" night id={id}>
          <Bed night />
          {scene === 'appCredito' && (
            <g>
              <rect x="390" y="140" width="110" height="70" rx="4" fill="#111" />
              <rect x="396" y="146" width="98" height="58" fill="#2a3a8a" />
              <text x="445" y="182" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="13" fill="#fff">32"</text>
              <rect x="440" y="210" width="10" height="20" fill="#111" />
            </g>
          )}
          {me(190, 340, { pose: 'phone', s: 1.05, mood: scene === 'cobranza' ? 'estresado' : mood } as never)}
          <BigPhone x={330} y={50} s={scene === 'cobranza' ? 0.95 : 1}>
            {scene === 'online' && (
              <g>
                <rect width="156" height="140" fill="#2b1838" />
                <path d="M48 90 C48 40 108 40 108 90" stroke="#fff" strokeWidth="10" fill="none" />
                <rect x="38" y="80" width="22" height="34" rx="8" fill="#e2337d" />
                <rect x="96" y="80" width="22" height="34" rx="8" fill="#e2337d" />
                <text x="78" y="170" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#2b1838">Solo $180</text>
                <text x="78" y="192" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="15" fill="#6b5a6e">a la semana</text>
                <rect x="18" y="210" width="120" height="40" rx="20" fill="#e2337d" />
                <text x="78" y="236" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="16" fill="#fff">Comprar ya</text>
              </g>
            )}
            {scene === 'appCredito' && (
              <g>
                <rect width="156" height="270" fill="#ffb000" />
                <text x="78" y="50" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="18" fill="#2b1838">¡Felicidades!</text>
                <text x="78" y="78" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="13" fill="#2b1838">Tu línea subió a</text>
                <text x="78" y="118" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="36" fill="#2b1838">$9,000</text>
                <rect x="18" y="140" width="120" height="76" rx="6" fill="#1b1a24" />
                <rect x="24" y="146" width="108" height="64" fill="#4b6fd1" />
                <text x="78" y="186" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="20" fill="#fff">50"</text>
                <text x="78" y="248" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="15" fill="#2b1838">$199 a la semana</text>
              </g>
            )}
            {scene === 'cobranza' && (
              <g className="shake">
                <rect width="156" height="270" fill="#2b1838" />
                <text x="78" y="70" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="14" fill="#fff" opacity=".8">Llamada entrante</text>
                <text x="78" y="104" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="18" fill="#fff">Número desconocido</text>
                <circle cx="40" cy="220" r="22" fill="#e8463a" />
                <circle cx="116" cy="220" r="22" fill="#2fbf71" />
                <path d="M30 222 q10 -10 20 0" stroke="#fff" strokeWidth="4" fill="none" />
                <path d="M106 218 q10 10 20 0" stroke="#fff" strokeWidth="4" fill="none" />
              </g>
            )}
          </BigPhone>
          {scene === 'cobranza' && (
            <g fill="none" stroke="#ffb000" strokeWidth="5" strokeLinecap="round" className="pulse">
              <path d="M520 120 q20 20 0 40" /><path d="M540 104 q34 36 0 72" />
            </g>
          )}
        </Room>
      )
      break
    case 'departamental':
      body = (
        <g>
          <rect width="800" height="450" fill="#fde7ef" />
          <rect x="0" y="0" width="800" height="60" fill="#e2337d" />
          <text x="400" y="42" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="30" fill="#fff">MODA TOTAL</text>
          <rect x="0" y="370" width="800" height="80" fill="#e8d6dc" />
          {[60, 130, 600, 680].map((x, i) => (
            <g key={x}>
              <rect x={x} y="120" width="4" height="250" fill="#b0a0a8" />
              {Array.from({ length: 4 }).map((_, k) => <path key={k} d={`M${x - 22 + k * 3} 140 h44 l6 90 h-56z`} fill={['#4b6fd1', '#13a5a0', '#ffb000', '#e8643a'][(k + i) % 4]} opacity={1 - k * 0.12} />)}
            </g>
          ))}
          <g transform="translate(400 380)">
            <ellipse cx="0" cy="0" rx="40" ry="8" fill="#000" opacity=".15" />
            <rect x="-3" y="-60" width="6" height="60" fill="#888" />
            <path d="M-36 -200 C-36 -214 36 -214 36 -200 L32 -100 L-32 -100Z" fill="#2b1838" />
            <path d="M-6 -210 L0 -100 L6 -210" fill="#ffb000" />
            <rect x="-26" y="-100" width="52" height="44" fill="#34518a" />
            <circle cy="-226" r="18" fill="#f2e6ea" />
          </g>
          <Sign x={470} y={120} w={220} h={100} bg="#ffb000" fg="#2b1838" text="Solo $99" sub="a la semana" rot={4} />
          <text x="580" y="250" textAnchor="middle" fontFamily={FONT} fontSize="13" fill="#6b5a6e">*CAT 98% sin IVA</text>
          {me(230, 400)}
        </g>
      )
      break
    case 'micro':
      body = outdoor(
        <g>
          <g className="drive">
            <rect x="360" y="250" width="320" height="120" rx="20" fill="#2f9a5b" />
            <rect x="360" y="300" width="320" height="40" fill="#f2efe9" />
            <rect x="380" y="262" width="60" height="40" rx="6" fill="#bfe6ff" />
            <rect x="450" y="262" width="60" height="40" rx="6" fill="#bfe6ff" />
            <rect x="520" y="262" width="60" height="40" rx="6" fill="#bfe6ff" />
            <rect x="600" y="262" width="62" height="40" rx="6" fill="#bfe6ff" />
            <text x="520" y="330" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="18" fill="#2f9a5b">METRO · CENTRO</text>
            <circle cx="420" cy="372" r="22" fill="#1e1e24" /><circle cx="420" cy="372" r="9" fill="#888" />
            <circle cx="620" cy="372" r="22" fill="#1e1e24" /><circle cx="620" cy="372" r="9" fill="#888" />
          </g>
          <rect x="150" y="200" width="8" height="182" fill="#555" />
          <rect x="110" y="190" width="90" height="40" rx="6" fill="#4b6fd1" />
          <text x="155" y="217" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="18" fill="#fff">PARADA</text>
          {me(250, 405, { mood: mood === 'feliz' ? 'normal' : mood })}
        </g>,
      )
      break
    case 'chamba':
      body = outdoor(
        <g>
          <Awning x={380} y={240} w={300} a="#ffb000" b="#fff" />
          <rect x="390" y="300" width="280" height="80" fill="#4b6fd1" />
          <ellipse cx="520" cy="296" rx="80" ry="12" fill="#333" />
          <ellipse cx="500" cy="292" rx="22" ry="7" fill="#f6d27a" />
          <ellipse cx="550" cy="292" rx="22" ry="7" fill="#e8b860" />
          <g className="steam" fill="none" stroke="#fff" strokeWidth="3" opacity=".7"><path d="M500 280 q-8 -14 0 -28" /><path d="M550 280 q8 -14 0 -28" /></g>
          <text x="530" y="350" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#fff">QUESADILLAS</text>
          <Person who="chela" x={630} y={400} s={1.15} mood="feliz" pose="wave" flip />
          {me(260)}
        </g>,
        { t: 'tarde', picado: true },
      )
      break
    case 'reparacion':
      body = outdoor(
        <g>
          <rect x="300" y="200" width="420" height="182" fill="#13a5a0" />
          <rect x="300" y="200" width="420" height="44" fill="#0d7f7b" />
          <text x="510" y="230" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#fff">REPARACIÓN DE CELULARES</text>
          <rect x="320" y="300" width="380" height="82" fill="#f2efe9" />
          {Array.from({ length: 7 }).map((_, k) => <rect key={k} x={340 + k * 50} y={266} width="26" height="44" rx="5" fill="#1b1a24" />)}
          <g transform="translate(470 300) rotate(-8)">
            <rect width="44" height="76" rx="7" fill="#1b1a24" />
            <rect x="4" y="6" width="36" height="62" fill="#7aa6c8" />
            <path d="M6 10 L24 34 L14 46 L34 66 M24 34 L38 26" stroke="#fff" strokeWidth="2" fill="none" />
          </g>
          {me(200, 400, { mood: mood === 'feliz' ? 'preocupado' : mood })}
        </g>,
        { t: 'tarde' },
      )
      break
    case 'fiesta':
      body = (
        <g>
          <rect width="800" height="450" fill="#3a1f4a" />
          <PapelPicado y={20} />
          <PapelPicado y={80} colors={['#ffb000', '#13a5a0', '#e2337d']} />
          <rect x="0" y="330" width="800" height="120" fill="#5a3060" />
          <rect x="200" y="300" width="400" height="40" rx="10" fill="#fff6ea" />
          <rect x="220" y="340" width="12" height="70" fill="#4a2a3a" /><rect x="568" y="340" width="12" height="70" fill="#4a2a3a" />
          <g transform="translate(400 300)">
            <rect x="-50" y="-50" width="100" height="50" rx="8" fill="#f2a6c4" />
            <rect x="-50" y="-30" width="100" height="8" fill="#fff" />
            {[-30, 0, 30].map((x) => <g key={x}><rect x={x - 2} y="-70" width="4" height="20" fill="#ffb000" /><ellipse cx={x} cy="-74" rx="4" ry="7" fill="#ffd982" className="twinkle" /></g>)}
          </g>
          <rect x="480" y="270" width="50" height="34" rx="4" fill="#13a5a0" /><rect x="502" y="270" width="6" height="34" fill="#ffb000" />
          <Person who="vane" x={560} y={420} s={1.15} mood="feliz" pose="wave" flip />
          <Person who="chino" x={660} y={420} s={1.05} mood="feliz" flip />
          {me(230, 420)}
          <text x="400" y="190" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="40" fill="#ffb000">¡Feliz cumple, Vane!</text>
        </g>
      )
      break
    case 'tiendita':
      body = outdoor(
        <g>
          <rect x="260" y="170" width="440" height="212" fill="#f2efe9" />
          <rect x="260" y="170" width="440" height="50" fill="#e8463a" />
          <text x="480" y="205" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="26" fill="#fff">ABARROTES DOÑA CHUY</text>
          <rect x="280" y="240" width="400" height="80" fill="#c9b8a6" />
          {Array.from({ length: 12 }).map((_, k) => <rect key={k} x={290 + k * 32} y={250 + (k % 2) * 30} width="22" height="26" rx="3" fill={['#e8463a', '#ffb000', '#13a5a0', '#4b6fd1'][k % 4]} />)}
          <rect x="270" y="320" width="420" height="62" fill="#8a5a3c" />
          <g transform="translate(560 300) rotate(-6)">
            <rect width="60" height="44" fill="#fff" stroke="#ccc" />
            <path d="M8 12 h44 M8 22 h36 M8 32 h40" stroke="#4b6fd1" strokeWidth="2" />
          </g>
          <Person who="chuy" x={470} y={330} s={0.95} mood="feliz" flip />
          {me(170, 400)}
        </g>,
        { t: 'tarde' },
      )
      break
    case 'lluvia':
      body = (
        <g>
          {outdoor(null, { t: 'tarde', wet: true })}
          <rect width="800" height="450" fill="#334" opacity=".45" />
          <g className="rain" stroke="#bfe6ff" strokeWidth="2" opacity=".7">
            {Array.from({ length: 50 }).map((_, i) => <path key={i} d={`M${(i * 53) % 800} ${(i * 37) % 450} l-8 22`} />)}
          </g>
          {me(380, 410, { mood: 'estresado' })}
          <g transform="translate(395 412)"><path d="M-6 0 q12 -8 24 0" stroke="#fff" strokeWidth="2" fill="none" /></g>
        </g>
      )
      break
    case 'clinica':
      body = outdoor(
        <g>
          <rect x="230" y="130" width="460" height="252" fill="#fff" />
          <rect x="230" y="130" width="460" height="46" fill="#2f9a5b" />
          <text x="460" y="162" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#fff">CENTRO DE SALUD · DENTAL</text>
          <g transform="translate(330 250)"><rect x="-30" y="-10" width="60" height="20" fill="#e8463a" /><rect x="-10" y="-30" width="20" height="60" fill="#e8463a" /></g>
          {[430, 520, 610].map((x) => <rect key={x} x={x} y="200" width="60" height="70" rx="4" fill="#bfe6ff" />)}
          <rect x="430" y="290" width="80" height="92" fill="#4b6fd1" />
          {me(180, 405, { mood: 'estresado' })}
          <g transform="translate(206 268)"><circle r="12" fill="#fff" stroke="#ccc" /><path d="M-6 -2 q6 8 12 0" stroke="#999" strokeWidth="2" fill="none" /></g>
        </g>,
      )
      break
    case 'calendario':
    case 'quincena':
      body = (
        <Room wall="#3e5f7a" night id={id}>
          <rect x="60" y="60" width="380" height="270" rx="10" fill="#fff6ea" />
          <rect x="60" y="60" width="380" height="44" rx="10" fill="#e2337d" />
          <text x="250" y="90" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill="#fff">ESTE MES</text>
          {Array.from({ length: 30 }).map((_, i) => {
            const cx = 78 + (i % 7) * 52
            const cy = 118 + Math.floor(i / 7) * 42
            const due = [7, 14, 15, 21, 28, 30].includes(i + 1)
            return (
              <g key={i}>
                <rect x={cx} y={cy} width="44" height="34" rx="4" fill={due ? '#ffe1ec' : '#fff'} stroke="#e8d6dc" />
                <text x={cx + 6} y={cy + 16} fontFamily={FONT} fontWeight="700" fontSize="13" fill="#6b5a6e">{i + 1}</text>
                {due && <circle cx={cx + 30} cy={cy + 20} r="7" fill="#e2337d" />}
              </g>
            )
          })}
          <rect x="420" y="290" width="340" height="20" rx="4" fill="#6a4a3a" />
          <rect x="440" y="310" width="12" height="60" fill="#5a3a2a" /><rect x="730" y="310" width="12" height="60" fill="#5a3a2a" />
          <path d="M680 290 L700 230 L740 230 L720 290Z" fill="#ffb000" />
          <ellipse cx="700" cy="290" rx="60" ry="14" fill="#ffd982" opacity=".25" />
          {me(560, 360, { s: 1.05, mood } as never)}
          {bubbles.slice(0, 5).map((b, i) => (
            <g key={i} transform={`translate(${470 + (i % 2) * 140} ${70 + i * 38})`}>
              <g className="floatup" style={{ animationDelay: `${i * 0.35}s` }}>
                <rect width="130" height="30" rx="15" fill="#e2337d" />
                <text x="65" y="21" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="15" fill="#fff">{b}</text>
              </g>
            </g>
          ))}
        </Room>
      )
      break
    case 'amanecer':
      body = (
        <g>
          <Sky time="manana" id={id} />
          <circle cx="620" cy="250" r="80" fill="#ffd982" opacity=".9" />
          <Houses far y={360} />
          <rect x="0" y="330" width="800" height="120" fill="#e8643a" />
          <rect x="0" y="330" width="800" height="12" fill="#fff" opacity=".4" />
          <g transform="translate(120 268)"><rect width="60" height="62" rx="10" fill="#1e1e24" /><rect x="40" width="10" height="62" fill="#fff" opacity=".12" /></g>
          <path d="M240 300 h200 M250 300 v30 M430 300 v30" stroke="#555" strokeWidth="3" />
          {['#e2337d', '#13a5a0', '#ffb000'].map((c, i) => <rect key={c} x={270 + i * 55} y="300" width="40" height="50" fill={c} transform={`rotate(${i - 1} ${290 + i * 55} 300)`} />)}
          {me(560, 410, { mood: 'feliz', pose: 'wave' })}
          <Coin x={480} y={200} /><Coin x={520} y={160} d={0.6} />
        </g>
      )
      break
    case 'pasillo':
      body = (
        <Room wall="#c9a27a" id={id}>
          <rect x="140" y="300" width="300" height="20" rx="4" fill="#6a4a3a" />
          <rect x="160" y="320" width="12" height="50" fill="#5a3a2a" /><rect x="410" y="320" width="12" height="50" fill="#5a3a2a" />
          <g transform="translate(240 270)"><rect width="90" height="30" rx="6" fill="#7a5a3a" /><path d="M0 8 h90" stroke="#5e4429" strokeWidth="3" /></g>
          <g transform="translate(350 290)"><rect width="34" height="10" rx="2" fill="#f2efe9" /><text x="17" y="-4" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="16" fill="#2b1838">$</text></g>
          {me(560, 395, { mood: 'preocupado' })}
        </Room>
      )
      break
    case 'cadenas':
      body = (
        <Room wall="#4a3a6a" night id={id}>
          {me(400, 400, { mood: 'preocupado', s: 1.35 } as never)}
          {bubbles.slice(0, 8).map((b, i) => {
            const a = (i / Math.max(1, Math.min(8, bubbles.length))) * Math.PI * 2
            const x = 400 + Math.cos(a) * 250 - 65
            const y = 210 + Math.sin(a) * 140 - 15
            return (
              <g key={i}>
                <path d={`M400 300 L${x + 65} ${y + 15}`} stroke="#e2337d" strokeWidth="3" strokeDasharray="6 5" />
                <g transform={`translate(${x} ${y})`}>
                  <g className="floatup" style={{ animationDelay: `${i * 0.2}s` }}>
                    <rect width="130" height="30" rx="15" fill="#e2337d" />
                    <text x="65" y="21" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="15" fill="#fff">{b}</text>
                  </g>
                </g>
              </g>
            )
          })}
        </Room>
      )
      break
    case 'refriVacio':
      body = (
        <Room wall="#6a7d8a" night id={id}>
          <rect x="120" y="80" width="220" height="290" rx="14" fill="#e6eef2" />
          <rect x="130" y="90" width="200" height="270" rx="8" fill="#fff9d6" />
          <rect x="130" y="180" width="200" height="6" fill="#d8d0b0" /><rect x="130" y="270" width="200" height="6" fill="#d8d0b0" />
          <rect x="160" y="236" width="24" height="34" rx="4" fill="#e8463a" />
          <ellipse cx="270" cy="350" rx="20" ry="8" fill="#ffb000" />
          <path d="M340 80 L420 100 L420 380 L340 370Z" fill="#cfd9de" />
          <ellipse cx="230" cy="380" rx="200" ry="20" fill="#fff9d6" opacity=".2" />
          {me(530, 400, { mood: 'estresado' })}
          <g transform="translate(650 250)"><g className="shake">
            <rect width="40" height="70" rx="7" fill="#1b1a24" /><rect x="4" y="6" width="32" height="56" fill="#e8463a" />
            <text x="20" y="40" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="20" fill="#fff">!</text>
          </g></g>
        </Room>
      )
      break
    case 'libreta':
      body = (
        <Room wall="#3e6a6a" id={id}>
          <rect x="120" y="80" width="220" height="290" rx="14" fill="#e6eef2" />
          <rect x="330" y="120" width="8" height="60" rx="4" fill="#aab" />
          <g transform="translate(150 110) rotate(-3)">
            <rect width="160" height="200" fill="#fff" />
            <rect x="60" y="-8" width="40" height="16" fill="#ffd982" opacity=".9" />
            <text x="80" y="30" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="18" fill="#2b1838">MIS PAGOS</text>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}><path d={`M16 ${56 + i * 28} h100`} stroke="#c9c2b4" strokeWidth="2" /><path d={`M126 ${48 + i * 28} l6 6 l12 -12`} stroke={i < 2 ? '#2f9a5b' : '#e8e0d0'} strokeWidth="4" fill="none" /></g>
            ))}
          </g>
          {me(530, 400, { mood: 'normal', pose: 'hold' })}
        </Room>
      )
      break
    default:
      body = outdoor(me(400))
  }

  return (
    <svg viewBox="0 0 800 450" className="block h-full w-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustración de la escena">
      {body}
    </svg>
  )
}
