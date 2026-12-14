# P13 — 2:30 daqiqalik yakuniy demo ssenariysi

## 00:00–00:30 · Muammo va 1-reliz chegarasi
- Uy egasi ta’mir uchun 3–5 ustaga alohida qo‘ng‘iroq qilib bir xil muammoni tushuntiradi.
- P13 **UstaTop** bitta `Santexnika` toifasida rasm, tavsif, hudud va muddat bilan yagona e’lon yaratish imkonini beradi.

## 00:30–01:30 · Qabul va rad etish holatlarini jonli ko‘rsatish
1. **3 taklifni solishtirish:** `Aziz Rahimov` e’loniga 3 usta (`Rustam` — 280 000 so‘m / 15-dekabr, `Jamshid` — 240 000 so‘m / 17-dekabr, `Bobur` — 350 000 so‘m / 16-dekabr) taklif beradi.
2. **Qabul holati:** Mijoz eng tez boshlay oladigan `Usta Rustam Karimov`ni tanlaydi → e’lon darhol `CLOSED` bo‘ladi, kelishuv Mijoz va Usta kabinetlarida hamda `Ish tarixi`da ko‘rinadi.
3. **Rad etish holati:** 4-chi usta `Sardor Bekov` yopilgan e’longa taklif yubormoqchi bo‘ladi → tizim `409 LISTING_CLOSED` sababli xabarini va keyingi amalni ko‘rsatadi.

## 01:30–02:30 · Avtomatik testlar, CI/CD va xulosa
- Terminalda `npm test` (T01–T04) va `npm run smoke` ishga tushiriladi.
- GitHub Actions (`CI` va `Deploy Pages`) yashil o‘tgani va agar test yiqilsa reliz to‘xtashi ko‘rsatiladi.
- Xulosa: README, PR #1 tarixi, rollback rejasi va jonli GitHub Pages havolasi taqdim etiladi.
