/* الموقع المستقل: الدخول بـ Google وApple وحفظ التقدم في Firebase.
   يعرض للتطبيق الواجهة نفسها التي يجدها داخل Claude ‏(claude.use)، فيبقى app.js واحدًا في المكانين. */
{
const cfg = window.TIKRAR || {};
if (!cfg.firebase?.apiKey || !cfg.firebase?.projectId) window.tikrarCloud = { missing: true };
else {
  firebase.initializeApp(cfg.firebase);
  const auth = firebase.auth(), db = firebase.firestore();
  if (cfg.emulator && location.hostname === 'localhost') { auth.useEmulator('http://localhost:9099', { disableWarnings: true }); db.useEmulator('localhost', 8080); }
  const ready = new Promise(res => { const stop = auth.onAuthStateChanged(u => { stop(); res(u); }, () => res(null)); });
  window.tikrarCloud = {
    ready, apple: !!cfg.apple, user: () => auth.currentUser,
    async signIn(kind) {
      const p = kind === 'apple' ? new firebase.auth.OAuthProvider('apple.com') : new firebase.auth.GoogleAuthProvider();
      if (kind === 'google') p.setCustomParameters({ prompt: 'select_account' }); // يتيح اختيار الحساب بعد الخروج
      auth.languageCode = document.documentElement.lang;
      return (await auth.signInWithPopup(p)).user;
    },
    signOut: () => auth.signOut(),
  };
  window.claude = {
    async use(name) {
      await ready; const u = auth.currentUser; if (!u) return null;
      return name === 'user' ? { id: async () => u.uid } : name === 'db' ? { doc: path => db.doc(path) } : null;
    },
  };
}
}
