/**
 * Unified Numeric & Fraction Answer Parser for Ábaco Vivo & Ku Tutor
 *
 * Extracted out of problemGenerator.ts (~180 KB) so Ku Tutor and the Campus Shell
 * never bundle the full problem generator just to parse student input.
 *
 * Handles:
 * - Mixed numbers ("1 1/2" -> 1.5, "-2 3/4" -> -2.75)
 * - Simple fractions ("3/4" -> 0.75, rejecting malformed "/5" or "5/")
 * - Spanish thousands separators ("1.200" -> 1200, "1.200,50" -> 1200.5, "1 200" -> 1200)
 * - Decimals with dot or comma ("0.125" -> 0.125, "1,5" -> 1.5)
 * - Equation prefixes ("x = 5" -> 5) and trailing units ("25%", "12 €", "15 cm²")
 */

const UNIT_SUFFIX_RE =
  /(?:\s*(?:€|%|°|º|cm²|m²|km²|cm2|m2|km2|cm|mm|km|kg|ml|min|euros?|metros?|vasos?|l[áa]pices?|unidades?|[mgslh]))+$/i;

function normalizeSpanishNumberString(raw: string): string {
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return '';
  if (s.includes('.') && s.includes(',')) {
    const lastDot = s.lastIndexOf('.');
    const lastComma = s.lastIndexOf(',');
    if (lastComma > lastDot) {
      return s.replace(/\./g, '').replace(',', '.');
    }
    return s.replace(/,/g, '');
  }
  if (/^[+-]?[1-9]\d{0,2}(?:\.\d{3})+$/.test(s)) {
    return s.replace(/\./g, '');
  }
  return s.replace(',', '.');
}

export function parseNumericOrFraction(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/^[a-zA-Z]\s*=\s*/, '')
    .replace(UNIT_SUFFIX_RE, '')
    .trim();

  if (!cleaned) return null;

  // Mixed number: e.g. "1 1/2" or "-2 3/4" (MUST run before collapsing spaces!)
  const mixedMatch = cleaned.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedMatch) {
    const whole = Number(mixedMatch[1]);
    const num = Number(mixedMatch[2]);
    const den = Number(mixedMatch[3]);
    if (!Number.isFinite(whole) || !Number.isFinite(num) || !Number.isFinite(den) || den <= 0) {
      return null;
    }
    const sign = mixedMatch[1].startsWith('-') ? -1 : 1;
    return sign * (Math.abs(whole) + num / den);
  }

  // Strict simple fraction: rejects "/5" or "5/" (no empty numerator/denominator)
  if (cleaned.includes('/')) {
    const fracMatch = cleaned.match(
      /^([+-]?(?:\d+(?:[.,]\d+)?|\.\d+))\s*\/\s*([+-]?(?:\d+(?:[.,]\d+)?|\.\d+))$/
    );
    if (!fracMatch) return null;
    const num = Number(normalizeSpanishNumberString(fracMatch[1]));
    const den = Number(normalizeSpanishNumberString(fracMatch[2]));
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }

  // Space-separated thousands: e.g. "1 200" or "12 500,5"
  if (/^[+-]?[1-9]\d{0,2}(?:\s\d{3})+(?:[.,]\d+)?$/.test(cleaned)) {
    cleaned = cleaned.replace(/\s+/g, '');
  }

  const normalized = normalizeSpanishNumberString(cleaned);
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) return null;
  const val = Number(normalized);
  return Number.isFinite(val) ? val : null;
}
