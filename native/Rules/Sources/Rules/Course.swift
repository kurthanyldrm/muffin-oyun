// The corridor as plain data. The same seed has to give the same corridor as 3d/src/sim.js, down to the last bit:
// keep the order of every random draw and of every multiplication. `check` compares the two.
import Foundation

public let LANE = 2.2, ROAD = 6.6, HALF = 3.3, DT = 1.0 / 60, COURSE = 20
public let JUMP = 11.2, GRAV = 31.0, STEPS: [Double] = [0, 3, 8, 15, 24], HOLD = 5.0, CLOSE_SIDE = 0.45, CLOSE = 0.28
public let ZOOM_NEED = 110, TOP = 1.35, RAMP = 2.8, CHASE = 4.0, CUT = 1.9

@inline(__always) func clamp(_ v: Double, _ a: Double, _ b: Double) -> Double { v < a ? a : v > b ? b : v }
@inline(__always) func clamp(_ v: Int, _ a: Int, _ b: Int) -> Int { v < a ? a : v > b ? b : v }
@inline(__always) func lerp(_ a: Double, _ b: Double, _ t: Double) -> Double { a + (b - a) * t }
// halves go up, also below zero
@inline(__always) func nearest(_ x: Double) -> Int { let f = x.rounded(.down); return Int(x - f >= 0.5 ? f + 1 : f) }

struct Rng {
    var s: UInt32
    init(_ seed: Int32) { s = UInt32(bitPattern: seed) }
    mutating func next() -> Double {
        s = s &+ 0x6D2B79F5
        var t = (s ^ (s >> 15)) &* (1 | s)
        t = (t &+ (t ^ (t >> 7)) &* (61 | t)) ^ t
        return Double(t ^ (t >> 14)) / 4294967296
    }
}
func mix(_ x: Int, _ y: Int) -> Int32 {
    let a = UInt32(truncatingIfNeeded: x), b = UInt32(truncatingIfNeeded: y)
    var h = (a ^ (b &+ 0x9E3779B9 &+ (a << 6) &+ (a >> 2))) &* 0x85EBCA6B
    h = (h ^ (h >> 13)) &* 0xC2B2AE35
    return Int32(bitPattern: h ^ (h >> 16))
}
func fall(_ x: Double) -> Double { var e = 1 - x / 1024; for _ in 0..<10 { e *= e }; return e } // e^-x

// a quick rise for the first minute, then on and on, slowly, until nobody can keep up
public func speedAt(_ d: Double) -> Double { 16 + 12.6 * (1 - fall(d / 800)) + clamp((d - 600) / 700, 0, 14) }
public func steep(_ d: Double) -> Double { clamp((d - 1500) / 4300, 0, 1) }
public func level(_ c: Double) -> Int { var l = 1; while l < 5 && c >= STEPS[l] { l += 1 }; return l }
public func strideAt(_ v: Double) -> Double { 3.3 + (v > 9 ? (v - 9) * 0.19 : 0) }

public enum Turn: String { case L, R }
public enum Kind: String {
    case plant, basket, rolls, water, cases, books, cushions, tray, towels, log, line, mini, slipper
    case magnet, shield, double, paws, robot
}
public enum Weapon: String { case slipper, pin, broom }
let BIG: [Kind] = [.plant, .basket, .rolls, .water, .cases], LOW: [Kind] = [.books, .cushions, .tray, .towels]
let POWERS: [Kind] = [.magnet, .shield, .double, .paws, .robot, .robot]
let WEAPONS: [(Weapon, Double)] = [(.slipper, 80), (.pin, 600), (.broom, 1200)]
enum Piece { case low, high, two, one, ride, mix, mini, zig, gap, alley, hop, ledge, slalom, minis, combo }
// no two stretches ask for the same: past 200 m each leans to one kind of piece
let MOODS: [[Piece]] = [[.ride, .alley, .hop, .hop, .ride], [.mini, .minis, .mini, .minis, .zig], [.two, .zig, .slalom], [.gap, .gap, .ledge, .hop], [.combo, .slalom, .minis]]

public final class Item {
    public let kind: Kind, lane: Int
    public var s: Double, jump = false, slide = false, wide = false, move = false, power = false
    public var s0 = 0.0, fly = 0.0, x0 = 0.0, sf = 0.0
    public var dead = false, past = false, touch = false, close = false
    init(_ k: Kind, _ l: Int, _ at: Double) { kind = k; lane = l; s = at }
}
public final class Block { // furniture to run on, from a to b in one lane
    public let lane: Int, a: Double, b: Double, ramp: Bool, style: Int
    public var close = false, rid = false
    init(lane: Int, a: Double, b: Double, ramp: Bool, style: Int) { self.lane = lane; self.a = a; self.b = b; self.ramp = ramp; self.style = style }
}
public final class Coin {
    public var s, x, y: Double, dead = false
    public let gold: Bool, line: Int
    init(s: Double, x: Double, y: Double, gold: Bool, line: Int) { self.s = s; self.x = x; self.y = y; self.gold = gold; self.line = line }
}
public struct Line { public var n: Int, got = 0, risk: Bool }
public final class Slot { public let s: Double, kind: Weapon; public var done = false; init(_ s: Double, _ k: Weapon) { self.s = s; kind = k } }

public final class Seg {
    public let i: Int, h: Int, start: Double, cells: Int, len: Double, look: Int32
    public var holes = Set<Int>(), items: [Item] = [], blocks: [Block] = [], coins: [Coin] = [], lines: [Line] = [], slots: [Slot] = []
    public var dirs: [Turn] = [], next: [Turn: Seg] = [:]

    public init(seed: Int, i: Int, h: Int, start: Double, single: Bool) {
        var g = Rng(mix(seed, i))
        func r() -> Double { g.next() }
        func rnd(_ a: Double, _ b: Double) -> Double { a + r() * (b - a) }
        func pick<T>(_ a: [T]) -> T { a[Int(r() * Double(a.count))] }
        let wide = i == 0 ? 74 : start < 900 ? rnd(60, 88) : rnd(74, 110) * max(1, speedAt(start) / 29)
        cells = nearest(wide / LANE); len = Double(cells) * LANE
        let both = r() < 0.35, side: Turn = r() < 0.5 ? .L : .R
        self.i = i; self.h = h; self.start = start; look = mix(seed, i + 7777)
        let mood = start > 200 ? MOODS[(i + Int(UInt32(bitPattern: mix(seed, 4242)) % 5)) % 5] : []
        dirs = h == 0 ? (both && !single ? [.L, .R] : [side]) : [h > 0 ? .R : .L]
        let len = self.len, ALL = [-1, 0, 1]

        @discardableResult func add(_ k: Kind, _ l: Int, _ s: Double) -> Item { let t = Item(k, l, s); items.append(t); return t }
        func big(_ l: Int, _ s: Double) { add(pick(BIG), l, s) }
        func low(_ l: Int, _ s: Double) { add(pick(LOW), l, s).jump = true }
        func log(_ s: Double) { let t = add(.log, 0, s); t.jump = true; t.wide = true }
        func rope(_ s: Double) { let t = add(.line, 0, s); t.slide = true; t.wide = true }
        func mini(_ l: Int, _ s: Double) { let t = add(.mini, l, s); t.jump = true; t.move = true; t.s0 = s }
        @discardableResult func sofa(_ lane: Int, _ a: Double, _ n: Double, _ ramp: Bool) -> Block { let b = Block(lane: lane, a: a, b: a + n * 2, ramp: ramp, style: Int(r() * 2)); blocks.append(b); return b }
        func put(_ p: [(Double, Int, Double)], gold: Bool = false, risk: Bool = false) {
            if p.isEmpty { return }
            let id = lines.count; lines.append(Line(n: p.count, risk: risk))
            for (j, q) in p.enumerated() { coins.append(Coin(s: q.0, x: Double(q.1) * LANE, y: 0.62 + q.2, gold: gold && j == p.count - 1, line: id)) }
        }
        func line(_ lane: Int, _ s: Double, _ n: Int, arc: Double = 0, up: Double = 0, gold: Bool = false, risk: Bool = false) {
            if n <= 0 { return }
            put((0..<n).map { j in let t = n > 1 ? Double(j) / Double(n - 1) : 0; return (s + Double(j) * 1.5, lane, arc * 4 * t * (1 - t) + up) }, gold: gold, risk: risk)
        }
        let v = speedAt(start), hard = clamp(start / 1700, 0, 1), tough = steep(start), beat = v * (lerp(1.0, 0.70, hard) - 0.32 * tough)
        // pillows run straight at the obstacle in lane a and only swerve to lane b at the last moment
        func dare(_ a: Int, _ b: Int, _ s: Double) {
            var p: [(Double, Int, Double)] = []; let turn = s - v * 0.33
            var q = turn - 4.5; while q <= turn { p.append((q, a, 0)); q += 1.5 }
            q = s - v * 0.08; while q < s + 4.6 { p.append((q, b, 0)); q += 1.5 }
            put(p, gold: true, risk: true)
        }
        var s = start < 20 ? 17 : max(10, v * 1.02), last: Piece? = nil, row = 0, done = 2.0, pf = 0
        let visit = start + len > 90 && r() < lerp(0.65, 0.9, hard) ? 1 + Int(r() * 2) : -1
        let again = visit > 0 && r() < tough * 1.4 ? visit + 2 : -1, turnEnd = len - v * 0.92
        while s < len - v * 0.42 {
            let at = start + s, risky = at > 250 && r() < 0.45, late = s > turnEnd
            var n = -9; if !late { n = row; row += 1 }
            if (n == visit || n == again) && at > 80 && s + v * 1.35 < turnEnd + v * 0.4 { // room for an attack
                let w = WEAPONS.filter { at > $0.1 }.map { $0.0 }, kind = pick(w)
                let duo = at > 1700 && kind != .slipper && s + v * 2.6 < turnEnd + v * 0.4 && r() < lerp(0.45, 0.85, tough)
                slots.append(Slot(max(0, s - v * 0.75), kind)); if duo { slots.append(Slot(s + v * 0.5, kind == .pin ? .broom : .pin)) }
                line(pick(ALL), s - v * 0.1, 5); s += v * (duo ? 2.6 : 1.35); done = s - 2; last = nil; continue
            }
            var pool: [Piece] = late ? [.low, .high] : [.low, .high, .two, .one, .ride]
            if !late {
                if at > 130 { pool += [.mix, .mini, .ride, .zig] }; if at > 150 && s > v * 1.35 { pool += [.gap, .gap] }
                if at > 220 { pool += [.alley, .hop, .two, .zig] }; if at > 300 && s > v * 1.35 { pool.append(.ledge) }
                if at > 450 { pool += [.slalom, .minis, .combo, .hop, .alley] }
                for k in mood where (k != .gap && k != .ledge) || s > v * 1.35 { pool.append(k) }
            }
            var t = pick(pool); if t == last { t = pick(pool) }; if t == last { t = pick(pool) }
            let f = pick(ALL.filter { $0 != pf }), others = ALL.filter { $0 != f }, beside = f == 0 ? pick([-1, 1]) : 0
            var e = s // f: the lane that works, e: where the piece ends
            let room = turnEnd + v * 0.35 - s
            if (t == .ride && room < 8) || (t == .alley && room < 10) || (t == .hop && room < 18) || (t == .slalom && room < v * 1.3) || (t == .zig && room < v * 0.7) || (t == .combo && room < v * 0.8) || (t == .ledge && room < 12) { t = pick([.low, .high, .two, .one]) }
            last = t
            if s - done > 7 && t != .gap && r() < 0.75 { line(f, done + 1.5, min(8, Int(((s - done - 5.5) / 1.5).rounded(.down)))) }
            switch t {
            case .low: log(s); line(f, s - 4.5, 7, arc: 1.7)
            case .high: rope(s); line(f, s - 3, 5)
            case .two: others.forEach { big($0, s) }; if risky { dare(beside, f, s) } else { line(f, s - 3, 5) }
            case .one:
                big(f, s); let o = pick(others); if risky { dare(f, beside, s) } else { line(o, s - 3, 5) }
                low(others.first { $0 != o }!, s)
            case .mix: big(others[0], s); low(others[1], s); low(f, s); line(f, s - 4.5, 7, arc: 1.7, gold: true)
            case .zig:
                let f2 = f == 0 ? pick([-1, 1]) : 0; others.forEach { big($0, s) }; e = s + v * (lerp(0.68, 0.58, hard) - 0.12 * tough)
                ALL.filter { $0 != f2 }.forEach { big($0, e) }; line(f, s - 2.5, 3); line(f2, e - 2.5, 4, gold: risky)
            case .gap:
                let c = nearest(s / LANE), n = at > 280 && r() < 0.45 ? 2 : 1
                for i in 0..<n { for j in 0..<3 { holes.insert((c + i) * 3 + j) } }
                line(f, (Double(c) + Double(n) / 2) * LANE - 4.5, 7, arc: 1.9); e = Double(c + n) * LANE
            case .ledge:
                let c = nearest(s / LANE), n = 3 + Int(r() * 3)
                for i in 0..<n { others.forEach { holes.insert((c + i) * 3 + $0 + 1) } }
                line(f, Double(c) * LANE, Int((Double(n) * LANE / 1.5).rounded(.down)), gold: true, risk: true); e = Double(c + n) * LANE
            case .mini: mini(f, s); low(pick(others), s); line(pick(others), s - 4, 5)
            case .minis: others.forEach { mini($0, s) }; line(f, s - 4, 6)
            case .combo: log(s); line(f, s - 4.5, 7, arc: 1.7); e = s + v * (0.82 - 0.14 * tough); rope(e); line(f, e - 2, 4, gold: true)
            case .ride: // up the ramp, along the top, off the end; the floor beside it is busy
                let n = Double(min(8, max(4, min(4 + Int(r() * 4), Int((room / 2).rounded(.down)))))), b = sofa(f, s, n, true)
                put([(s - 2.2, f, 0.35), (s - 1, f, 0.95)]); line(f, s + 0.6, Int(((n * 2 - 1) / 1.5).rounded(.down)), up: TOP, gold: true)
                if f == 0 { for (k, l) in others.enumerated() { low(l, s + n * (k > 0 ? 1.5 : 0.7)) } }
                else { big(0, s + n * 0.5); if n > 4 { big(-f, s + n * 1.6) } else { low(-f, s + n * 0.6) } }
                e = b.b
            case .alley: // two walls of furniture with something to clear in between
                let n = Double(min(7, max(4, Int((room / 2).rounded(.down))))), up = r() < 0.55 ? pick([-1, 1]) : 0
                for l in [-1, 1] { sofa(l, s, n, l == up) }
                if up != 0 { line(up, s + 0.6, Int(((n * 2 - 1) / 1.5).rounded(.down)), up: TOP, gold: true, risk: true) }
                low(0, s + n * 1.05); line(0, s + n * 1.05 - 4.5, 7, arc: 1.7); e = s + n * 2
            case .hop: // from one piece of furniture straight across to the next
                let f2 = f == 0 ? pick([-1, 1]) : 0, third = ALL.first { $0 != f && $0 != f2 }!
                sofa(f, s, 5, true); let b = sofa(f2, s + 6.5, 5, false)
                put([(s - 2.2, f, 0.35), (s - 1, f, 0.95), (s + 1, f, TOP), (s + 2.6, f, TOP), (s + 4.2, f, TOP), (s + 5.8, f, TOP), (s + 8, f2, TOP), (s + 9.6, f2, TOP), (s + 11.2, f2, TOP), (s + 12.8, f2, TOP), (s + 14.4, f2, TOP)], gold: true, risk: true)
                low(third, s + 8); e = b.b
            case .slalom: // one side lane stays clear for the careful; the gold snakes through the other two
                let safe = pick([-1, 1]), step = v * (0.64 - 0.14 * tough); var p: [(Double, Int, Double)] = []
                for j in 0..<3 { let odd = j % 2 == 1, J = Double(j); big(odd ? -safe : 0, s + J * step); for q in [-3, -1.5, 0, 1.5] { p.append((s + J * step + q, odd ? 0 : -safe, 0)) } }
                put(p, gold: true, risk: true); e = s + step * 2
            }
            if late { break }
            done = e + 2; pf = t == .zig || t == .hop || t == .slalom ? -9 : f
            if r() < 0.1 && at > 100 && e + beat * 0.5 < turnEnd { add(pick(POWERS), f, e + beat * 0.5).power = true }
            s = e + beat * rnd(1, 1.12)
        }
        coins = coins.filter { c in let ok = c.s <= len + HALF - 1; if !ok { lines[c.line].n -= 1 }; return ok }
    }
    public func hole(_ s: Double, _ x: Double) -> Bool { s >= 0 && s < len && holes.contains(Int(s / LANE) * 3 + clamp(nearest(x / LANE) + 1, 0, 2)) }
    public func block(_ s: Double, _ x: Double) -> Block? { let l = clamp(nearest(x / LANE), -1, 1); return blocks.first { $0.lane == l && s < $0.b && s >= $0.a - ($0.ramp ? RAMP : 0) } }
}
public func topAt(_ b: Block?, _ s: Double) -> Double { guard let b else { return 0 }; return s >= b.a ? TOP : TOP * (s - b.a + RAMP) / RAMP }
