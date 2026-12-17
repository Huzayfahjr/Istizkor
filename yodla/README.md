# Yodla English

Inglizcha–o'zbekcha so'z yodlash ilovasi. Istizkor'dan mustaqil: so'zlari, sozlamalari va internetsiz nusxasi alohida.

Manzil (`main`'ga qo'shilgandan keyin): https://huzayfahjr.github.io/Istizkor/yodla/

## Imkoniyatlar

- Kunlik dars: takrorlash vaqti kelgan va yangi so'zlar; oraliqlar 1, 3, 7, 16, 35 kun.
- 7 xil mashq: test, kartochka, eshitish, yozish, harf yig'ish, juftlash, gap to'ldirish.
- Mavzular: o'zingiz yaratasiz yoki 10 ta tayyor mavzudan (120 ta so'z) olasiz, har birini alohida yodlaysiz.
- Talaffuz: telefonning inglizcha ovozi. Yozish mashqida ilovaning o'z klaviaturasi.
- AI (ixtiyoriy): tarjima, misollar, mavzuga so'z tanlash va rasmdan so'z ajratish. Istizkor serveri ishlatiladi, sozlash: [worker/README.md](../worker/README.md).

## Fayllar

- `index.html` — butun ilova. Shu fayl claude.ai artifakti sifatida ham ishlaydi.
- `manifest.webmanifest`, `icons/` — telefonga o'rnatish uchun.
- `sw.js` — internetsiz ishlash. Ikonka yoki fayllar ro'yxati o'zgarsa, `VERSION` ni oshiring.

So'zlar faqat shu qurilmada (`localStorage`) saqlanadi. Ko'chirish uchun: Sozlamalar → Zaxira nusxa.
