# P13 — Uy ta’miri ustalarini topish platformasi (UstaTop)

- **Talaba:** Abdumalikov Nurjan
- **Guruh:** SWE-102A
- **Fan:** DIK1305 — Dasturiy injiniringga kirish (Cyber University, 2026–2027)
- **O‘qituvchi:** Katta o‘qituvchi Ergashev Muhammadsodiq
- **Loyiha kodi:** P13
- **Demo versiya:** `v1.0.0`

## Jonli havolalar

- **Interaktiv mini-ilova (GitHub Pages):** https://nurjanabdumalikov-wq.github.io/p13-uy-tamiri-platformasi/
- **16 slaydli web taqdimot:** https://nurjanabdumalikov-wq.github.io/p13-uy-tamiri-platformasi/taqdimot.html
- **GitHub repozitoriy:** https://github.com/nurjanabdumalikov-wq/p13-uy-tamiri-platformasi

## Muammo va maqsad

Uy egasi (buyurtmachi) ta’mirlash ishini har bir ustaga alohida qo‘ng‘iroq qilib tushuntirish o‘rniga bitta e’lon orqali bir nechta aniq taklif olishni xohlaydi. Usta esa muammo rasmi, tavsifi, hududi va muddatini oldindan ko‘rib, narx, ish tarkibi hamda boshlash sanasi bilan aniq taklif yuboradi.

### Birinchi reliz chegarasi (MVP)
- **Bitta xizmat toifasi:** `Santexnika`
- **Mijoz oqimi:** Muammo tavsifi, rasm, hudud va muddat kiritib e’lon yaratadi → takliflarni yonma-yon solishtiradi → bittasini qabul qiladi.
- **Usta oqimi:** Ochiq e’lonlarni ko‘radi → narx, ish tarkibi va boshlash sanasi bilan taklif yuboradi.
- **Sinxron holat:** Qabul qilingan kelishuv Mijoz va Usta kabinetlarida ko‘rinadi hamda `Ish tarixi`ga yoziladi.

## Asosiy biznes qoidalari

1. **B01 — Yopilgan e’longa taklif rad etiladi (`409 LISTING_CLOSED`):** Mijoz bitta taklifni qabul qilishi bilan e’lon avtomatik `CLOSED` holatiga o‘tadi; yangi taklif yuborishga urinish sababli xabar va keyingi amal ko‘rsatmasi bilan rad etiladi.
2. **B02 — Yagona g‘olib (`409 LISTING_CLOSED`):** Bitta e’lon bo‘yicha faqat bitta taklif qabul qilinadi, qolgan takliflar `NOT_SELECTED` holatiga o‘tkaziladi.
3. **B03 — Takroriy taklif cheklovi (`409 DUPLICATE_OFFER`):** Bitta usta ayni bir e’longa qayta taklif yubora olmaydi.

## Namoyish ssenariysi (P13)

1. Mijoz `Aziz Rahimov` **Santexnika** toifasida *"Oshxona quvuri va sifon oqishini bartaraf etish"* e’lonini joylaydi.
2. Uch usta bir xil ishga turli taklif beradi:
   - `Usta Rustam Karimov` — `280 000 so'm`, boshlash: `2026-12-15` (**Eng tez boshlay oladi**)
   - `Usta Jamshid Alimov` — `240 000 so'm`, boshlash: `2026-12-17` (**Eng arzon**)
   - `Usta Bobur Toshmatov` — `350 000 so'm`, boshlash: `2026-12-16`
3. Mijoz eng tez boshlay oladigan usta (`Rustam Karimov`) taklifini tanlaydi.
4. E’lon yangi takliflar uchun yopiladi (`CLOSED`), kelishilgan ish holati ikkala kabinetda va ish tarixida ko‘rinadi.
5. 4-chi usta (`Usta Sardor Bekov`) yopilgan e’longa taklif yubormoqchi bo‘lganda tizim `409 LISTING_CLOSED` xabari bilan rad etadi.

## Ishga tushirish va sinov

Talab qilinadigan muhit: **Node.js 20+** (tashqi npm paketlar talab qilinmaydi).

```bash
# 1. Lokal server va interaktiv mini-ilovani ishga tushirish (http://localhost:3000)
npm start

# 2. Biznes qoidalari bo'yicha avtomatik testlarni ishga tushirish (T01-T04)
npm test

# 3. HTTP server smoke testini ishga tushirish
npm run smoke
```

## CI/CD va Rollback rejasi

- **CI (`.github/workflows/ci.yml`):** `main` branchiga har push va pull requestda `npm test` hamda `npm run smoke` avtomatik bajariladi.
- **CD (`.github/workflows/deploy-pages.yml`):** Avval `verify` jobida testlar tekshiriladi (yiqilsa reliz to‘xtaydi), so‘ngra `public/` katalogi GitHub Pages muhitiga joylanadi.
- **Rollback:** Muammo aniqlansa reliz to‘xtatiladi, oldingi barqaror tag/commitga (`git revert`) qaytiladi va smoke test bilan tekshiriladi.
