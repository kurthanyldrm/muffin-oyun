// swift run check FILE : the runs of the web game once more, with the rules in Swift. Every number of every tick has to be the same
import Foundation
import Rules
struct Mark: Decodable { let n: Int, h: UInt32, v: [Double]; init(from d: Decoder) throws { var c = try d.unkeyedContainer(); n = try c.decode(Int.self); h = try c.decode(UInt32.self); v = try c.decode([Double].self) } }
struct Key: Decodable { let n: Int, a: String; init(from d: Decoder) throws { var c = try d.unkeyedContainer(); n = try c.decode(Int.self); a = try c.decode(String.self) } }
struct Run: Decodable { let seed: Int, fat: Int, single: Bool, start: Double, input: [Key], marks: [Mark], events: Int, last: [String] }
struct File: Decodable { let runs: [Run], segs: [UInt32] }
func add(_ h: UInt32, _ v: Double) -> UInt32 { let b = (v == 0 ? 0 : v).bitPattern; var h = h; for k in [UInt32(truncatingIfNeeded: b), UInt32(b >> 32)] { h = (h ^ k) &* 0x01000193; h = h ^ (h >> 15) }; return h }
let NAMES = ["s", "x", "y", "vy", "speed", "d", "score", "chain", "gap", "near", "ph", "lane", "pillows", "nears", "bumps", "slide", "zoom", "safe", "robot", "atk", "mode"]
func nums(_ P: Sim) -> [Double] { [P.s, P.x, P.y, P.vy, P.speed, P.d, P.score, P.chain, P.gap, P.near, P.ph, Double(P.lane), Double(P.pillows), Double(P.nears), Double(P.bumps), P.slide, P.zoom, P.safe, P.robot, P.atk?.rel ?? -99, P.mode == .run ? 1 : 0] }
let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
var bad = 0, ticks = 0
for (i, want) in file.segs.enumerated() {
    let g = Seg(seed: i * 31 + 1, i: i % 23, h: i % 3 - 1, start: Double(i) * 17.5, single: i % 2 == 0)
    var v: [Double] = [Double(g.cells), g.len, Double(g.look), Double(g.items.count), Double(g.coins.count), Double(g.blocks.count)] + g.holes.sorted().map(Double.init)
    for q in g.items { v += [Double(q.lane), q.s] }; for q in g.coins { v += [q.s, q.x, q.y, Double(q.line)] }; for q in g.blocks { v += [Double(q.lane), q.a, q.b, Double(q.style)] }; v += g.slots.map { $0.s }
    if v.reduce(UInt32(2166136261), add) != want { bad += 1; if bad < 6 { print("FAIL corridor", i, v.prefix(12)) } }
}
print("corridors \(file.segs.count), different \(bad)")
var wrong = 0; let t0 = Date()
runs: for r in file.runs {
    let P = Sim(seed: r.seed, single: r.single, start: r.start, fat: r.fat); if r.start > 0 { P.d = r.start }
    var events: [String] = [], h = UInt32(2166136261), k = 0; P.on = { e, _ in events.append(e.rawValue) }
    for m in r.marks {
        while P.n < m.n {
            while k < r.input.count && r.input[k].n == P.n { if r.input[k].a == "V" { P.revive() } else { P.input(Input(rawValue: r.input[k].a)!) }; k += 1 }
            P.tick(); ticks += 1; for v in nums(P) { h = add(h, v) }
        }
        if h != m.h { wrong += 1; if wrong < 8 { let v = nums(P); print("FAIL run", r.seed, "by tick", m.n, NAMES.indices.filter { v[$0] != m.v[$0] }.map { "\(NAMES[$0]) \(v[$0]) not \(m.v[$0])" }) }; continue runs }
    }
    if events.count != r.events || Array(events.suffix(3)) != r.last { wrong += 1; print("FAIL events", r.seed, events.count, r.events, events.suffix(3), r.last) }
}
print("runs \(file.runs.count), ticks \(ticks), different \(wrong), \(Int(Double(ticks) / Date().timeIntervalSince(t0))) ticks a second")
exit(bad + wrong > 0 ? 1 : 0)
