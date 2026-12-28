# starts the built app in a simulator, sends it a save and a sample message, and takes pictures (runs on a Mac only)
set -x; APP=ios/build/Build/Products/Debug-iphonesimulator/App.app; ID=com.ekursoft.muffin; mkdir -p pictures
ls -la "$APP" "$APP/public"
UD=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];l=[(k,x) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];l.sort(key=lambda q:q[0]);k=l[-1][0];p=[x for a,x in l if a==k];print((next((x for x in p if x['name'].endswith('Pro')),p[0]))['udid'])")
xcrun simctl boot "$UD"; xcrun simctl bootstatus "$UD" -b
brew tap wix/brew >/dev/null 2>&1; brew trust wix/brew >/dev/null 2>&1; brew install applesimutils >/dev/null 2>&1
xcrun simctl install "$UD" "$APP" || exit 1
applesimutils --byId "$UD" --bundle $ID --setPermissions "notifications=YES" || echo "no permission for messages"
(xcrun simctl spawn "$UD" log stream --level debug --predicate 'process == "App"' > pictures/log.txt 2>&1 &)
P=$(xcrun simctl launch "$UD" $ID); echo "$P" | grep -q "$ID" || exit 1
sleep 25; xcrun simctl io "$UD" screenshot pictures/1-start.png
xcrun simctl openurl "$UD" "muffin://kayit/$(cat sample-save.txt)"; sleep 25; xcrun simctl io "$UD" screenshot pictures/2-moved-in.png
xcrun simctl openurl "$UD" "muffin://dene"; sleep 2; xcrun simctl launch "$UD" com.apple.Preferences; sleep 7; xcrun simctl io "$UD" screenshot pictures/3-message.png
sleep 4; xcrun simctl launch "$UD" $ID; sleep 10; xcrun simctl io "$UD" screenshot pictures/4-back.png
xcrun simctl spawn "$UD" launchctl list | grep $ID || { echo "the app is not running any more"; exit 1; }
grep -iE "JS Eval error|⚡️  \[error\]|SyntaxError|TypeError" pictures/log.txt | head -20
exit 0
