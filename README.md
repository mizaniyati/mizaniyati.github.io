<p align="center">
  <img src="wallet-512.png" width="96" alt="Mizaniyati logo">
</p>

<h1 align="center">ميزانيتي · Mizaniyati</h1>

<p align="center">
  <a href="https://mizaniyati.github.io"><b>mizaniyati.github.io</b></a>
</p>

---

<div dir="rtl" align="right">

## عن الموقع

**ميزانيتي** موقع مجاني لتنظيم ميزانيتك الشهرية: كم يمكنك أن تصرف، وما التزاماتك، وأين ذهبت مصروفاتك.

### المزايا

- **المتاح للصرف كل شهر:** يُحسب مما تبقّى من راتب الشهر السابق بعد دفع الالتزامات، ويُدوَّر الباقي إلى الشهر التالي.
- **البنود الثابتة:** الراتب والأقساط والفواتير. علّم كل بند عند دفعه أو استلامه، ويُحفظ وقت ذلك.
- **سجل المصروفات والإيرادات:** بتصنيفات، وحدود شهرية لكل تصنيف تنبّهك عند الاقتراب منها.
- **صندوق الادخار والجمعية:** مع هدف، وسجل للإيداع والسحب، وجدول للأقساط.
- **ملخص سنوي** لكل سنة.
- **العربية والإنجليزية:** التبديل بينهما بضغطة واحدة.
- **الحماية:** حساب بالبريد الإلكتروني وكلمة سر، ورمز PIN اختياري، وزر لإخفاء المبالغ.
- **يعمل على الهاتف والحاسوب**، ويمكن إضافته إلى الشاشة الرئيسية كتطبيق.
- **النسخ الاحتياطي:** نزّل بياناتك كاملة في ملف، أو صدّر السجل إلى Excel.

### الخصوصية

بيانات كل مستخدم محفوظة في حسابه، ولا يستطيع أحد غيره الاطلاع عليها. ويمكنك حذف حسابك وكل بياناتك نهائياً في أي وقت من صفحة الحساب.

### هيكل الملفات

| الملف | المحتوى |
|---|---|
| `index.html` | هيكل الصفحة: الشاشات والنوافذ |
| `css/app.css` | كل التنسيق. الترتيب مهم: القواعد اللاحقة تغلب السابقة |
| `js/app.js` | منطق التطبيق: الحسابات، الشاشات، المزامنة مع Firebase، القفل |
| `js/i18n.js` | الترجمة إلى الإنجليزية، وأسماء الأشهر والأيام |
| `js/intro.js` | حركة الفتح: المحفظة والعملة وبطاقة الترحيب |
| `config.js` | إعدادات مشروع Firebase |
| `firestore.rules` | قواعد حماية قاعدة البيانات (تُنشر من لوحة Firebase) |
| `version.json` | رقم النسخة الحالية، يقارنه التطبيق ليحدّث نفسه |
| `bump.sh` | يعطي النسخة رقماً جديداً قبل كل رفع |
| `manifest.webmanifest`، `wallet-*.png`، `favicon.svg` | الأيقونات وإعداد الإضافة للشاشة الرئيسية |

قبل كل رفع شغّل `sh bump.sh`، فيتحدّث الموقع تلقائياً عند المستخدمين. خطوات الإعداد من الصفر في [SETUP.md](SETUP.md).

</div>

---

## About

**Mizaniyati** (Arabic for "my budget") is a free web app for planning your monthly budget: how much you can spend, what you owe, and where your money went.

### Features

- **Monthly spending money** comes from what's left of the previous month's salary after its commitments are paid. Anything left over carries to the next month.
- **Fixed items:** salary, installments and bills. Mark each one as paid or received, and the time is saved.
- **Expense and income log** with categories, plus monthly limits per category that warn you as you get close.
- **Savings fund and jamiya** (rotating savings group), with a goal, deposit and withdrawal history, and an installment schedule.
- **Yearly summary** for every year.
- **Arabic and English**, switched with one tap.
- **Security:** email and password sign-in, an optional PIN lock, and a button to hide amounts.
- **Works on phone and desktop**, and you can add it to your home screen like an app.
- **Backups:** download all your data as a file, or export the log to Excel.

### Privacy

Each user's data lives in their own account and only they can read it. You can delete your account and all its data at any time from the Account page.

### Built with

Plain HTML, CSS and JavaScript (no build step) on GitHub Pages, with Firebase Authentication and Cloud Firestore for accounts and data.

### Project structure

| File | Contents |
|---|---|
| `index.html` | Page markup: screens and dialogs |
| `css/app.css` | All styles. Order matters: later rules override earlier ones |
| `js/app.js` | App logic: calculations, screens, Firebase sync, PIN lock |
| `js/i18n.js` | English translations, month and day names |
| `js/intro.js` | Opening animation: wallet, coin and welcome card |
| `config.js` | Firebase project settings |
| `firestore.rules` | Database security rules (published from the Firebase console) |
| `version.json` | Current build number; the app compares it to update itself |
| `bump.sh` | Stamps a new build number before each release |
| `manifest.webmanifest`, `wallet-*.png`, `favicon.svg` | Icons and home-screen install settings |

Run `sh bump.sh` before every push so users get the update automatically. Setup from scratch: [SETUP.md](SETUP.md).

---

<p align="center">
  تصميم وتطوير <b>عارف اللبدي</b> · Designed &amp; built by <b>Aref Al-Labadi</b><br>
  © 2026 ميزانيتي · Mizaniyati
</p>
