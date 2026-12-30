export type SaudiIbanInfo = {
  valid: boolean;
  /** The two check digits, digits 3–4. */
  checkDigits: string | null;
  /** Digits 5–6: the SAMA bank code. */
  bankCode: string | null;
  /** Digits 7–24: the 18-digit account number. */
  accountNumber: string | null;
  /** Grouped in fours, the way banks print it. */
  formatted: string | null;
  /** What is wrong with the value, in Arabic. Empty means valid. */
  errors: string[];
};

const COUNTRY = 'SA';
const LENGTH = 24;
const BBAN_LENGTH = 20;

/** Uppercases, strips spaces and dashes, and turns Arabic-Indic digits into Latin ones. */
export function normalizeIban(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.codePointAt(0)! - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (digit) => String(digit.codePointAt(0)! - 0x06f0))
    .replace(/[\s\u200f\u200e-]/g, '')
    .toUpperCase();
}

/** ISO 13616 / ISO 7064 mod 97-10: two check digits for a 20-digit BBAN. */
export function computeCheckDigits(bban: string): string {
  const value = normalizeIban(bban);
  if (!/^\d{20}$/.test(value)) throw new RangeError('BBAN لازم يكون ٢٠ رقماً');
  const remainder = remainder97(`${value}${COUNTRY}00`);
  return String(98 - remainder).padStart(2, '0');
}

/** Builds a full IBAN from the 20-digit BBAN (bank code + account number). */
export function buildIban(bban: string): string {
  const value = normalizeIban(bban);
  return `${COUNTRY}${computeCheckDigits(value)}${value}`;
}

export function isValidSaudiIban(input: string): boolean {
  return parseSaudiIban(input).valid;
}

/**
 * Reads a Saudi IBAN: country, check digits, bank code and account number.
 *
 * It checks the length, the country letters, the digits, and the mod-97 check
 * digits — the standard's own arithmetic, not a guess. It does not say which
 * bank a code belongs to: SAMA does not publish a stable public table and the
 * tables in circulation contradict each other, so `bankCode` is returned as is.
 */
export function parseSaudiIban(input: string): SaudiIbanInfo {
  const iban = normalizeIban(input);
  const errors: string[] = [];

  if (iban.length === 0) {
    errors.push('اكتب الآيبان');
    return empty(errors);
  }
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) {
    errors.push('الآيبان لازم يبدأ بحرفين ثم رقمين ثم بقية الخانات');
    return empty(errors);
  }
  if (!iban.startsWith(COUNTRY)) {
    errors.push('الآيبان السعودي لازم يبدأ بـSA');
    return empty(errors);
  }
  if (iban.length !== LENGTH) {
    errors.push(`الآيبان السعودي ٢٤ خانة، والمدخل ${iban.length} خانة`);
    return empty(errors);
  }
  if (!/^\d{20}$/.test(iban.slice(4))) {
    errors.push('الـ٢٠ خانة اللي بعد SA لازم يكونوا أرقام');
    return empty(errors);
  }
  if (remainder97(`${iban.slice(4)}${iban.slice(0, 4)}`) !== 1) {
    errors.push('أرقام التحقق غلط — فيه رقم مكتوب بالغلط');
    return {
      ...empty(errors),
      checkDigits: iban.slice(2, 4),
      bankCode: iban.slice(4, 6),
      accountNumber: iban.slice(6),
      formatted: formatIban(iban),
    };
  }

  return {
    valid: true,
    checkDigits: iban.slice(2, 4),
    bankCode: iban.slice(4, 6),
    accountNumber: iban.slice(6),
    formatted: formatIban(iban),
    errors: [],
  };
}

/** Groups in fours: SA03 8000 0000 6080 1016 7519. */
export function formatIban(input: string): string {
  const iban = normalizeIban(input);
  return iban.replace(/(.{4})/g, '$1 ').trim();
}

/** Keeps the country and the last four digits. */
export function maskIban(input: string): string {
  const iban = normalizeIban(input);
  if (iban.length !== LENGTH) return iban;
  return `${iban.slice(0, 2)}${'*'.repeat(18)}${iban.slice(-4)}`;
}

function empty(errors: string[]): SaudiIbanInfo {
  return { valid: false, checkDigits: null, bankCode: null, accountNumber: null, formatted: null, errors };
}

/** mod 97 of an already-rearranged IBAN: letters become 10–35, computed in chunks. */
function remainder97(rearranged: string): number {
  let remainder = 0;
  for (const character of rearranged) {
    const chunk = /[A-Z]/.test(character) ? String(character.charCodeAt(0) - 55) : character;
    for (const digit of chunk) remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder;
}

export { BBAN_LENGTH, COUNTRY, LENGTH };
