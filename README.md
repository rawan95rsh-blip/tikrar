# تشغيل موقع تكرار

## 1. مشروع Firebase (الحسابات والحفظ، على الخطة المجانية)
1. افتح https://console.firebase.google.com واضغط **Add project**، وسمِّه tikrar.
2. من القائمة: **Security ← Authentication**، ثم تبويب **Sign-in method**، فعّل **Google** واضغط **Save**.
3. من القائمة: **Databases & Storage ← Firestore**، ثم **Create database**، اختر موقعًا قريبًا و**Production mode**، ثم **Create**.
4. في Firestore افتح تبويب **Rules**، استبدل المكتوب كله بمحتوى الملف firestore.rules، وانشره.
5. في **Project settings** عند **Your apps** اضغط أيقونة الويب، وسجّل تطبيقًا باسم tikrar. تظهر لك قيم **firebaseConfig**: انسخها وأرسلها إلى Claude ليضعها في الموقع. هذه القيم ليست سرية.

## 2. النشر على GitHub Pages
1. افتح المجلد في Cursor، ومن Source Control اضغط **Publish Branch** واختر **public repository** باسم tikrar.
2. في GitHub: **Settings ← Pages**، انشر من الفرع main والمجلد root. الرابط: `https://اسم-حسابك.github.io/tikrar`
3. في Firebase: **Authentication ← Settings ← Authorized Domains ← Add Domain**، وأضف `اسم-حسابك.github.io`.

للتجربة على جهازك: `python3 -m http.server 5500` داخل المجلد، ثم http://localhost:5500 (وأضف localhost إلى Authorized Domains).

## 3. Apple (لديك العضوية، فنفعّله من البداية)
نفّذ هذا القسم بعد القسم 1، لأنه يحتاج معرّف مشروع Firebase (Project ID، تجده في Project settings).

كل ما يلي في https://developer.apple.com/account/resources ، ويلزم أن يكون دورك Account Holder أو Admin.

**أ. معرّف التطبيق (App ID)**
1. **Identifiers ← + ← App IDs ← Continue**، واترك النوع App ثم **Continue**.
2. الوصف: Tikrar. اختر **Explicit** واكتب معرّفًا فريدًا مثل `com.اسمك.tikrar` بحروف إنجليزية.
3. فعّل **Sign in with Apple**، ثم **Continue** ثم **Register**.

**ب. معرّف الموقع (Services ID)**
1. **Identifiers ← + ← Services IDs ← Continue**. الوصف: Tikrar، والمعرّف مثل `com.اسمك.tikrar.web`، ثم **Continue** ثم **Register**.
2. افتحه من القائمة، وفعّل **Sign in with Apple**، واضغط **Configure**.
3. اختر App ID الذي أنشأته. في **Website URLs** ضع النطاق `PROJECT_ID.firebaseapp.com`، ورابط العودة `https://PROJECT_ID.firebaseapp.com/__/auth/handler` (ضع معرّف مشروعك مكان PROJECT_ID).
4. **Done** ثم **Continue** ثم **Save**.

**ج. المفتاح الخاص**
1. **Keys ← +**، اكتب الاسم Tikrar، وفعّل **Sign in with Apple** واربطه بـ App ID نفسه، ثم **Continue** ثم **Confirm**.
2. اضغط **Download** ودوّن **Key ID**. الملف ينزل مرة واحدة فقط، فاحفظه في مكان آمن.

**د. في Firebase**
1. **Security ← Authentication ← Sign-in method ← Apple**: فعّله، وأدخل Services ID، وTeam ID (من صفحة العضوية)، وKey ID، ومحتوى ملف المفتاح، ثم احفظ.

**لا ترسل ملف المفتاح لأحد، ولا في المحادثة.** مكانه الوحيد لوحة Firebase.

المراجع: https://firebase.google.com/docs/auth/web/apple و https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web/
