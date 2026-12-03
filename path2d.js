"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Path2D = void 0;
exports.mapPath = mapPath;
const path_js_1 = require("./path.js");
const pattern_js_1 = require("./pattern.js");
const transform_js_1 = require("./transform.js");
const types_js_1 = require("./types.js");
const IDENTITY = new transform_js_1.Transform();
/** A copy of `path` with every point mapped through `f`. */
function mapPath(path, f) {
    return path.map((cmd) => {
        const out = [cmd[0], f(cmd[1])];
        if (cmd[2])
            out[2] = f(cmd[2]);
        if (cmd[3])
            out[3] = f(cmd[3]);
        return out;
    });
}
/**
 * A path that can be built once and then filled, stroked, clipped to or hit-tested by any
 * context, as many times as needed. Its points are in user space: the context's current
 * transform is applied when the path is used, not when it is built.
 *
 */
class Path2D extends path_js_1.PathBuilder {
    /**
     * @param path another Path2D to copy, or SVG path data such as `"M 10 10 L 50 50 Z"`.
     *   Anything else is converted to a string, as WebIDL does.
     */
    constructor(path) {
        super();
        if (path instanceof Path2D) {
            this.path = path.path.slice();
            this.pathstart = path.pathstart;
        }
        else if (path !== undefined) {
            parseSvgPath(String(path), this);
        }
    }
    pathTransform() {
        return IDENTITY;
    }
    /**
     * Appends the subpaths of `path`, optionally transformed by a DOMMatrix2DInit.
     *
     */
    addPath(path, transform = {}) {
        (0, path_js_1.requireArgs)(arguments.length, 1, "addPath");
        if (!(path instanceof Path2D))
            throw new TypeError("addPath: argument 1 is not a Path2D");
        const m = (0, pattern_js_1.matrixFromInit)(transform !== null && transform !== void 0 ? transform : {}, "addPath");
        if (!m.every(Number.isFinite))
            return;
        const t = new transform_js_1.Transform();
        t.setMatrix(m);
        const added = mapPath(path.path, (pt) => t.transformPoint(pt));
        if (added.length === 0)
            return;
        this.path = this.path.concat(added);
        // the added path's last subpath is now the current one
        for (let i = added.length - 1; i >= 0; i--) {
            if (added[i][0] === types_js_1.PATH_COMMAND.MOVE) {
                this.pathstart = added[i][1];
                break;
            }
        }
    }
}
exports.Path2D = Path2D;
/** Arguments taken by each SVG path command, by its upper-case letter. */
const ARG_COUNTS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
/**
 * Adds SVG path data to `target`. As SVG requires, parsing stops at the first error, keeping
 * everything before it.
 *
 */
function parseSvgPath(d, target) {
    let i = 0;
    const skipSpace = () => {
        while (i < d.length && /[\s]/.test(d[i]))
            i++;
    };
    const skipSeparator = () => {
        skipSpace();
        if (d[i] === ",") {
            i++;
            skipSpace();
        }
    };
    const NUMBER = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
    const readNumber = () => {
        NUMBER.lastIndex = i;
        const m = NUMBER.exec(d);
        if (!m)
            return null;
        i = NUMBER.lastIndex;
        return Number(m[0]);
    };
    // arc flags are single digits and may run straight into the next number
    const readFlag = () => {
        if (d[i] !== "0" && d[i] !== "1")
            return null;
        return Number(d[i++]);
    };
    let x = 0;
    let y = 0;
    let startX = 0;
    let startY = 0;
    // the reflected control point for S and T, and which kind of curve came last
    let ctrlX = 0;
    let ctrlY = 0;
    let prev = "";
    skipSpace();
    let cmd = "";
    while (i < d.length) {
        if (/[a-zA-Z]/.test(d[i])) {
            cmd = d[i++];
            if (!(cmd.toUpperCase() in ARG_COUNTS))
                return;
        }
        else if (!cmd || cmd === "Z" || cmd === "z") {
            return; // numbers without a command
        }
        if (!prev && cmd !== "M" && cmd !== "m")
            return; // must start with a moveto
        const upper = cmd.toUpperCase();
        const rel = cmd !== upper;
        const args = [];
        skipSpace();
        for (let n = 0; n < ARG_COUNTS[upper]; n++) {
            if (n > 0)
                skipSeparator();
            const v = upper === "A" && (n === 3 || n === 4) ? readFlag() : readNumber();
            if (v === null)
                return;
            args.push(v);
        }
        const ox = rel ? x : 0;
        const oy = rel ? y : 0;
        let curve = "";
        switch (upper) {
            case "M":
                x = startX = ox + args[0];
                y = startY = oy + args[1];
                target.moveTo(x, y);
                // further coordinate pairs after a moveto are implicit linetos
                cmd = rel ? "l" : "L";
                break;
            case "L":
                target.lineTo((x = ox + args[0]), (y = oy + args[1]));
                break;
            case "H":
                target.lineTo((x = ox + args[0]), y);
                break;
            case "V":
                target.lineTo(x, (y = oy + args[0]));
                break;
            case "C":
            case "S": {
                let [c1x, c1y] = [2 * x - ctrlX, 2 * y - ctrlY];
                if (prev !== "C")
                    [c1x, c1y] = [x, y];
                const a = upper === "C" ? args : [c1x - ox, c1y - oy, ...args];
                ctrlX = ox + a[2];
                ctrlY = oy + a[3];
                target.bezierCurveTo(ox + a[0], oy + a[1], ctrlX, ctrlY, (x = ox + a[4]), (y = oy + a[5]));
                curve = "C";
                break;
            }
            case "Q":
            case "T": {
                let [cx, cy] = [2 * x - ctrlX, 2 * y - ctrlY];
                if (prev !== "Q")
                    [cx, cy] = [x, y];
                const a = upper === "Q" ? args : [cx - ox, cy - oy, ...args];
                ctrlX = ox + a[0];
                ctrlY = oy + a[1];
                target.quadraticCurveTo(ctrlX, ctrlY, (x = ox + a[2]), (y = oy + a[3]));
                curve = "Q";
                break;
            }
            case "A": {
                const x2 = ox + args[5];
                const y2 = oy + args[6];
                svgArc(target, x, y, args[0], args[1], args[2], !!args[3], !!args[4], x2, y2);
                x = x2;
                y = y2;
                break;
            }
            case "Z":
                target.closePath();
                x = startX;
                y = startY;
                break;
        }
        prev = curve || upper;
        skipSeparator();
    }
}
/**
 * An SVG elliptical arc from (x1, y1) to (x2, y2), converted to the centre form `ellipse` takes.
 *
 */
function svgArc(target, x1, y1, rx, ry, angleDeg, largeArc, sweep, x2, y2) {
    if (x1 === x2 && y1 === y2)
        return; // no arc at all
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    if (rx === 0 || ry === 0)
        return target.lineTo(x2, y2);
    const phi = ((angleDeg % 360) * Math.PI) / 180;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    // the midpoint between the ends, in the ellipse's own (unrotated) frame
    const dx = (x1 - x2) / 2;
    const dy = (y1 - y2) / 2;
    const px = cos * dx + sin * dy;
    const py = -sin * dx + cos * dy;
    // radii too small to reach both ends are scaled up until they just do
    const lambda = (px * px) / (rx * rx) + (py * py) / (ry * ry);
    if (lambda > 1) {
        rx *= Math.sqrt(lambda);
        ry *= Math.sqrt(lambda);
    }
    const num = rx * rx * ry * ry - rx * rx * py * py - ry * ry * px * px;
    const den = rx * rx * py * py + ry * ry * px * px;
    let k = Math.sqrt(Math.max(0, num / den));
    if (largeArc === sweep)
        k = -k;
    const cpx = (k * rx * py) / ry;
    const cpy = (-k * ry * px) / rx;
    const cx = cos * cpx - sin * cpy + (x1 + x2) / 2;
    const cy = sin * cpx + cos * cpy + (y1 + y2) / 2;
    const angle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const theta1 = angle(1, 0, (px - cpx) / rx, (py - cpy) / ry);
    let delta = angle((px - cpx) / rx, (py - cpy) / ry, (-px - cpx) / rx, (-py - cpy) / ry);
    if (!sweep && delta > 0)
        delta -= 2 * Math.PI;
    if (sweep && delta < 0)
        delta += 2 * Math.PI;
    target.ellipse(cx, cy, rx, ry, phi, theta1, theta1 + delta, !sweep);
}
