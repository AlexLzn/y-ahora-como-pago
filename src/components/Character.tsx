// Personajes dibujados en SVG. Origen en los pies (x=0, y=0); miden ~150 de alto.
import type { CharacterId, Mood } from '../game/types'

export interface Look {
  skin: string
  skinShade: string
  hair: string
  top: string
  topShade: string
  bottom: string
  shoe: string
  hat?: string
}

export const LOOKS: Record<CharacterId | 'ramiro' | 'chela' | 'vane' | 'chino' | 'chuy', Look> = {
  dani: { skin: '#c98d60', skinShade: '#a9704a', hair: '#2a1a12', top: '#13a5a0', topShade: '#0d7f7b', bottom: '#34518a', shoe: '#f4f1ea' },
  lupita: { skin: '#b97b4f', skinShade: '#97603b', hair: '#1c110b', top: '#e2337d', topShade: '#b62262', bottom: '#2e2a4a', shoe: '#2b2b2b' },
  beto: { skin: '#a96c44', skinShade: '#875333', hair: '#20140d', top: '#f6f2ea', topShade: '#d9d2c4', bottom: '#3d3f52', shoe: '#c8322a', hat: '#f4a11a' },
  ramiro: { skin: '#c08a62', skinShade: '#9b6a47', hair: '#d8d4cc', top: '#7a5a3a', topShade: '#5e4429', bottom: '#4a4038', shoe: '#2a1f18' },
  chela: { skin: '#b07a52', skinShade: '#8d5e3c', hair: '#3a2a22', top: '#f2b8c6', topShade: '#d991a4', bottom: '#4b6b8a', shoe: '#3a2a22' },
  vane: { skin: '#d39a6c', skinShade: '#b27a50', hair: '#5a2e1c', top: '#ffb000', topShade: '#d68f00', bottom: '#1f2a44', shoe: '#ffffff' },
  chino: { skin: '#b5825a', skinShade: '#93643f', hair: '#111', top: '#5b3fa8', topShade: '#452e85', bottom: '#222', shoe: '#eee' },
  chuy: { skin: '#c4916a', skinShade: '#a0704b', hair: '#6b6b6b', top: '#2f8f5b', topShade: '#226c44', bottom: '#2c2c3a', shoe: '#222' },
}

type Who = keyof typeof LOOKS

function Hair({ who, c }: { who: Who; c: string }) {
  switch (who) {
    case 'dani':
      return (
        <g fill={c}>
          {[[-22, -128], [-12, -136], [0, -139], [12, -136], [22, -128], [26, -116], [-26, -116]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={11} />
          ))}
        </g>
      )
    case 'lupita':
      return (
        <g fill={c}>
          <path d="M-26 -112 C-28 -140 28 -142 26 -112 C20 -126 -18 -128 -26 -112Z" />
          <path d="M20 -116 C34 -100 30 -80 24 -64 C20 -56 30 -50 26 -44 L20 -46 C22 -56 14 -64 18 -80 C22 -94 18 -104 14 -110Z" />
          <circle cx="23" cy="-44" r="4" fill="#ffb000" />
        </g>
      )
    case 'beto':
      return (
        <g>
          <path d="M-26 -112 C-26 -138 26 -138 26 -112 Z" fill={LOOKS.beto.hat} />
          <path d="M-4 -118 L40 -112 C40 -106 20 -106 -4 -110Z" fill="#d1850c" />
          <path d="M-26 -114 C-26 -118 -24 -120 -20 -120 L-20 -104 L-26 -100Z" fill={c} />
        </g>
      )
    case 'ramiro':
      return <path d="M-26 -108 C-30 -124 -18 -134 -8 -130 C0 -136 16 -134 24 -124 C28 -118 28 -110 26 -106 C20 -118 -20 -118 -26 -108Z" fill={c} />
    case 'chela':
      return (
        <g fill={c}>
          <path d="M-27 -108 C-30 -140 30 -140 27 -108 C20 -124 -20 -124 -27 -108Z" />
          <circle cx="0" cy="-140" r="11" />
        </g>
      )
    case 'vane':
      return <path d="M-28 -110 C-32 -142 32 -142 28 -110 L30 -78 C26 -82 22 -96 22 -108 C10 -122 -10 -122 -22 -108 C-22 -96 -26 -82 -30 -78Z" fill={c} />
    case 'chino':
      return <path d="M-26 -110 C-28 -132 -8 -142 4 -138 C18 -142 30 -130 26 -110 C18 -124 -16 -126 -26 -110Z" fill={c} />
    case 'chuy':
      return (
        <g fill={c}>
          <path d="M-27 -108 C-30 -138 30 -138 27 -108 C18 -122 -18 -122 -27 -108Z" />
          <rect x="-28" y="-122" width="56" height="7" rx="3" fill="#e2337d" />
        </g>
      )
  }
}

function Face({ mood, who }: { mood: Mood; who: Who }) {
  const ink = '#2a1512'
  const brows =
    mood === 'preocupado' || mood === 'estresado'
      ? <g stroke={ink} strokeWidth="3" strokeLinecap="round"><path d="M-15 -116 L-6 -113" /><path d="M15 -116 L6 -113" /></g>
      : <g stroke={ink} strokeWidth="3" strokeLinecap="round"><path d="M-15 -114 L-6 -115" /><path d="M15 -114 L6 -115" /></g>
  const mouth = {
    feliz: <path d="M-8 -94 Q0 -86 8 -94" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />,
    normal: <path d="M-6 -92 L6 -92" stroke={ink} strokeWidth="3" strokeLinecap="round" />,
    preocupado: <ellipse cx="0" cy="-91" rx="3.5" ry="4" fill={ink} />,
    estresado: <path d="M-9 -90 Q-5 -95 -1 -90 Q3 -85 7 -90" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />,
  }[mood]
  return (
    <g>
      {brows}
      <ellipse cx="-10" cy="-105" rx="3.4" ry="4.4" fill={ink} />
      <ellipse cx="10" cy="-105" rx="3.4" ry="4.4" fill={ink} />
      <circle cx="-9" cy="-106.5" r="1.2" fill="#fff" />
      <circle cx="11" cy="-106.5" r="1.2" fill="#fff" />
      {mouth}
      {mood === 'feliz' && <g fill="#e2337d" opacity=".25"><ellipse cx="-17" cy="-96" rx="5" ry="3" /><ellipse cx="17" cy="-96" rx="5" ry="3" /></g>}
      {mood === 'estresado' && <path d="M24 -122 C28 -114 30 -110 26 -106 C22 -110 22 -116 24 -122Z" fill="#7fd3f0" />}
      {who === 'ramiro' && <path d="M-10 -98 C-4 -102 4 -102 10 -98 C6 -94 -6 -94 -10 -98Z" fill="#d8d4cc" />}
    </g>
  )
}

export interface PersonProps {
  who: Who
  x: number
  y: number
  s?: number
  mood?: Mood
  flip?: boolean
  pose?: 'stand' | 'phone' | 'wave' | 'hold'
  className?: string
}

/** Persona completa con sombra, cuerpo, cabeza y expresión. */
export function Person({ who, x, y, s = 1, mood = 'normal', flip, pose = 'stand', className }: PersonProps) {
  const L = LOOKS[who]
  const skirt = who === 'chela' || who === 'vane'
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={className}>
      <ellipse cx="0" cy="2" rx="34" ry="7" fill="#000" opacity=".18" />
      {/* piernas */}
      <rect x="-15" y="-46" width="13" height="44" rx="5" fill={L.bottom} />
      <rect x="2" y="-46" width="13" height="44" rx="5" fill={L.bottom} />
      {skirt && <path d="M-22 -60 L22 -60 L28 -30 L-28 -30Z" fill={L.bottom} />}
      <rect x="-19" y="-6" width="19" height="8" rx="4" fill={L.shoe} />
      <rect x="1" y="-6" width="19" height="8" rx="4" fill={L.shoe} />
      {/* torso */}
      <path d="M-24 -80 C-24 -88 24 -88 24 -80 L22 -42 L-22 -42Z" fill={L.top} />
      <path d="M8 -86 C18 -86 24 -84 24 -80 L22 -42 L10 -42Z" fill={L.topShade} />
      {who === 'beto' && <rect x="-22" y="-66" width="44" height="6" fill="#13a5a0" />}
      {who === 'dani' && <path d="M-8 -84 L0 -74 L8 -84" stroke={L.topShade} strokeWidth="3" fill="none" />}
      {/* brazos */}
      {pose === 'wave' ? (
        <path d="M22 -80 L38 -102 L44 -128" stroke={L.top} strokeWidth="11" strokeLinecap="round" fill="none" />
      ) : pose === 'phone' || pose === 'hold' ? (
        <path d="M22 -80 L30 -58 L12 -60" stroke={L.top} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ) : (
        <path d="M22 -80 L28 -48" stroke={L.topShade} strokeWidth="11" strokeLinecap="round" />
      )}
      <path d="M-22 -80 L-28 -48" stroke={L.top} strokeWidth="11" strokeLinecap="round" />
      <circle cx="-28" cy="-46" r="6" fill={L.skin} />
      {pose === 'wave' ? <circle cx="44" cy="-130" r="6" fill={L.skin} /> : pose === 'stand' ? <circle cx="28" cy="-46" r="6" fill={L.skinShade} /> : <circle cx="12" cy="-60" r="6" fill={L.skin} />}
      {pose === 'phone' && <rect x="2" y="-76" width="13" height="22" rx="3" fill="#1d1d28" stroke="#888" strokeWidth="1" />}
      {pose === 'hold' && <rect x="0" y="-74" width="22" height="16" rx="2" fill="#fff" stroke="#c9c2b4" />}
      {/* cuello y cabeza */}
      <rect x="-6" y="-92" width="12" height="10" fill={L.skinShade} />
      <ellipse cx="0" cy="-108" rx="25" ry="26" fill={L.skin} />
      <path d="M12 -128 C24 -122 28 -108 22 -92 C18 -86 12 -84 6 -83 C16 -94 18 -112 12 -128Z" fill={L.skinShade} opacity=".55" />
      <ellipse cx="-25" cy="-104" rx="4" ry="6" fill={L.skin} />
      <ellipse cx="25" cy="-104" rx="4" ry="6" fill={L.skinShade} />
      <Hair who={who} c={L.hair} />
      <Face mood={mood} who={who} />
    </g>
  )
}
