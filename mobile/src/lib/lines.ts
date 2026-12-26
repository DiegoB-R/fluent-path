export type Line = { who: 'W' | 'M' | null; text: string };

/** Separa un audio en oraciones y detecta quién habla (W: o M:). Las oraciones cortas evitan que el navegador corte la voz. */
export function toLines(text: string): Line[] {
  let who: Line['who'] = null;
  return text
    .split(/\n+/)
    .filter((x) => x.trim())
    .flatMap((raw) => {
      const m = raw.match(/^\s*([WM]):\s*/);
      who = m ? (m[1] as 'W' | 'M') : null;
      return raw
        .slice(m?.[0].length ?? 0)
        .replace(/([.!?]["”’]?)\s+/g, '$1\n')
        .split('\n')
        .filter((x) => x.trim())
        .map((t) => ({ who, text: t.trim() }));
    });
}

/** Transcripción para leer: Mujer y Hombre en vez de W y M. */
export const transcript = (text: string): string => text.replace(/^\s*W:\s*/gm, 'Mujer: ').replace(/^\s*M:\s*/gm, 'Hombre: ');
