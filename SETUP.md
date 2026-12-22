<div dir="rtl" align="right">

# إعداد ميزانيتي من الصفر

## 1. Firebase
1. أنشئ مشروعاً في [console.firebase.google.com](https://console.firebase.google.com) (الخطة المجانية Spark تكفي).
2. **Authentication ← Sign-in method:** فعّل Email/Password.
3. **Authentication ← Settings ← Authorized domains:** أضف نطاق الموقع (مثل `mizaniyati.github.io`).
4. **Firestore Database:** أنشئ قاعدة بيانات، ثم من **Rules** الصق محتوى `firestore.rules` واضغط Publish.
5. **Project settings ← Your apps ← Web app:** انسخ الإعدادات وضعها في `config.js`.

## 2. GitHub Pages
1. ارفع الملفات لمستودع باسم `<user>.github.io` أو أي مستودع.
2. **Settings ← Pages:** المصدر الفرع `main` والمجلد `/ (root)`.

## 3. التجربة محلياً
```sh
python3 -m http.server 8000
# ثم افتح http://localhost:8000
```
(`localhost` مسموح افتراضياً في Firebase.)

## 4. كل تحديث
```sh
sh bump.sh && git add -A && git commit -m "وصف التعديل" && git push
```

</div>

---

# Setting up Mizaniyati from scratch

## 1. Firebase
1. Create a project at [console.firebase.google.com](https://console.firebase.google.com) (the free Spark plan is enough).
2. **Authentication → Sign-in method:** enable Email/Password.
3. **Authentication → Settings → Authorized domains:** add the site's domain (for example `mizaniyati.github.io`).
4. **Firestore Database:** create a database, then paste `firestore.rules` into **Rules** and click Publish.
5. **Project settings → Your apps → Web app:** copy the config into `config.js`.

## 2. GitHub Pages
1. Push the files to a repository.
2. **Settings → Pages:** source branch `main`, folder `/ (root)`.

## 3. Run locally
```sh
python3 -m http.server 8000
# then open http://localhost:8000
```
(`localhost` is allowed in Firebase by default.)

## 4. Every update
```sh
sh bump.sh && git add -A && git commit -m "Describe the change" && git push
```
