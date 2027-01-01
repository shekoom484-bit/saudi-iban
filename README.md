[![CI](https://github.com/shekoom484-bit/saudi-iban/actions/workflows/ci.yml/badge.svg)](https://github.com/shekoom484-bit/saudi-iban/actions/workflows/ci.yml)

# saudi-iban — التحقق من الآيبان السعودي

**English summary:** Validate and parse Saudi IBANs: 24 characters, SA + check digits + 2-digit bank code + 18-digit account number, checked with the standard's own mod-97 (ISO 13616 / ISO 7064) arithmetic. Zero dependencies, works in Node and the browser, accepts spaced, lowercase and Arabic-Indic input. 10 tests and a 500-number cross-check against an independent IBAN library with 0 disagreements. It does not map bank codes to bank names, because the public tables contradict each other — that limit is stated instead of guessed.

**أداة مباشرة في المتصفح:** https://shekoom484-bit.github.io/saudi-iban/

![الأداة](docs/screenshots/tool.png)

الهاتف: <img src="docs/screenshots/tool-phone.png" alt="الأداة على الهاتف" width="300">

---

## ليه الأداة دي

الآيبان السعودي بيتكتب في نماذج التحويل ورواتب وفواتير، والغلطة فيه (رقم واحد مقلوب) بتتحول لتحويل مرتجع أو فلوس في مكان غلط. الآيبان فيه رقمي تحقق محسوبين رياضياً، فالتأكد منهم مش تخمين: خوارزمية معيارية بسيطة بتكشف أي غلطة في رقم واحد أو تبديل بين رقمين متجاورين.

المكتبة دي:

- بتتحقق من الطول (٢٤ خانة) ورمز الدولة (SA) والأرقام، وبعدها mod-97.
- بتفكك الآيبان: أرقام التحقق، رمز البنك، رقم الحساب.
- بتبني آيبان من رقم الحساب، وبتعيد حساب أرقام التحقق.
- بتقبل مسافات وحروف صغيرة وأرقام عربية هندية.
- بتقنّع الآيبان للعرض (`SA******************7519`).
- صفر اعتماديات، ESM، وأنواع TypeScript.

## التركيب

```bash
npm install saudi-iban
```

## الاستخدام

```ts
import { isValidSaudiIban, parseSaudiIban, buildIban, computeCheckDigits, formatIban, maskIban } from 'saudi-iban';

isValidSaudiIban('SA0380000000608010167519'); // true

parseSaudiIban('SA03 8000 0000 6080 1016 7519');
// {
//   valid: true,
//   checkDigits: '03',
//   bankCode: '80',
//   accountNumber: '000000608010167519',
//   formatted: 'SA03 8000 0000 6080 1016 7519',
//   errors: []
// }

parseSaudiIban('SA0480000000608010167519').errors;
// ['أرقام التحقق غلط — فيه رقم مكتوب بالغلط']

computeCheckDigits('80000000608010167519'); // '03'
buildIban('80000000608010167519');          // 'SA0380000000608010167519'
formatIban('SA0380000000608010167519');     // 'SA03 8000 0000 6080 1016 7519'
maskIban('SA0380000000608010167519');       // 'SA******************7519'
```

## الواجهة

| الدالة | الوظيفة |
| --- | --- |
| `parseSaudiIban(input)` | كل الحقول + `errors` بالعربي |
| `isValidSaudiIban(input)` | `boolean` |
| `computeCheckDigits(bban)` | رقمي التحقق لرقم حساب ٢٠ خانة |
| `buildIban(bban)` | آيبان كامل من رقم الحساب |
| `formatIban(input)` | تجميع رباعيات |
| `maskIban(input)` | إخفاء كل حاجة ما عدا البداية وآخر ٤ أرقام |
| `normalizeIban(input)` | تحويل الأرقام العربية وحذف المسافات والشرطات وتوحيد الحروف |

## بنية الآيبان السعودي

| الخانات | المعنى |
| --- | --- |
| ١–٢ | `SA` |
| ٣–٤ | أرقام التحقق (mod-97) |
| ٥–٦ | رمز البنك عند ساما |
| ٧–٢٤ | رقم الحساب (١٨ خانة، بيتقدم بأصفار) |

## التحقق من الحساب

- **مثال معياري:** `SA0380000000608010167519` — المثال المنشور للسعودية في جداول صيغ الآيبان (Wikipedia، International Bank Account Number)، والتحقق منه بـmod-97 = ١، وأرقام التحقق المحسوبة من رقم الحساب بتطلع `03` زي ما هي.
- **مقارنة مع تطبيق مستقل:** ٥٠٠ آيبان مولّد قارنت نتيجته مع مكتبة `ibantools`: **صفر اختلاف**، وكذلك ٥٠٠ آيبان متلاعب فيه برقم واحد — الطرفان رفضوه.
- **اختبارات:** ١٠ اختبارات، منها بناء والتحقق من ٢٠٠ آيبان عشوائي، وتغيير رقم واحد في أي موضع.

```bash
npm test
```

## حد مهم: أسماء البنوك

الأداة **مش** بتحول رمز البنك لاسم بنك. ساما مش بتنشر جدول ثابت للرموز، والجداول المتداولة على النت بتتناقض في نسب الرموز (نفس الرمز منسوب لبنكين مختلفين في مصدرين). رمز البنك بيتعرض زي ما هو، والقرار في نسبه لبنك معين مش من شغل مكتبة.

كذلك: الآيبان الصالح حسابياً مش دليل إن الحساب موجود أو مفتوح أو إنه لصاحب معين. ده تحقق شكلي يكشف الغلط في الكتابة، مش تحقق من الحساب البنكي.

## اللي الذكاء الاصطناعي بناه، واللي لازم تكون قادر تشرحه

**بُني بالمحاكاة والمراجعة:** الكود، الاختبارات، صفحة الواجهة، والـREADME.

**لازم تكون قادر تشرحه بنفسك:**

1. **إن mod-97 بيتحسب بعد نقل أول ٤ خانات لآخر الآيبان**، وإن الحروف بتتحول لأرقام (A = 10 … Z = 35).
2. **إن أرقام التحقق = 98 − (الباقي)**، مش 97 ولا 100.
3. **إن الحساب لازم يتم على مراحل** (باقي صغير في كل خطوة) عشان الرقم الطويل ما يفقدش دقته في JavaScript.
4. **إن الـBBAN هنا ٢٠ خانة** (رمز بنك ٢ + حساب ١٨)، وده اللي بيميز الآيبان السعودي عن غيره في الطول والتقسيم.

## الترخيص

MIT
