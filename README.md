# SkriptedSMP Verification Bot & Website (by Z3TAR_De)

## طريقة التشغيل السريعة

1. **إعداد الديسكورد:**
   - أنشئ رتبة باسم `Verified` في سيرفرك وانسخ الـ ID حقها.
   - في إعدادات السيرفر -> `@everyone` -> اقفل صلاحية `View Channels`.
   - في روم `#verification` فقط: افتح `View Channels` لـ `@everyone` واقفل `Send Messages`.
   - في باقي الرومات: افتح `View Channels` لرتبة `Verified`.

2. **إعداد البوت من Discord Developer Portal:**
   - فعّل `SERVER MEMBERS INTENT` و `MESSAGE CONTENT INTENT` من تبويب **Bot**.
   - من تبويب **OAuth2 -> General** أضف رابط الاستضافة في **Redirects**:
     `https://your-domain.com/auth/callback`
   - ادعُ البوت لسيرفرك وتأكد أن رتبة البوت **أعلى** من رتبة `Verified`.

3. **تعبئة ملف `.env`:**
   - انسخ `.env.example` إلى `.env` وضع التوكن، الـ `CLIENT_ID`، الـ `CLIENT_SECRET`، الـ `GUILD_ID`، الـ `VERIFIED_ROLE_ID`، ورابط موقعك `PUBLIC_URL`.

4. **التشغيل:**
   ```bash
   npm install
   npm start
   ```
   ثم اكتب `!setupverify` في روم `#verification` عشان يرسل البوت الإمبد مع زر **Open Now**.
