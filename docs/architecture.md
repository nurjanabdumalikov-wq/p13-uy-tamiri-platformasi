# P13 — Uy ta’miri ustalarini topish platformasi (UstaTop)

## 1. Texnik topshiriq (TT)

- **Loyiha kodi:** P13
- **Talaba:** Abdumalikov Nurjan (`SWE-102A`)
- **Muammo:** Uy egasi bitta ta’mir ishini har bir ustaga qo‘ng‘iroq qilib qayta-qayta tushuntiradi; natijada narx, ish tarkibi va boshlash sanasini taqqoslash qiyinlashadi. Usta esa rasm va hajmni oldindan ko‘rmagani uchun aniq narx bera olmaydi.
- **Maqsad:** Bitta e’lon orqali bir nechta ustadan tuzilgan (narx, ish tarkibi, boshlash sanasi) takliflar yig‘ish, yonma-yon solishtirish va yagona ustani tanlab e’lonni yopish.
- **Birinchi reliz chegarasi:** Bitta xizmat toifasi — `Santexnika`.

### Foydalanuvchilar (Rollar)
1. **Mijoz (Uy egasi):** Muammo tavsifi, rasm, hudud va muddat bilan e’lon yaratadi, takliflarni solishtiradi, bittasini qabul qiladi, kelishilgan ishni va tarixini ko‘radi.
2. **Usta:** Ochiq e’lon va rasmni ko‘radi, narx + ish tarkibi + boshlash sanasi bilan taklif yuboradi, o‘z kabinetida kelishilgan ish holatini kuzatadi.

### Funksional talablar (F01–F06)
- **F01 · E’lon yaratish:** Tavsif, rasm, hudud, muddat va yagona toifa (`Santexnika`) tekshiriladi.
- **F02 · Ochiq e’lonlar ro‘yxati:** Ustalar ochiq e’lon tafsiloti va rasmini ko‘radi.
- **F03 · Taklif yuborish:** Narx (`> 0`), ish tarkibi va boshlash sanasi kiritiladi.
- **F04 · Yonma-yon solishtirish:** Barcha takliflar bitta jadval/kartada ko‘rsatiladi; eng tez boshlash va eng arzon taklif belgilanadi.
- **F05 · Qabul qilish va yopish:** Mijoz bitta taklifni tanlaganda e’lon `CLOSED` holatiga o‘tadi, qolgan takliflar `NOT_SELECTED` bo‘ladi.
- **F06 · Sinxron kabinet va ish tarixi:** Kelishilgan ish Mijoz va Usta kabinetlarida ko‘rinadi hamda `Ish tarixi`ga yoziladi.

### Biznes qoidalari va qabul mezonlari
- **B01 (`409 LISTING_CLOSED`):** Yopilgan e’longa yangi taklif yuborib bo‘lmaydi; aniq sabab va keyingi amal ko‘rsatiladi.
- **B02 (`409 LISTING_CLOSED`):** Bir e’londa faqat 1 ta g‘olib taklif qabul qilinadi.
- **B03 (`409 DUPLICATE_OFFER`):** Bir usta ayni e’longa qayta taklif yubora olmaydi.
- **AC01:** To‘g‘ri e’lon `201 CREATED` va `OPEN` holatida yaratiladi.
- **AC02:** Uch usta taklifi yonma-yon solishtirishda ko‘rinadi.
- **AC03:** Eng tez usta tanlanganda `200 OFFER_ACCEPTED` qaytadi, e’lon `CLOSED` bo‘ladi va ikkala kabinetda `AGREED` holati chiqadi.
- **AC04:** Yopilgan e’longa 4-chi usta taklifi `409 LISTING_CLOSED` bilan rad etiladi.
- **AC05:** Rad etilganda mavjud takliflar va ish tarixi o‘zgarmaydi.

## 2. Arxitektura tanlovi: Modulli monolit vs Mikroxizmatlar

| Mezon | Modulli monolit (Tanlandi) | Mikroxizmatlar |
|---|---|---|
| **Joriy etish murakkabligi** | Bitta repo va yagona API/HTTP jarayon; 1-reliz uchun tez va sodda | Har bir servis uchun alohida deploy, marshrutlash va konfiguratsiya kerak |
| **Ma’lumot almashinuvi va izchillik** | E’lon, taklif, qabul va tarix bitta tranzaksion xotira/bazada atomar yangilanadi | Tarmoq xatolari va e’lon yopilishida servislararo sinxronlash murakkablashadi |

**Tanlov asosi:** P13 MVP bir nechta bog‘liq holatni (e’lonni `CLOSED` qilish, g‘olibni `ACCEPTED` qilish, boshqalarni `NOT_SELECTED` qilish, `Ish tarixi`ga yozish) bitta atomar amalda bajarishi shart. Shuning uchun modulli monolit eng ishonchli va tejamkor tanlovdir.

## 3. Tizimning 4 qismi va komponentlar

1. **Frontend (`public/index.html`):** Brauzerda ishlaydigan interaktiv UI (Mijoz kabineti, Usta kabineti, Solishtirish, E’lon shakli).
2. **Backend (`src/server.mjs` + `src/domain/repairPlatform.mjs`):** HTTP marshrutlar va sof biznes-qoida moduli (`createListing`, `submitOffer`, `compareOffers`, `acceptOffer`, `getClientCabinet`, `getMasterCabinet`).
3. **Ma’lumotlar bazasi qatlami:** Hozirgi o‘quv relizida in-memory deterministik store (keyingi relizda SQLite/PostgreSQL jadval sxemasiga tayyor).
4. **Server va Hosting:** Statik demo va taqdimot — GitHub Pages; REST API va testlar — Node.js 20+ HTTP server.
