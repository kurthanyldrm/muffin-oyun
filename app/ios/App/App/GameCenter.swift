import Capacitor
import GameKit

// The ranking. Game Center keeps the scores; the game asks for them here and shows them in its own way (see native.js).
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "enter", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "submit", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "top", returnType: CAPPluginReturnPromise)
    ]

    private var waiting: [CAPPluginCall] = []
    private var sheet: UIViewController? // Apple's page for signing in, kept until somebody asks for it
    private var busy = false
    private var ask = false

    private func answer() {
        let me = GKLocalPlayer.local
        let result: PluginCallResultData = me.isAuthenticated ? ["on": true, "name": me.displayName] : ["on": false]
        waiting.forEach { $0.resolve(result) }
        waiting = []
    }

    // ask false: only if he is signed in already; true: Apple's page may come up
    @objc func enter(_ call: CAPPluginCall) {
        let wanted = call.getBool("ask") ?? false
        DispatchQueue.main.async {
            self.waiting.append(call)
            self.ask = wanted
            if GKLocalPlayer.local.isAuthenticated { return self.answer() }
            if wanted, let sheet = self.sheet {
                self.sheet = nil
                self.busy = true
                self.bridge?.viewController?.present(sheet, animated: true)
                return
            }
            if self.busy { return }
            self.busy = true
            GKLocalPlayer.local.authenticateHandler = { [weak self] sheet, _ in
                DispatchQueue.main.async {
                    guard let self = self else { return }
                    if let sheet = sheet {
                        if self.ask {
                            self.bridge?.viewController?.present(sheet, animated: true)
                            return
                        }
                        self.sheet = sheet
                    }
                    self.busy = false
                    self.answer()
                }
            }
        }
    }

    @objc func submit(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated, let board = call.getString("board"), let score = call.getInt("score") else {
            return call.reject("not signed in")
        }
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [board]) { error in
            if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
        }
    }

    // scope: "week" or "all". Everybody who plays, best first, and where he stands himself
    @objc func top(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated, let board = call.getString("board") else {
            return call.reject("not signed in")
        }
        let scope: GKLeaderboard.TimeScope = call.getString("scope") == "week" ? .week : .allTime
        let range = NSRange(location: 1, length: min(max(call.getInt("count") ?? 25, 1), 100))
        GKLeaderboard.loadLeaderboards(IDs: [board]) { boards, error in
            guard let found = boards?.first else {
                return call.reject(error?.localizedDescription ?? "no such board")
            }
            found.loadEntries(for: .global, timeScope: scope, range: range) { mine, entries, total, error in
                if let error = error { return call.reject(error.localizedDescription) }
                let me = GKLocalPlayer.local.gamePlayerID
                let line = { (entry: GKLeaderboard.Entry) -> JSObject in
                    ["rank": entry.rank, "score": entry.score, "name": entry.player.displayName, "me": entry.player.gamePlayerID == me]
                }
                var result: PluginCallResultData = ["list": (entries ?? []).map(line), "total": total]
                if let mine = mine { result["mine"] = line(mine) }
                call.resolve(result)
            }
        }
    }
}
