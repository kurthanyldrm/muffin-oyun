# starts the built app in a simulator, sends it a save and a sample message, and takes pictures (runs on a Mac only)
set -x; t(){ perl -e 'alarm shift; exec @ARGV' "$@"; } # nothing may hang for ever
APP=ios/build/Build/Products/Debug-iphonesimulator/App.app; ID=com.ekursoft.muffin; mkdir -p pictures; HERE=$PWD
UD=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];l=[(k,x) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];l.sort(key=lambda q:q[0]);k=l[-1][0];p=[x for a,x in l if a==k];print((next((x for x in p if x['name'].endswith('Pro')),p[0]))['udid'])")
xcrun simctl boot "$UD"; t 420 xcrun simctl bootstatus "$UD" -b
export HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1
for f in wix/brew/applesimutils cameroncooke/axe/axe; do brew tap "${f%/*}" 2>&1 | tail -2; brew trust "${f%/*}" 2>&1 | tail -1; t 240 brew install "$f" 2>&1 | tail -2; done
t 240 xcrun simctl install "$UD" "$APP" || exit 1
t 90 applesimutils --byId "$UD" --bundle $ID --setPermissions "notifications=YES" || echo "no permission for messages"
# the system asks before one app may open another: say yes beforehand
t 60 xcrun simctl spawn "$UD" defaults write com.apple.launchservices.schemeapproval "com.apple.CoreSimulator.CoreSimulatorBridge-->muffin" -string $ID
pic(){ t 60 xcrun simctl io "$UD" screenshot "pictures/$1.png"; }
url(){ t 60 xcrun simctl openurl "$UD" "$1"; }
t 60 xcrun simctl launch --terminate-running-process --stdout="$HERE/pictures/out.txt" --stderr="$HERE/pictures/err.txt" "$UD" $ID || exit 1
sleep 25; pic 1-start
url "muffin://kayit/$(cat sample-save.txt)"; sleep 4; pic 2-arrived; sleep 22; pic 3-moved-in
# the sample message arrives while the phone is locked, where it stays to be photographed
url "muffin://dene"; sleep 2; t 40 axe button lock --udid "$UD"; sleep 3; pic 4-locked; for i in 1 2 3; do sleep 8; pic 5-message-$i; done; t 40 axe button lock --udid "$UD"; sleep 2; pic 5-message-woken; t 40 axe button home --udid "$UD"; sleep 2; pic 5-message-home
t 120 xcrun simctl spawn "$UD" log show --last 4m --style compact --predicate 'eventMessage CONTAINS "com.ekursoft.muffin" AND (subsystem == "com.apple.UserNotifications" OR process == "SpringBoard" OR process == "usernotificationsd")' | grep -iE "notif|deliver|present|sound|authoriz|alert" | cut -c1-330 | tail -60 > pictures/notes.txt
sleep 2; t 60 xcrun simctl launch "$UD" $ID; sleep 8; pic 6-back
# nobody is signed in to Game Center here, so the ranking has to say how to
url "muffin://siralama"; sleep 12; pic 6-ranking; t 60 xcrun simctl launch --terminate-running-process "$UD" $ID; sleep 14
t 40 axe tap -x 200 -y 822 --udid "$UD"; sleep 9; pic 7-run
xcrun simctl spawn "$UD" launchctl list | grep $ID || { echo "the app is not running any more"; exit 1; }
exit 0
