# The iOS app

The same game as on the web, in a Capacitor shell (`ios/App`). What the shell adds is in `native.js`:

- messages while the game is shut, planned on the phone itself (`3d/src/remind.js` says when and what), no server
- a copy of the save outside the web view
- `muffin://kayit/<code>`: a save from the browser moves in; `muffin://c/<code>` (also `v`, `b`): a challenge or a visit; `muffin://siralama`: the ranking; `muffin://dene`: a sample message after 15 seconds (leave the app at once: nothing is shown while it is open)
- vibration and the share sheet of the phone

Everything is packed into the app and works without a connection. A new version of the game reaches the app with a new build.

## On a phone, from a Mac

Needs Node 22 and Xcode 26 or newer.

    cd app
    npm ci
    npm run sync
    npx cap open ios

In Xcode: App > Signing & Capabilities > pick the Team, choose the phone at the top, Run.

## To TestFlight, without a Mac

1. developer.apple.com > Identifiers > + > App IDs: `com.ekursoft.muffin`
2. App Store Connect > Apps > + New App, with that bundle ID
3. App Store Connect > Users and Access > Integrations > App Store Connect API > a team key with the role Admin. The .p8 file can be downloaded once
4. GitHub > Settings > Secrets and variables > Actions: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY` (the text of the .p8 file), `TEAM_ID`
5. Actions > TestFlight > Run workflow

## The ranking

`ios/App/App/GameCenter.swift` talks to Game Center, `3d/src/main.js` (`ranks`, `ranked`) shows it. It needs one leaderboard in App Store Connect > the app > Game Center: classic, ID `com.ekursoft.muffin.puan`, whole numbers, best score, high to low, named in Turkish. In TestFlight it works before it has been reviewed; for the App Store it has to be added to the version.

## Checks

- `python3 test.py` runs the packed game in a browser with stand-ins for the plugins
- `.github/workflows/ios.yml` builds the app on every change here, starts it in the simulator and keeps pictures (Actions > iOS app > pictures)
- `python3 art.py` makes the icon, the start picture and the meow of the messages from the game

## TestFlight (since 29 December 2026)
App Store Connect: "Muffin: Sanal Kedim", app 6853670634. Build 1.0 (2) is the first one uploaded. Internal group "Ekip" gets every build at once; external group "Arkadaşlar" gets a build only when it is added there, and the first one of a version goes through Beta App Review. The leaderboard `com.ekursoft.muffin.puan` ("En iyi koşu") exists. Every upload needs a higher `CURRENT_PROJECT_VERSION`; the project stands at the next free one.
