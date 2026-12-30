// The rules of the run, without drawing, sound or clock. One tick is 1/60 s. A twin of `Sim` in 3d/src/sim.js: same seed and same
// inputs, same run, bit by bit, so challenges and records mean the same in both. Do not "simplify" the order of anything in here.
import Foundation

public enum Input: String { case L, R, U, D }
public enum Mode { case run, dead }
public enum Event: String {
    case lane, side, slide, jump, smash, saved, off, bump, near, evade, line, up, down, wall, grab, die, tired, turn, `throw`, warn, gone
    case downstairs, paw, pant, graze, ride, drop, power, gap, pick, land, zoom
}
public struct Note { // what an event is about; most need nothing
    public var kind: Kind? = nil, weapon: Weapon? = nil, n = 0, dir = 0, turn: Turn? = nil, item: Item? = nil, coin: Coin? = nil, why = ""
}
public final class Attack { public let kind: Weapon; public var warn = 0.5, rel: Double, v: Double, hit = false
    init(_ k: Weapon) { kind = k; rel = k == .pin ? -6.9 : -5.6; v = k == .pin ? 7.2 : 6 } }

private func soft(_ rate: Double) -> Double { ((1 - exp(-rate / 60)) * 1e9 + 0.5).rounded(.down) / 1e9 }
private enum K { static let slow = soft(3), fast = soft(5), near = soft(3.2), far = soft(1.1), pull1 = soft(14), pull2 = soft(6), dead = soft(6), dgap = soft(4) }

public final class Sim {
    public let seed: Int, single: Bool, fat: Int
    public var on: ((Event, Note) -> Void)?
    public var mode = Mode.run, n = 0, log: [(Int, Input)] = [], queue: [Input] = []
    public var s = 3.0, x = 0.0, y = 0.0, vy = 0.0, lane = 0, slide = 0.0, d = 0.0, speed = 0.0, ph = 0.0, land = 0.0
    public var want: Turn?, turned: Turn?, near = 2.6, gap = 5.0, jumped = false, from = 0, turnT = 0.0, rides = 0, knock = 0.0, kdir = 0
    public var stun = 0.0, zoom = 0.0, fill = 0, magnet = 0.0, shield = false, double = 0.0, paws = 0.0, robot = 0.0, safe = 0.0, buf = 0.0
    public var pillows = 0, streak = 0, last = -9.0, time = 0.0, t = 0.0, dead = "", why = "", air = false, dive = false
    public var score = 0.0, chain = 0.0, hold = 0.0, maxMult = 1, nears = 0, lineCount = 0, evades = 0, row = 0, bumps = 0, tired = 0.0, sunk = 0
    public var atk: Attack?, revived = 0, old: Seg?, seg: Seg, at = (a: 0.0, b: 0.0, x: 0.0)
    var prep = 0.0, sink = 0.0, puffed = false, leap = false, landed = false, probe: Int?
    var hop = 1.0, side = 17.0, gather = 0.0, sag = 0.0, chase = CHASE

    public init(seed: Int, single: Bool = true, start: Double = 0, fat: Int = 0, first: Seg? = nil) {
        self.seed = seed; self.single = single; self.fat = clamp(fat, 0, 15)
        seg = first ?? Seg(seed: seed, i: 0, h: 0, start: start, single: single)
        weigh(0); grow()
    }
    // a heavy cat changes lanes slower, gathers herself before a jump, jumps lower, takes time to get down, and it gets worse on the way
    func weigh(_ d: Double) {
        let x = Double(fat) / 15, f = min(1.12, 1.35 * x / (1 + 0.35 * x) * (0.7 + clamp(d / 3600, 0, 1)))
        hop = 1 - 0.17 * f; side = 17 * (1 - 0.5 * f); gather = 0.09 * f; sag = 0.13 * f; chase = CHASE + 2 * f
    }
    public var mult: Int { level(chain) }
    func emit(_ e: Event, _ n: Note = Note()) { on?(e, n) }
    func grow() { let g = seg; for d in g.dirs where g.next[d] == nil { g.next[d] = Seg(seed: seed, i: g.i + 1, h: g.h + (d == .L ? 1 : -1), start: g.start + g.len + ROAD, single: single) } }
    public func hole(_ s: Double, _ x: Double) -> Bool { seg.hole(s, x) }
    public func input(_ a: Input) { if mode == .run { queue.append(a) } }

    // ---- chain: careful play fills it to x2, only nerve takes it further
    func link(_ n: Double, _ brave: Bool, _ what: Event) {
        if !brave && chain >= STEPS[2] - 1 { hold = HOLD; return }
        let m = mult; chain = min(30, chain + n); hold = HOLD; let up = mult; if up > maxMult { maxMult = up }
        emit(what, Note(n: Int(n))); if up > m { emit(.up, Note(n: up)) }
    }
    enum Way { case side, up, down }
    func mark(_ kind: Way) { // obstacles that were left until the very last moment
        let v = speed; if zoom > 0 || safe > 0 { return }
        for it in seg.items {
            if it.dead || it.power || it.fly > 0 { continue }
            let d = it.s - s; if d < 0.85 { continue }
            let c: Bool
            switch kind {
            case .side: c = !it.wide && it.lane == lane && !air && d < v * CLOSE_SIDE
            case .up: c = it.jump && (it.wide || it.lane == lane) && d < v * CLOSE
            case .down: c = it.slide && d < v * CLOSE + 0.85
            }
            if c { it.close = true }
        }
        if kind == .side && y < TOP - 0.45 { for b in seg.blocks { let d = b.a - s; if !b.ramp && b.lane == lane && d > 0.3 && d < v * CLOSE_SIDE { b.close = true } } }
        if kind == .up { let e = v * 0.12; if hole(s + e, x) && !hole(s, x) { leap = true } }
    }
    func act(_ a: Input) {
        log.append((n, a))
        switch a {
        case .L, .R:
            let g = seg, dd = s - (g.len + HALF), way: Turn = a == .L ? .L : .R
            if turnT > 0 && way == turned { return } // a second swipe meant for the corner just taken
            if g.dirs.contains(way) && dd > -(HALF + speed * 1.4) { want = way; if dd > -(HALF + speed * 0.9) || lane == (a == .L ? -1 : 1) { return } }
            let to = clamp(lane + (a == .L ? -1 : 1), -1, 1)
            if to != lane { mark(.side); from = lane; lane = to; emit(.lane, Note(dir: a == .L ? -1 : 1)) }
            else if knock <= 0 && zoom <= 0 && safe <= 0 { knock = 0.16; kdir = to; emit(.side, Note(dir: to)); hurt("side") } // shoulder into the wall
        case .U:
            if air { buf = 0.16 } else if gather > 0 { if prep <= 0 { prep = gather } } else { jump() }
        case .D:
            if air { vy = -20; dive = true } else { mark(.down); prep = 0; if slide <= 0 { sink = sag }; slide = 0.68 + sink; emit(.slide) }
        }
    }
    func jump() { mark(.up); vy = JUMP * hop * (paws > 0 ? 1.28 : 1); air = true; jumped = true; slide = 0; emit(.jump) }
    public var under: Bool { slide > 0 && sink <= 0 }
    func smash(_ it: Item, _ by: String) { if it.dead { return }; it.dead = true; emit(.smash, Note(item: it, why: by)) }
    // A trip brings her in for CHASE seconds; a second one in that time ends the run
    func hurt(_ what: String) {
        if shield { shield = false; emit(.saved); return }
        if robot > 0 { robot = 0; safe = 1.1; emit(.off, Note(n: 1)); return }
        bumps += 1; row = 0; let had = mult; chain = 0; hold = 0; emit(.bump, Note(n: had, why: what))
        if near > 0 { return die("lady", what) }
        near = chase + 3 * steep(d); stun = 0.45; streak = 0
    }
    func bonk() { // the end wall: a stumble, then round the corner on the nearer side
        let g = seg; s = g.len + 2 * HALF - 0.35; want = nil; emit(.wall); hurt("corner"); if mode != .run { return }
        speed *= 0.35; s = g.len + HALF; turn(g.dirs.count > 1 ? (x > 0 ? .R : .L) : g.dirs[0])
    }
    var guarded: Bool { shield || robot > 0 }
    func slip() {
        if (near > 0 || !jumped) && !guarded { return die("fall", "hole") }
        hurt("hole"); leap = false; sunk = 0; jumped = true; y = 0; vy = 9; air = true; safe = 0.7; emit(.grab)
    }
    func pit() -> (a: Double, b: Double, x: Double) {
        let g = seg, col = clamp(nearest(x / LANE) + 1, 0, 2); func has(_ i: Int, _ j: Int) -> Bool { g.holes.contains(i * 3 + j) }
        var i = Int((s / LANE).rounded(.down)), j = col
        if !has(i, j) { if has(i - 1, j) { i -= 1 } else if has(i + 1, j) { i += 1 } else { for k in 0...2 where has(i, k) || has(i - 1, k) { j = k; if !has(i, k) { i -= 1 }; break } } }
        var a = i, b = i + 1; while has(a - 1, j) { a -= 1 }; while has(b, j) { b += 1 }
        return (Double(a) * LANE, Double(b) * LANE, Double(j - 1) * LANE)
    }
    // protection never runs out over a hole, at a corner or right in front of something
    func clear() -> Bool {
        let g = seg, v = speed; if s - (g.len + HALF) > -(HALF + v * 0.55) || s < 0 { return false }
        var q = -0.6; while q < v * 0.6 { if hole(s + q, x) || hole(s + q, Double(lane) * LANE) { return false }; q += 0.7 }
        if g.blocks.contains(where: { !$0.ramp && $0.lane == lane && $0.b > s && $0.a < s + v * 0.5 }) { return false }
        return !g.items.contains { !$0.dead && !$0.power && $0.s > s - 1 && $0.s < s + v * 0.5 && ($0.wide || $0.lane == lane) }
    }
    func die(_ how: String, _ what: String) { mode = .dead; dead = how; why = what; t = 0; if how == "fall" { vy = min(vy, -1); at = pit() }; emit(.die, Note(why: how)) }
    func evade() { evades += 1; row += 1; link(2, true, .evade); if row >= 3 { row = 0; tired = 8; emit(.tired) } }
    func turn(_ d: Turn) {
        let a = seg, b = a.next[d]!, dd = s - (a.len + HALF); old = a; seg = b; want = nil; atk = nil
        s = dd - HALF; lane = 0; turnT = 0.4; turned = d; knock = 0; grow(); emit(.turn, Note(turn: d))
    }
    // ---- her attacks. The place comes from the course, the lane from where the player is
    func attack() {
        let g = seg
        for q in g.slots {
            if q.done || s < q.s { continue }
            q.done = true; if zoom > 0 || safe > 0 || tired > 0 || s > q.s + 3 { continue }
            if q.kind == .slipper {
                let it = Item(.slipper, lane, s + speed * 1.75); it.jump = true; it.fly = 1; it.x0 = x; it.sf = s - min(gap, 7)
                g.items.append(it); emit(.throw, Note(item: it))
            } else { atk = Attack(q.kind); emit(.warn, Note(weapon: q.kind)) }
        }
        guard let a = atk else { return }
        if a.warn > 0 { a.warn -= DT; return }
        if a.hit { a.v = min(16, a.v + 22 * DT) }
        a.rel += a.v * DT; let s = self.s + a.rel
        if !a.hit && a.rel > -0.45 {
            let ok = a.kind == .pin ? y > 0.35 : under
            if zoom > 0 || safe > 0 { a.hit = true }
            else if ok { if a.rel > 0.45 || a.kind == .broom { a.hit = true; evade() } }
            else { a.hit = true; hurt(a.kind.rawValue); if mode != .run { return } }
        }
        if a.kind == .pin && a.hit { for it in g.items where !it.dead && !it.power && !it.slide && !(it.fly > 0) && abs(it.s - s) < 0.9 { smash(it, "pin") } }
        if a.rel > 26 || a.kind == .pin && a.rel > 0 && g.blocks.contains(where: { abs($0.a - RAMP - s) < 0.8 }) || s > g.len + HALF || (a.kind == .pin && s > 0 && hole(s, 0) && hole(s, LANE) && hole(s, -LANE)) { emit(.gone, Note(weapon: a.kind)); atk = nil }
    }
    private func run(_ k: ReferenceWritableKeyPath<Sim, Double>, held: Bool = false, off: Bool = false) {
        guard self[keyPath: k] > 0 else { return }
        self[keyPath: k] = max(0, self[keyPath: k] - DT); if self[keyPath: k] != 0 { return }
        if held && !clear() { self[keyPath: k] = DT } else if off { emit(.off) }
    }
    public func tick() {
        n += 1; time += DT
        if mode == .dead {
            t += DT
            if dead == "lady" { speed -= speed * K.dead; gap += (1.5 - gap) * K.dgap }
            else { let q = at; vy -= GRAV * DT * 0.8; y = max(-3.25, y + vy * DT); speed -= speed * K.dead; s = clamp(s + speed * DT * 0.4, q.a + 0.75, q.b - 0.75); x += (q.x - x) * K.dead; if y == -3.25 && !landed { landed = true; emit(.downstairs) } }
            return
        }
        while !queue.isEmpty { act(queue.removeFirst()) }
        let g = seg, wild = zoom > 0 || safe > 0, pace = speedAt(d)
        let target = (zoom > 0 ? min(pace * 1.5, pace + 13) : robot > 0 ? pace * 1.1 : pace) * (stun > 0 ? 0.62 : 1) * (want != nil && s - (g.len + HALF) > -7 || old != nil && s < 3 ? 0.94 : 1)
        speed += (target - speed) * (speed < 8 ? K.slow : K.fast)
        run(\.zoom, held: true); run(\.safe, held: true); run(\.stun); run(\.near); run(\.magnet); run(\.double); run(\.paws); run(\.robot, held: true, off: true); run(\.buf); run(\.tired)
        if chain > 0 { hold -= DT; if hold <= 0 { let m = mult; chain = m > 1 ? STEPS[m - 1] - 1 : 0; if m > 1 { chain = max(chain, m > 2 ? STEPS[m - 2] : 0); emit(.down, Note(n: mult)) }; hold = HOLD } }
        let step = speed * DT; s += step; d += step; score += step * Double(mult) * (double > 0 ? 2 : 1)
        do { let L = strideAt(speed), b = ph.truncatingRemainder(dividingBy: 1), a = b + step / L; ph += step / L; if !air && (b < 0.02 && a >= 0.02 || b < 0.44 && a >= 0.44) { emit(.paw) } }
        if fat > 0 { weigh(d); if fat > 3 && !puffed && d > 1300 { puffed = true; emit(.pant) } }
        land = max(0, land - DT * 5.5); turnT = max(0, turnT - DT); knock = max(0, knock - DT)
        do { let m = (turnT > 0 ? 6.5 : side) * DT; x += clamp(Double(lane) * LANE + (knock > 0 ? Double(kdir) * 0.8 : 0) - x, -m, m) }
        // furniture: up the ramp, along the top; too low means running into the end of it or shouldering its side
        if let blk = seg.block(s, x), case let top = topAt(blk, s), top > y + 0.45 {
            if wild { y = top }
            else if s - blk.a < step * 1.7 && abs(x - Double(blk.lane) * LANE) < 0.95 && !blk.ramp {
                s = blk.a - 0.75; if guarded { y = top; hurt("sofa"); safe = 1.2 } else { bumps += 1; speed = 0; return die("lady", "sofa") }
            } else {
                let c = Double(blk.lane) * LANE, dir = x < c ? -1 : x > c ? 1 : from < blk.lane ? -1 : 1
                x = c + Double(dir) * (LANE / 2 + 0.03); lane = clamp(blk.lane + dir, -1, 1); emit(.graze, Note(dir: dir)); hurt("sofa"); if mode != .run { return }
            }
        }
        for b in g.blocks where b.close && s > b.a { b.close = false; nears += 1; link(2, true, .near) }
        if air { vy -= GRAV * DT; y += vy * DT }
        let under0 = seg.block(s, x), up = topAt(under0, s)
        if !air && y > up + 0.3 { air = true; vy = 0; jumped = true } // off the end
        let floor = wild || !hole(s, x)
        if up > 0 && y <= up + 0.001 + (air ? 0 : 0.3) && (!air || vy <= 0) {
            let was = air; y = up; vy = 0; sunk = 0; if was { touch() }
            if let b = seg.block(s, x), !b.rid, s > b.a { b.rid = true; rides += 1; emit(.ride) }
        } else {
            if y > 0 { sunk = 0 }
            if y <= 0 && floor && !(sunk > 0 && y < -0.1) { sunk = 0; let was = air; y = 0; vy = 0; if was { touch() } }
            else if y <= 0 { air = true; sunk += 1; if sunk > 1 && (y < -0.35 || floor) { slip(); if mode != .run { return } } }
        }
        slide = max(0, slide - DT); sink = max(0, sink - DT)
        if prep > 0 { prep -= DT; if prep <= 0 { prep = 0; if !air { jump() } } }
        // corner
        let dd = s - (g.len + HALF); if wild && want == nil && dd > -0.4 { want = g.dirs[0] }
        if let w = want, dd >= -CUT { turn(w) } else if dd > HALF - 0.05 { bonk(); if mode != .run { return } }
        if old != nil && s > 14 { old = nil }
        let q = seg
        for it in q.items {
            if it.dead || it.past { continue }
            if it.fly > 0 { it.fly -= DT / 0.95; if it.fly <= 0 { emit(.drop, Note(item: it)) }; continue }
            if it.move { it.s = it.s0 - clamp(24 - (it.s0 - s), 0, 40) * 0.3 }
            let ds = it.s - s, side = abs(x - Double(it.lane) * LANE)
            if it.power {
                if abs(ds) < 1 && side < 1.3 && y < 2.2 {
                    it.dead = true
                    switch it.kind { case .shield: shield = true; case .robot: robot = 14; case .magnet: magnet = 9; case .double: double = 9; default: paws = 9 }
                    emit(.power, Note(kind: it.kind, item: it))
                }
                continue
            }
            if ds < -0.85 { it.past = true; if it.close { nears += 1; link(2, true, .near) }; if it.kind == .slipper { evade() }; continue }
            if ds > 0.85 || it.touch || !(it.wide || side < 1.2) || !(it.slide ? !under : it.jump ? y < 0.6 : true) { continue }
            if wild { smash(it, "wild") }
            else if robot > 0 && it.jump { score += 25 * Double(mult); smash(it, "robot") }
            else if it.slide || it.jump { smash(it, "cat"); hurt(it.kind.rawValue) }
            else if ds > 0.45 && side < 0.7 { smash(it, "cat"); if guarded { hurt(it.kind.rawValue) } else { bumps += 1; speed = 0; return die("lady", it.kind.rawValue) } }
            else { // clipped its side: glance off, back to the lane he came from
                let c = Double(it.lane) * LANE, dir = x < c ? -1 : 1; it.touch = true; it.close = false; x = c + Double(dir) * max(side, 0.95)
                if lane == it.lane { lane = clamp(it.lane + dir, -1, 1) }; emit(.graze, Note(dir: dir, item: it)); hurt(it.kind.rawValue)
            }
            if mode != .run { return }
        }
        do { let e = Int(((s + speed * 1.05) / LANE).rounded(.down)); if e != probe && e >= 0 && e < q.cells { probe = e; let all = { (i: Int) in q.holes.contains(i * 3) && q.holes.contains(i * 3 + 1) && q.holes.contains(i * 3 + 2) }; if all(e) && !all(e - 1) { emit(.gap) } } }
        attack(); if mode != .run { return }
        let pull = magnet > 0 || zoom > 0 || robot > 0
        for c in q.coins {
            if c.dead { continue }
            let ds = c.s - s; if ds < -3 || ds > 14 { continue }
            if pull && ds < 10 { let f = ds < 4 ? K.pull1 : K.pull2; c.x += (x - c.x) * f; c.y += (y + 0.7 - c.y) * f; c.s += (s + 0.4 - c.s) * f * 0.8 }
            if abs(ds) < 0.95 && abs(c.x - x) < 1.05 && abs(c.y - y - 0.6) < 1.15 {
                c.dead = true; let k = c.gold ? 5 : 1; pillows += k; score += Double(k * 5 * mult) * (double > 0 ? 2 : 1); streak = time - last < 1.2 ? streak + 1 : 0; last = time; emit(.pick, Note(n: k, coin: c))
                q.lines[c.line].got += 1; let l = q.lines[c.line]
                if l.got == l.n && l.n > 2 && !pull { lineCount += 1; link(1, false, .line) }
                if zoom <= 0 { fill += k; if fill >= ZOOM_NEED { startZoom() } }
            }
        }
        gap += ((near > 0 ? 4.3 : 15) - gap) * (near > 0 ? K.near : K.far)
    }
    func touch() {
        air = false; jumped = false; land = 1; ph = ph.rounded(.down) + 0.44; emit(.land); if leap { leap = false; nears += 1; link(2, true, .near) }
        if dive { dive = false; sink = sag; slide = 0.6 + sink; mark(.down); emit(.slide) }; if buf > 0 { buf = 0; jump() }
    }
    public func startZoom() { zoom = 5; fill = 0; emit(.zoom) }
    public func revive() {
        let g = seg; mode = .run; if dead == "fall" { s = at.b + 0.4 }; landed = false; sunk = 0
        if s - (g.len + HALF) > -HALF { s = g.len + HALF; x = 0; turn(want.flatMap { g.next[$0] == nil ? nil : $0 } ?? g.dirs[0]) }
        lane = 0; y = 0; vy = 0; air = false; slide = 0; sink = 0; prep = 0; near = 0; gap = 14; safe = 3; stun = 0; dead = ""; want = nil; revived += 1; atk = nil; robot = 0; queue = []; s = max(0, s)
    }
}
