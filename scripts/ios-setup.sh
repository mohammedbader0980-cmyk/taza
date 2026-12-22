#!/bin/bash
# تجهيز نسخة الآيفون من QAtch على جهاز ماك، خطوة وحدة.
# التشغيل:  bash scripts/ios-setup.sh   (من داخل مجلد المشروع)
# بعدها يفتح Xcode تلقائيًا على المشروع.
set -e
cd "$(dirname "$0")/.."

command -v node >/dev/null || { echo "❌ لازم تثبّت Node.js أول (من nodejs.org، نسخة 22 أو أحدث)"; exit 1; }
command -v xcodebuild >/dev/null || { echo "❌ لازم Xcode مثبّت من App Store"; exit 1; }
echo "✓ Node $(node -v)"; xcodebuild -version | head -1

echo "▶ تثبيت المكتبات…"
npm install
echo "▶ تجهيز ملفات اللعبة…"
npm run build:web
[ -d ios ] || npx cap add ios
npm run assets -- --ios
npx cap sync ios

echo "▶ إعدادات التطبيق (اللغة، رابط الرجوع بعد تسجيل الدخول، التشفير)…"
P=ios/App/App/Info.plist
/usr/libexec/PlistBuddy -c "Set :CFBundleDevelopmentRegion ar" $P
if ! /usr/libexec/PlistBuddy -c "Print :CFBundleURLTypes:0:CFBundleURLSchemes:0" $P >/dev/null 2>&1; then
  /usr/libexec/PlistBuddy -c "Add :CFBundleURLTypes array" $P || true
  /usr/libexec/PlistBuddy -c "Add :CFBundleURLTypes:0 dict" $P
  /usr/libexec/PlistBuddy -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes array" $P
  /usr/libexec/PlistBuddy -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string com.qatchgame.app" $P
fi
/usr/libexec/PlistBuddy -c "Add :ITSAppUsesNonExemptEncryption bool false" $P 2>/dev/null || /usr/libexec/PlistBuddy -c "Set :ITSAppUsesNonExemptEncryption false" $P

echo "▶ ملف الخصوصية حق Apple…"
node scripts/ios-privacy.mjs
F=ios/App/App/PrivacyInfo.xcprivacy
plutil -lint "$F" ios/App/App.xcodeproj/project.pbxproj

echo ""
echo "✅ جاهز. يفتح Xcode الحين…"
npx cap open ios
