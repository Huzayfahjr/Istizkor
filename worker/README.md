# Istizkor — AI server (Gemini)

GitHub Pages'dagi ilovada rasmdan so'z ajratish va misollar shu kichik server orqali ishlaydi. Server Cloudflare Workers'da bepul ishlaydi va so'rovlarni Google Gemini API'ga uzatadi. Gemini kaliti faqat serverda saqlanadi, ilovada ko'rinmaydi. Kirish kodini bilmagan odam serverdan foydalana olmaydi.

## 1. Gemini kalitini olish

1. https://aistudio.google.com/apikey sahifasini oching va Google hisobingiz bilan kiring.
2. **Create API key** tugmasini bosing va kalitni nusxalab oling.

Kalitni hech kimga bermang va ilova ichiga yozmang.

## 2. Cloudflare Worker yaratish

1. https://dash.cloudflare.com sahifasida bepul ro'yxatdan o'ting.
2. Chap menyudan **Workers & Pages** bo'limiga kiring va **Create** tugmasini bosing.
3. **Start with Hello World** ni tanlang. Nomiga `istizkor-ai` deb yozing va **Deploy** ni bosing.
4. **Edit code** ni bosing. Ichidagi hamma kodni o'chirib, o'rniga [worker.js](worker.js) faylining butun matnini joylang. Faylni GitHub'da ochib, **Raw** tugmasini bossangiz, nusxalash oson bo'ladi.
5. **Deploy** tugmasini bosing.

## 3. Kalit va kodni kiritish

Worker sahifasida **Settings → Variables and Secrets → Add** ga kiring. Ikkalasini ham **Secret** turida qo'shing:

| Nomi | Qiymati |
|---|---|
| `GEMINI_KEY` | 1-bosqichda olgan Gemini kalitingiz |
| `ACCESS_CODE` | O'zingiz o'ylab topgan parol, masalan `qalam-2026-xyz` |

Keyin **Deploy** yoki **Save** ni bosing.

## 4. Tekshirish

Worker manzilini oching. U taxminan shunday ko'rinadi: `https://istizkor-ai.<nomingiz>.workers.dev`. Sahifada `"configured":true` chiqsa, server tayyor.

## 5. Ilovaga ulash

Ilovada **Sozlamalar → AI server (Gemini)** bo'limini oching. Worker manzili va `ACCESS_CODE` ni kiriting, keyin **Ulash** ni bosing.

## Qo'shimcha sozlamalar (ixtiyoriy)

| O'zgaruvchi | Vazifasi |
|---|---|
| `ALLOWED_ORIGIN` | Serverga qaysi saytdan murojaat qilish mumkin. Standart qiymati: `https://huzayfahjr.github.io` |
| `MODELS_COMPLEX` | Rasm o'qish uchun modellar ro'yxati, vergul bilan ajratiladi |
| `MODELS_SIMPLE` | Misollar va tarjima uchun modellar ro'yxati |

Bir modelning bepul limiti tugasa, server ro'yxatdagi keyingi modelga o'zi o'tadi.

## Bilish kerak

- Bepul tarifda Gemini'ga yuborilgan matn va rasmlar Google mahsulotlarini yaxshilash uchun ishlatilishi mumkin. Shaxsiy ma'lumotli rasmlarni yubormang.
- Bepul limitlar vaqti-vaqti bilan o'zgaradi. Limit tugasa, ilova "keyinroq urinib ko'ring" deb ko'rsatadi.
- Gemini yoqmasa, Worker'ni o'chirib, ilova sozlamalaridan **Uzish** ni bossangiz kifoya.
