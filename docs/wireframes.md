# P13 — Interfeys sxemalari (Wireframes W01–W06)

## Foydalanuvchi oqimi

`W01 (E’lon yaratish)` → `W02 (Usta taklifi)` → `W03 (Yonma-yon solishtirish)` → `W04 (Qabul va sinxron kabinetlar)` → `W06 (Ish tarixi)`  
Rad etish shoxi: `W04 (CLOSED e’lon)` → `W02/W05 (4-chi usta urinishi → 409 LISTING_CLOSED xabari)`

---

### W01 · Mijoz — Yangi e’lon yaratish
- Sarlavha: **Yangi ta’mir e’loni**
- Maydonlar: Xizmat toifasi (faqat `Santexnika` qulflangan), Muammo sarlavhasi, Tavsif, Muammo rasmi (tayyor namuna yoki fayl), Hudud (tuman/manzil), Kutilayotgan muddat.
- Asosiy tugma: **E’lonni joylash** → `OPEN` holatiga o‘tadi.

### W02 · Usta kabineti — Ochiq e’lon va taklif shakli
- Yuqori karta: Mijoz e’loni tafsilotlari (rasm, tavsif, hudud, muddat, holat badge).
- Taklif shakli: Narx (`so‘m`), Ish tarkibi (qisqa reja), Boshlash sanasi.
- Tugma: **Taklif yuborish**.

### W03 · Mijoz kabineti — Takliflarni yonma-yon solishtirish
- Uch ustunli karta panjarasi (`Usta Rustam`, `Usta Jamshid`, `Usta Bobur`).
- Har bir kartada: Usta ismi, reyting/tajriba, **Narx**, **Boshlash sanasi**, **Ish tarkibi**, avtomatik badge (`Eng tez boshlaydi`, `Eng arzon`).
- Har bir kartada CTA: **Ushbu ustani tanlash**.

### W04 · Qabul holati — Sinxron ikkala kabinet
- E’lon badge: **`YOPILGAN (CLOSED)`** — yangi takliflar qabul qilinmaydi.
- Yashil tasdiq banneri: *"Kelishuv tasdiqlandi: Usta Rustam Karimov tanlandi."*
- **Mijoz kabineti** va **Usta kabineti** bloklarida bir xil `KELISHILGAN (AGREED)` karta ko‘rinadi.

### W05 · Rad etish holati — Yopilgan e’longa taklif
- 4-chi usta (`Usta Sardor Bekov`) yopilgan `LST-101` e’loniga taklif bosganda qizil ogohlantirish chiqadi:
  - Kod: `409 · LISTING_CLOSED`
  - Sabab: *"Bu e’lon yopilgan: mijoz allaqachon usta tanlagan."*
  - Keyingi amal tugmasi: **Ochiq e’lonlarga o‘tish**.

### W06 · Ish tarixi
- O‘zgarmas yozuv: E’lon kodi, Xizmat, Mijoz, Tanlangan usta, Narx, Boshlash sanasi, Holat (`AGREED`).
