# تشغيل تطبيق ثَبِت

## 1. MongoDB وواجهة المزامنة محليًا
التقدم يبقى على الجهاز إذا تابعت بدون حساب. للمزامنة والقروبات شغّل MongoDB ثم الخادم:

```bash
brew services start mongodb-community
npm install
npm start
```

الخادم يعمل على `http://127.0.0.1:8787`. أنشئ حسابًا من شاشة الدخول واحفظ رمز الاستعادة.

مجموعة طلبات Postman موجودة في `postman/collections/tikrar-api`. البيئة المحلية: `postman/environments/local.environment.yaml`. بيئة Render: `postman/environments/render.environment.yaml`.

## 2. مراجعة البلاغات وحذف قروب مخالف
البلاغات تُحفظ في مجموعة `reports` ولا تظهر في التطبيق. راجعها من الطرفية بعد تشغيل MongoDB، أو من MongoDB Atlas ← Browse Collections.

محليًا:

```bash
mongosh tikrar --eval 'db.reports.find().sort({ at: -1 }).toArray()'
```

على Atlas: افتح المجموعة `tikrar` ثم `reports`. كل بلاغ فيه `by` صاحب البلاغ، و`kind` إما `group` أو `person`، و`target` معرّف القروب أو الشخص، و`name` الاسم الظاهر، و`at` وقت الخادم بالملي ثانية.

لحذف قروب مخالف بعد التأكد من `target`:

```bash
mongosh tikrar --eval '
const id = "ضع-معرّف-القروب";
db.members.deleteMany({ gid: id });
db.outs.deleteMany({ gid: id });
db.groups.deleteOne({ _id: id });
db.people.updateMany({ groups: id }, { $pull: { groups: id } });
db.reports.deleteMany({ target: id });
'
```

لا تضف مسارًا عامًا لحذف القروبات على الخادم. الحذف يتم من قاعدة البيانات فقط.

## 3. النشر على Render
الهاتف لا يصل إلى `127.0.0.1` على جهازك. انشر الواجهة وواجهة المزامنة على Render حتى يعمل التطبيق من الآيفون.

Render لا يستضيف MongoDB مجانًا. استخدم MongoDB Atlas للمجموعة المجانية، ثم اربطها بخدمة Render.

1. أنشئ حسابًا في https://www.mongodb.com/cloud/atlas وسجّل الدخول.
2. أنشئ مجموعة مجانية في منطقة قريبة، مثل Frankfurt.
3. أنشئ مستخدم قاعدة بيانات، واسمح بالاتصال من أي عنوان `0.0.0.0/0` لأن Render لا يعطي عنوانًا ثابتًا في الخطة المجانية.
4. انسخ رابط الاتصال `mongodb+srv://...` واحفظه. لا تضعه في ملفات المشروع.
5. بعد موافقتك تُرفع ملفات المشروع إلى GitHub. Render ينشر من المستودع.
6. أنشئ حسابًا في https://dashboard.render.com واربط GitHub.
7. **New ← Blueprint** واختر مستودع `tikrar`. الملف `render.yaml` ينشئ خدمة ويب باسم `tikrar` في Frankfurt.
8. عند طلب `MONGODB_URI` الصق رابط Atlas. لا تكتبه في GitHub.
9. بعد النشر يظهر رابط مثل `https://tikrar.onrender.com`. افتح `/health` ويجب أن ترى `{"ok":true}`.
10. لتطبيق iOS ضع الرابط في `config.js`:

```js
window.TIKRAR = {
  apiBase: 'https://tikrar.onrender.com',
};
```

ثم `npm run sync` وأعد بناء التطبيق. موقع Render نفسه لا يحتاج هذا التعديل لأن الواجهة والخادم على نفس العنوان.

الخطة المجانية في Render توقف الخدمة بعد 15 دقيقة بلا زيارات، وأول فتح بعدها قد يستغرق حوالي دقيقة. صفحات الخصوصية والدعم تصبح على رابط Render أيضًا:
- `https://tikrar.onrender.com/privacy.html`
- `https://tikrar.onrender.com/support.html`

## 4. النشر على GitHub Pages
GitHub Pages يعرض الواجهة فقط. المزامنة والقروبات تحتاج خادم Render أو الخادم المحلي. بدون الخادم يعمل التطبيق على الجهاز.

للتجربة على جهازك بدون مزامنة: `python3 -m http.server 5500` داخل المجلد، ثم http://localhost:5500.

## 5. Apple
كل ما يلي في https://developer.apple.com/account/resources ، ويلزم أن يكون دورك Account Holder أو Admin.

**معرّف التطبيق (App ID)**
1. **Identifiers ← + ← App IDs ← Continue**، واترك النوع App ثم **Continue**.
2. الوصف: Thabit. اختر **Explicit** واكتب `com.rawanalshatri.tikrar`.
3. **Continue** ثم **Register**.

## 6. تطبيق iOS وتوزيع Unlisted
التطبيق لا يظهر في البحث. يظهر فقط لمن معه الرابط المباشر، بعد موافقة آبل.

الاسم الظاهر: ثَبِت / Thabit. المعرّف: `com.rawanalshatri.tikrar`. الفريق في Xcode: Rawan ALshatri.

1. بعد نشر Render استخدم صفحتي الخصوصية والدعم على رابط الخدمة:
   - `https://tikrar.onrender.com/privacy.html`
   - `https://tikrar.onrender.com/support.html`
2. من مجلد المشروع: `npm run ios`. يفتح Xcode. اختر جهازك أو المحاكي واضغط Run للتجربة.
3. في Xcode: **Product ← Archive**، ثم **Distribute App ← App Store Connect**.
4. في App Store Connect أنشئ التطبيق بنفس المعرّف. الاسم الظاهر ثَبِت، والإنجليزي Thabit. ضع لقطات الشاشة، وصفًا، وسعرًا مجانيًا. في **App Review Information** اكتب أن التطبيق مخصّص للتوزيع Unlisted وليس للظهور في البحث.
5. أرسل النسخة للمراجعة. بعد إرسالها افتح https://developer.apple.com/contact/request/unlisted-app/ واطلب رابط Unlisted.
6. بعد الموافقة يتغيّر التوزيع إلى Unlisted، ويبقى الرابط هو رابط التطبيق. لا يظهر في البحث ولا في التصنيفات. أي شخص معه الرابط يستطيع تنزيله.
