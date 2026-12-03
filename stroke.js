"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.strokePolygons = strokePolygons;
const EPSILON = 1e-9;
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
const scale = (a, s) => ({ x: a.x * s, y: a.y * s });
const cross = (a, b) => a.x * b.y - a.y * b.x;
const dot = (a, b) => a.x * b.x + a.y * b.y;
const same = (a, b) => Math.abs(a.x - b.x) < EPSILON && Math.abs(a.y - b.y) < EPSILON;
function unit(v) {
    const len = Math.hypot(v.x, v.y);
    return { x: v.x / len, y: v.y / len };
}
/** The left-hand normal of a unit direction (in y-down coordinates, a quarter turn clockwise). */
const normal = (d) => ({ x: -d.y, y: d.x });
function signedArea(poly) {
    let area = 0;
    for (let i = 0; i < poly.length; i++)
        area += cross(poly[i], poly[(i + 1) % poly.length]);
    return area / 2;
}
/** Points along an arc of radius r around c, from angle a0 sweeping by `sweep`. */
function arcPoints(c, r, a0, sweep, tolerance) {
    const step = r > tolerance ? 2 * Math.acos(1 - tolerance / r) : Math.PI / 2;
    const n = Math.max(2, Math.ceil(Math.abs(sweep) / Math.min(step, Math.PI / 8)));
    const pts = [];
    for (let i = 0; i <= n; i++) {
        const a = a0 + (sweep * i) / n;
        pts.push({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) });
    }
    return pts;
}
/**
 * The outline polygons for stroking `subpaths`, all with positive signed area.
 * Each subpath's points must already be free of consecutive duplicates.
 */
function strokePolygons(subpaths, style) {
    const hw = style.width / 2;
    const out = [];
    const emit = (poly) => {
        const area = signedArea(poly);
        if (Math.abs(area) < EPSILON)
            return;
        out.push(area > 0 ? poly : poly.slice().reverse());
    };
    const circle = (c) => emit(arcPoints(c, hw, 0, Math.PI * 2, style.tolerance).slice(0, -1));
    function join(b, d1, d2) {
        const turn = cross(d1, d2);
        const cos = dot(d1, d2);
        if (Math.abs(turn) < EPSILON && cos > 0)
            return; // straight on: nothing to fill
        // the gap to fill is on the outside of the turn
        const side = turn > 0 ? -1 : 1;
        const o1 = add(b, scale(normal(d1), side * hw));
        const o2 = add(b, scale(normal(d2), side * hw));
        if (style.join === "round") {
            const a1 = Math.atan2(o1.y - b.y, o1.x - b.x);
            let sweep = Math.atan2(o2.y - b.y, o2.x - b.x) - a1;
            if (sweep > Math.PI)
                sweep -= 2 * Math.PI;
            if (sweep < -Math.PI)
                sweep += 2 * Math.PI;
            // doubling back: the half circle goes round the end, the way the line was heading
            if (Math.abs(turn) < EPSILON)
                sweep = -side * Math.PI;
            emit([b, ...arcPoints(b, hw, a1, sweep, style.tolerance)]);
            return;
        }
        if (style.join === "miter" && 1 + cos > EPSILON) {
            // miter length / line width = 1 / sin(θ / 2), θ being the angle between the segments
            const ratio = Math.sqrt(2 / (1 + cos));
            if (ratio <= style.miterLimit) {
                const tip = add(b, scale(add(normal(d1), normal(d2)), (side * hw) / (1 + cos)));
                emit([b, o1, tip, o2]);
                return;
            }
        }
        emit([b, o1, o2]);
    }
    function cap(p, d) {
        // d points away from the line, out of its end
        if (style.cap === "round")
            return circle(p);
        if (style.cap === "square") {
            const n = scale(normal(d), hw);
            const e = scale(d, hw);
            emit([sub(p, n), add(sub(p, n), e), add(add(p, n), e), add(p, n)]);
        }
    }
    for (const { points, tangents: tangentsIn, closed } of subpaths) {
        const pts = points.slice();
        const tangents = (tangentsIn !== null && tangentsIn !== void 0 ? tangentsIn : []).slice(0, pts.length);
        if (closed && pts.length > 1 && same(pts[0], pts[pts.length - 1]))
            pts.pop();
        // zero-length subpaths are pruned: they draw nothing, not even caps
        if (pts.length === 1)
            continue;
        const count = closed ? pts.length : pts.length - 1;
        const dirs = [];
        for (let i = 0; i < count; i++)
            dirs.push(unit(sub(pts[(i + 1) % pts.length], pts[i])));
        const isSmooth = (i) => !!tangents[i] && (closed || (i > 0 && i < pts.length - 1));
        // the offset from a point to the outline's left edge. Inside a curve it follows the
        // curve's own normal, and both neighbouring segments share it, so the outline bends
        // without gaps or join shapes
        const offset = (i, seg) => scale(normal(isSmooth(i) ? unit(tangents[i]) : dirs[seg]), hw);
        for (let i = 0; i < count; i++) {
            const a = pts[i];
            const j = (i + 1) % pts.length;
            const b = pts[j];
            const oa = offset(i, i);
            const ob = offset(j, i);
            const a1 = add(a, oa);
            const a2 = sub(a, oa);
            const b1 = add(b, ob);
            const b2 = sub(b, ob);
            // where a curve is tighter than half the line width, the two ends' offsets cross over;
            // split the twisted quad at the crossing so both halves wind the same way
            const x = intersect(a1, a2, b1, b2);
            if (x) {
                emit([a1, b1, x]);
                emit([x, b2, a2]);
            }
            else {
                emit([a1, b1, b2, a2]);
            }
        }
        for (let i = 1; i < count; i++)
            if (!isSmooth(i))
                join(pts[i], dirs[i - 1], dirs[i]);
        if (closed && !isSmooth(0))
            join(pts[0], dirs[count - 1], dirs[0]);
        else {
            cap(pts[0], scale(dirs[0], -1));
            cap(pts[pts.length - 1], dirs[count - 1]);
        }
    }
    return out;
}
/** Where segments p1-p2 and q1-q2 cross, strictly between their ends, or null. */
function intersect(p1, p2, q1, q2) {
    const r = sub(p2, p1);
    const s = sub(q2, q1);
    const denom = cross(r, s);
    if (Math.abs(denom) < EPSILON)
        return null;
    const qp = sub(q1, p1);
    const t = cross(qp, s) / denom;
    const u = cross(qp, r) / denom;
    if (t <= EPSILON || t >= 1 - EPSILON || u <= EPSILON || u >= 1 - EPSILON)
        return null;
    return add(p1, scale(r, t));
}
