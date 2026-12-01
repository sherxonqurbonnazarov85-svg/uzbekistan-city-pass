UZBEKISTAN CITY PASS — SERVERLI MVP (DEPLOYGA TAYYOR)

Nimalar bor:
- UZ/EN/RU interfeys.
- Server API va SQLite ma'lumotlar bazasi.
- Pass yaratish va unikal kod berish.
- Har bir pass uchun alohida ommaviy URL: /p/UCP-...
- Hamkor QR skaneri: /scan (telefon kamerasi uchun HTTPS kerak).
- Server tomonda bir martalik foydalanishni tekshirish.
- Hamkor PIN orqali tekshiruv va statistik API.

MUHIM:
1) Bu loyiha serverga joylashtirilmaguncha ommaviy internet havolasi mavjud bo'lmaydi.
2) Render orqali deploy qilish mumkin. GitHub repo yarating, ushbu papka fayllarini yuklang, Render'da New > Blueprint tanlab render.yaml ni deploy qiling.
3) Render sozlamalarida BASE_URL ga Render bergan https://...onrender.com manzilini yozing. PARTNER_PIN ni o'zingiz biladigan kuchli PINga almashtiring.
4) Server ishga tushgach, saytingiz havolasi hammaga ochiladi. QR generatorga asosiy URLni kiritsangiz, skaner qilgan har kim saytni ochadi. Muayyan pass uchun esa /p/UCP-... URLni QR qiling.
5) QR kamerasi faqat HTTPS yoki localhost da ishlaydi.

XAVFSIZLIK VA CHEGARALAR:
- Bu MVP: pass yaratish demo, real to'lov ulanmagan.
- Hamkor PIN bitta umumiy PIN; haqiqiy ishga tushirishdan oldin individual hamkor akkauntlari, rollar, audit log va kuchli autentifikatsiya qo'shish kerak.
- Pass xarid qilingani to'lov bilan tasdiqlanmaydi. Hozirgi holatni haqiqiy pullik xizmat deb e'lon qilmang.
- Render SQLite uchun persistent disk sozlangan. Bepul hostingda doimiy disk/uyg'onish cheklovlari bo'lishi mumkin; real ishga tushirish uchun pullik persistent hosting yoki boshqariladigan DB tanlang.

LOCAL TEST:
Node.js 20+ o'rnating, terminalda papkada:
  npm install
  PARTNER_PIN='o'zingizning-pin' npm start
So'ng http://localhost:3000 ni oching.
