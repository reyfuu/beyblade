export const ULTIMATE_SECONDS = 3;

export const effects = {
  comet: 'Melesat ke arah lawan dengan daya bentur ekstra.',
  drain: 'Mencuri spin lawan setiap kali terjadi benturan.',
  cyclone: 'Pusaran angin mendorong lawan yang mendekat.',
  shield: 'Mengurangi dorongan dan kehilangan spin saat terkena serangan.',
  orbit: 'Memulihkan spin sambil menahan pelambatan.',
  gravity: 'Memperlambat gerak lawan di sekitar Bey.',
  flame: 'Menguras spin lawan dalam radius dekat.',
  slash: 'Menerjang lawan dan menghasilkan kerusakan spin ekstra saat kontak.',
} as const;

export type Effect = keyof typeof effects;

export function ultimate(name: string, effect: Effect, color: string) {
  return { name, effect, color, description: effects[effect] };
}
