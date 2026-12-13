# بروكسي الإنترنت — النشر على Render (مجاني)

## قبل ما تبدأ
حساب GitHub وحساب Render. الاتنين مجانيين، وريندر بتدخل بيه بحساب GitHub.

## الخطوات

1. اعمل حساب على github.com، وبعدين اضغط علامة **+** فوق على اليمين → **New repository** → اكتب الاسم `proxy` → اختار **Public** → **Create repository**.
2. جوه الريبو اضغط **Add file** → **Upload files** → اسحب **كل الملفات اللي جوه الفولدر** (مش الفولدر نفسه) → **Commit changes**.
3. افتح render.com → **Get Started** → **GitHub** → **Authorize Render**.
4. من لوحة ريندر اضغط **New +** → **Web Service** → اختار الريبو `proxy` → **Connect**.
5. سيب **Build Command** زي ما هي `npm install`، وخلي **Start Command** = `npm start`، واختار **Instance Type** = **Free**، وبعدين **Create Web Service**.

بعد دقيقة أو دقيقتين هيطلعلك لينك زي `https://proxy-xxxx.onrender.com`.

**الخطوة الأخيرة:** افتح `https://proxy-xxxx.onrender.com/qamar7x/` — الجزء `/qamar7x/` هو المفتاح. من غيره الموقع بيرجّع 404 ومش بيبان فيه أي حاجة.

**اللينك ده ميتنشرش وميتشاركش.** أي حد يعرفه يقدر يستخدم البروكسي.

## ملاحظات

- نسخة Node متظبطة جاهزة في ملف `.node-version` (22)، مش محتاج تختارها بنفسك.
- الخطة المجانية بتنام بعد 15 دقيقة من غير استخدام، وأول فتح بعد النوم بياخد حوالي دقيقة.
- لو مسحت الخدمة وعملتها من جديد، اللينك بيتغيّر.
- لو عايز تغيّر المسار السري من `qamar7x` لحاجة تانية، غيّره في مكانين: `SECRET` في `server.mjs`، و`prefix` في `public/uv/uv.config.js` (وكمان مسارات `handler/client/bundle/config/sw` اللي تحته).
- الملفات المطلوبة في الريبو: `package.json` و`package-lock.json` و`server.mjs` ومجلد `public` وملف `.node-version` و`README-AR.md`. أي ملف تاني مش لازم.
- لو ملف `.node-version` مش ظاهر بعد الرفع، مش مشكلة: ريندر بتستخدم Node 22 افتراضيًا.
