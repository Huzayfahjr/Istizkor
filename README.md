# Istizkor — استذكار

Arabcha–o'zbekcha lug'at. *Istizkor* — darsni takrorlab, xotirada mustahkamlash.

Arabcha va o'zbekcha so'zlarni yodlash uchun telefonga mo'ljallangan ilova. Butun ilova bitta `index.html` faylidan iborat.

## Imkoniyatlar

- **Mavzular** — so'zlarni mavzularga ajratish, har bir mavzuni bir bosishda mashq qilish yoki bir nechta mavzuni birga mashq qilish.
- **6 xil mashq** — kartochka (ag'dariladigan), test, yozish, juftlash, gapni to'ldirish va aralash. Yo'nalish: arabchadan o'zbekchaga, o'zbekchadan arabchaga yoki aralash.
- **Takrorlash tizimi** — Leitner usuli: to'g'ri topilgan so'z 1, 3, 7, 14, 30 kundan keyin qaytadi, xato qilingani darhol qaytadi.
- **Lug'at** — qidiruv, saralash, ajratish (yulduzcha), bir nechta so'zni tanlab mavzuga ko'chirish yoki mashq qilish.
- **So'z qo'shish** — qo'lda, ro'yxat bilan yoki rasmdan (Claude arabcha yozuvni o'qib, tarjimasini yozadi).
- **Avtomatik misollar** — har bir so'zga Claude harakatli misol gaplar va qisqa izoh yozadi.
- **Klaviaturalar** — ilova ichidagi arabcha va o'zbekcha (lotin) klaviaturalar: bosilish ovozi, tebranish, bosilgan harf kattalashib chiqishi.
- **Kunduzgi / tungi rejim**, sozlamalar, zaxira nusxa (eksport / import).

## Ishlatish

Ilova claude.ai artifakti sifatida yaratilgan va u yerda to'liq ishlaydi: so'zlar claude.ai hisobingizda saqlanadi, rasmdan so'z ajratish va misollar Claude orqali ishlaydi.

Onlayn versiya: https://huzayfahjr.github.io/Istizkor/

**Telefonga ilova qilib o'rnatish:** saytni Chrome'da oching va «O'rnatish» tugmasini bosing (yoki ⋮ → «Ilovani o'rnatish»). Shundan keyin ilova bosh ekrandan, brauzer qatorisiz, to'liq ekranda ochiladi. Mashqlar va lug'at internetsiz ham ishlaydi.

GitHub Pages'da (yoki oddiy brauzerda) ilova shunday ishlaydi:

- so'zlar faqat shu brauzerda (`localStorage`) saqlanadi;
- rasmdan ajratish, avtomatik misollar va «to'ldirish» uchun o'z AI serveringizni ulash kerak. Bu Cloudflare Worker orqali bepul Gemini API bilan ishlaydi, sozlash yo'riqnomasi [worker/README.md](worker/README.md) faylida. Server ulanmagan bo'lsa, bu tugmalar ko'rinmaydi.

Boshqa qurilmaga ko'chirish uchun Lug'at → Zaxira nusxa orqali so'zlarni nusxalab, u yerda import qiling.

## Yodla English

Shu repodagi [yodla/](yodla/) papkasida inglizcha so'zlar uchun alohida ilova turadi.

## Texnik

- Bitta HTML fayl, kutubxonalarsiz; shriftlar: Inter va Noto Naskh Arabic (Google Fonts).
- Ranglar: `#f3701e` (to'q sariq), `#4b607f` (ko'kimtir-kulrang), `#e8d8c9` (bej).
