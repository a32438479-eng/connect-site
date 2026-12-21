# Connect

تطبيق تواصل اجتماعي بالعربية (واجهة ثابتة + Firebase).

## النشر
- GitHub: ارفع محتويات هذا المجلد إلى مستودع جديد (الملفات في الجذر مباشرة).
- Cloudflare Pages: Create project > Connect to Git > اختر المستودع.
  - Framework preset: None
  - Build command: (فارغ)
  - Build output directory: /

## إعدادات Firebase يدوياً
1. Authentication > Settings > Authorized domains: أضف نطاق Cloudflare (xxx.pages.dev) ونطاقك إن وُجد.
2. Firestore Database > Rules: انسخ محتوى firestore.rules والصقه ثم اضغط Publish.
   (القواعد لا تُنشر من Cloudflare، بل من Firebase.)
3. الإدارة: حساب الإيميل ishak@gmail.com فقط يملك صلاحيات لوحة الإدارة.
   يجب تفعيل الإيميل (Verify) من رسالة التفعيل قبل أن تظهر لوحة الإدارة.

## ملاحظة أمنية
مفتاح Firebase في app.js مفتاح عام للويب ولا يُعد سراً، لكن يُفضّل تقييده من
Google Cloud Console > APIs & Services > Credentials بالسماح للنطاقات فقط.
