import { useLocale } from '../contexts/LocaleContext'
import { isLook27 } from '../v27/look'
import DE from './de.json'
import DE27 from '../v27/de27.json'
import EN27 from '../v27/en27.json'

// The new site is written in English; German comes from de.json, keyed by the English text.
// Missing entries fall back to English. The 2027 look has its own wording on top of that:
// de27.json for German, en27.json where it rewrites a text shared with the current site.
const de = DE as Record<string, string>
const de27 = DE27 as Record<string, string>
const en27 = EN27 as Record<string, string>

// Keep the last two words together so no single word ends up alone on a line (Nico, 9 Oct).
// Only for real sentences (4+ words); short labels and buttons are left as they are.
const keepLastPair = (s: string) => (s.split(' ').length >= 4 && (!isLook27() || s.split(' ').slice(-2).join(' ').length < 19) ? s.replace(/ (\S+)\s*$/, '\u00a0$1') : s)

// €33.33 is written 33,33 € in German.
const german = (s: string) => s.replace(/€(\d+)[.,](\d\d)/g, '$1,$2\u00a0€').replace(/^(\d+)\.(\d)$/, '$1,$2').replace(/(\d) €/g, '$1\u00a0€')

const curly = (s: string) => s.replace(/'/g, '’')

export function useT() {
  const { language } = useLocale()
  const look = isLook27()
  return (en: string) => {
    if (language !== 'de') return keepLastPair(look ? curly(en27[en] || en) : en)
    return keepLastPair(look ? curly(german(de27[en] ?? de[en] ?? en)) : de[en] ?? en)
  }
}

/** An amount the way the language writes it (the German comma only in the 2027 look). */
export function useEur() {
  const { language } = useLocale()
  const de = language === 'de' && isLook27()
  return (n: string | number) => { const s = '€' + Number(n).toFixed(2); return de ? german(s) : s }
}
