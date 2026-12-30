import { describe, expect, it } from 'vitest';
import {
  buildIban,
  computeCheckDigits,
  formatIban,
  isValidSaudiIban,
  maskIban,
  normalizeIban,
  parseSaudiIban,
} from '../src/index.js';

const EXAMPLE = 'SA0380000000608010167519';

describe('a known IBAN', () => {
  it('accepts the Saudi example from the IBAN standard tables', () => {
    const info = parseSaudiIban(EXAMPLE);
    expect(info.valid).toBe(true);
    expect(info.checkDigits).toBe('03');
    expect(info.bankCode).toBe('80');
    expect(info.accountNumber).toBe('000000608010167519');
    expect(info.errors).toEqual([]);
  });

  it('recomputes its own check digits', () => {
    expect(computeCheckDigits('80000000608010167519')).toBe('03');
    expect(buildIban('80000000608010167519')).toBe(EXAMPLE);
  });

  it('reads it with spaces, lowercase and Arabic-Indic digits', () => {
    expect(normalizeIban('sa03 8000 0000 6080 1016 7519')).toBe(EXAMPLE);
    const arabic = EXAMPLE.replace(/[0-9]/g, (digit) => String.fromCodePoint(0x0660 + Number(digit)));
    expect(isValidSaudiIban(arabic)).toBe(true);
  });
});

describe('rejections', () => {
  it('rejects a wrong check digit', () => {
    const broken = `${EXAMPLE.slice(0, 2)}04${EXAMPLE.slice(4)}`;
    const info = parseSaudiIban(broken);
    expect(info.valid).toBe(false);
    expect(info.errors.join(' ')).toContain('أرقام التحقق');
  });

  it('rejects a single changed digit anywhere in the account', () => {
    for (const index of [6, 10, 15, 20, 23]) {
      const digit = Number(EXAMPLE[index]);
      const changed = `${EXAMPLE.slice(0, index)}${(digit + 1) % 10}${EXAMPLE.slice(index + 1)}`;
      expect(isValidSaudiIban(changed)).toBe(false);
    }
  });

  it('rejects a short IBAN and a foreign one', () => {
    expect(parseSaudiIban('SA038000000060801016751').errors.join(' ')).toContain('٢٤ خانة');
    expect(parseSaudiIban('AE070331234567890123456').errors.join(' ')).toContain('SA');
  });

  it('rejects letters in the account part', () => {
    expect(parseSaudiIban('SA03800000006080101675AB').errors.join(' ')).toContain('أرقام');
  });

  it('asks for a value when the input is empty', () => {
    expect(parseSaudiIban('   ').errors).toContain('اكتب الآيبان');
  });
});

describe('round trip', () => {
  it('builds and validates 200 random BBANs', () => {
    for (let index = 0; index < 200; index += 1) {
      const bank = String(Math.floor(Math.random() * 100)).padStart(2, '0');
      const account = Array.from({ length: 18 }, () => Math.floor(Math.random() * 10)).join('');
      const iban = buildIban(`${bank}${account}`);
      const info = parseSaudiIban(iban);
      expect(info.valid).toBe(true);
      expect(info.bankCode).toBe(bank);
      expect(info.accountNumber).toBe(account);
    }
  });
});

describe('formatting', () => {
  it('groups in fours and masks all but the ends', () => {
    expect(formatIban(EXAMPLE)).toBe('SA03 8000 0000 6080 1016 7519');
    expect(maskIban(EXAMPLE)).toBe('SA******************7519');
  });
});
