import { buildIban, formatIban, maskIban, parseSaudiIban } from '../dist/index.js';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const input = $<HTMLInputElement>('iban');
const status = $('status');
const errors = $('errors');
const facts = $('facts');
const arabic = (value: string | number) =>
  String(value).replace(/[0-9]/g, (digit) => String.fromCodePoint(0x0660 + Number(digit)));

function render(): void {
  const info = parseSaudiIban(input.value);
  if (!info.valid) {
    status.textContent = info.errors.length > 0 && input.value.trim().length > 0 ? 'غير صالح' : 'اكتب الآيبان';
    status.className = 'status bad';
    errors.innerHTML = info.errors.map((reason) => `<li>${reason}</li>`).join('');
    facts.innerHTML = info.bankCode
      ? `<span class="fact">رمز البنك: <b>${info.bankCode}</b></span><span class="fact">مقنّع: <b dir="ltr">${maskIban(input.value)}</b></span>`
      : '';
    return;
  }

  status.textContent = 'آيبان صالح';
  status.className = 'status ok';
  errors.innerHTML = '';
  facts.innerHTML = [
    `<span class="fact">بالصيغة: <b dir="ltr">${formatIban(input.value)}</b></span>`,
    `<span class="fact">رمز البنك: <b>${info.bankCode}</b></span>`,
    `<span class="fact">أرقام التحقق: <b>${arabic(info.checkDigits!)}</b></span>`,
    `<span class="fact">رقم الحساب: <b dir="ltr">${info.accountNumber}</b></span>`,
    `<span class="fact">مقنّع: <b dir="ltr">${maskIban(input.value)}</b></span>`,
  ].join('');
}

$('sample').addEventListener('click', () => {
  const bban = String(Math.floor(Math.random() * 1e20)).padStart(20, '0');
  input.value = buildIban(bban);
  render();
});

input.addEventListener('input', render);
render();
