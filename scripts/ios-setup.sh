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
F=ios/App/App/PrivacyInfo.xcprivacy
if [ ! -f "$F" ]; then
cat > "$F" <<'XP'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>NSPrivacyTracking</key><false/>
  <key>NSPrivacyTrackingDomains</key><array/>
  <key>NSPrivacyCollectedDataTypes</key><array>
    <dict><key>NSPrivacyCollectedDataType</key><string>NSPrivacyCollectedDataTypeEmailAddress</string><key>NSPrivacyCollectedDataTypeLinked</key><true/><key>NSPrivacyCollectedDataTypeTracking</key><false/><key>NSPrivacyCollectedDataTypePurposes</key><array><string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string></array></dict>
    <dict><key>NSPrivacyCollectedDataType</key><string>NSPrivacyCollectedDataTypePhoneNumber</string><key>NSPrivacyCollectedDataTypeLinked</key><true/><key>NSPrivacyCollectedDataTypeTracking</key><false/><key>NSPrivacyCollectedDataTypePurposes</key><array><string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string></array></dict>
    <dict><key>NSPrivacyCollectedDataType</key><string>NSPrivacyCollectedDataTypeName</string><key>NSPrivacyCollectedDataTypeLinked</key><true/><key>NSPrivacyCollectedDataTypeTracking</key><false/><key>NSPrivacyCollectedDataTypePurposes</key><array><string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string></array></dict>
    <dict><key>NSPrivacyCollectedDataType</key><string>NSPrivacyCollectedDataTypeUserID</string><key>NSPrivacyCollectedDataTypeLinked</key><true/><key>NSPrivacyCollectedDataTypeTracking</key><false/><key>NSPrivacyCollectedDataTypePurposes</key><array><string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string></array></dict>
    <dict><key>NSPrivacyCollectedDataType</key><string>NSPrivacyCollectedDataTypeProductInteraction</string><key>NSPrivacyCollectedDataTypeLinked</key><false/><key>NSPrivacyCollectedDataTypeTracking</key><false/><key>NSPrivacyCollectedDataTypePurposes</key><array><string>NSPrivacyCollectedDataTypePurposeAnalytics</string></array></dict>
    <dict><key>NSPrivacyCollectedDataType</key><string>NSPrivacyCollectedDataTypeOtherUserContent</string><key>NSPrivacyCollectedDataTypeLinked</key><false/><key>NSPrivacyCollectedDataTypeTracking</key><false/><key>NSPrivacyCollectedDataTypePurposes</key><array><string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string><string>NSPrivacyCollectedDataTypePurposeProductPersonalization</string></array></dict>
  </array>
  <key>NSPrivacyAccessedAPITypes</key><array>
    <dict><key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string><key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string></array></dict>
  </array>
</dict></plist>
XP
gem list -i xcodeproj >/dev/null 2>&1 || sudo gem install xcodeproj --no-document
ruby -e 'require "xcodeproj"; p=Xcodeproj::Project.open("ios/App/App.xcodeproj"); t=p.targets.find{|x| x.name=="App"}; g=p.main_group.find_subpath("App",true); r=g.files.find{|f| f.path=="PrivacyInfo.xcprivacy"} || g.new_reference("PrivacyInfo.xcprivacy"); t.resources_build_phase.add_file_reference(r,true); p.save'
fi
plutil -lint "$F"

echo ""
echo "✅ جاهز. يفتح Xcode الحين…"
npx cap open ios
