"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CanvasPattern = void 0;
exports.multiply = multiply;
exports.invert = invert;
exports.matrixFromInit = matrixFromInit;
const REPETITIONS = new Set(["repeat", "repeat-x", "repeat-y", "no-repeat"]);
const IDENTITY = [1, 0, 0, 1, 0, 0];
function multiply(m, n) {
    return [
        m[0] * n[0] + m[2] * n[1],
        m[1] * n[0] + m[3] * n[1],
        m[0] * n[2] + m[2] * n[3],
        m[1] * n[2] + m[3] * n[3],
        m[0] * n[4] + m[2] * n[5] + m[4],
        m[1] * n[4] + m[3] * n[5] + m[5],
    ];
}
function invert(m) {
    const det = m[0] * m[3] - m[1] * m[2];
    if (det === 0 || !Number.isFinite(det))
        return null;
    return [
        m[3] / det,
        -m[1] / det,
        -m[2] / det,
        m[0] / det,
        (m[2] * m[5] - m[3] * m[4]) / det,
        (m[1] * m[4] - m[0] * m[5]) / det,
    ];
}
/** Read a DOMMatrix2DInit, throwing TypeError when an alias pair disagrees. */
function matrixFromInit(init, method = "setTransform") {
    const pairs = [
        ["a", "m11", 1],
        ["b", "m12", 0],
        ["c", "m21", 0],
        ["d", "m22", 1],
        ["e", "m41", 0],
        ["f", "m42", 0],
    ];
    return pairs.map(([short, long, fallback]) => {
        var _a;
        const s = init[short];
        const l = init[long];
        if (s !== undefined && l !== undefined && !Object.is(Number(s), Number(l))) {
            throw new TypeError(`${method}: ${short} and ${long} must match`);
        }
        return Number((_a = s !== null && s !== void 0 ? s : l) !== null && _a !== void 0 ? _a : fallback);
    });
}
class CanvasPattern {
    /** @ignore use {@link Context.createPattern} */
    constructor(source, repetition) {
        this.matrix = IDENTITY;
        /** inverse of (current transform x pattern matrix), cached for the transform it was built from */
        this.cache = null;
        this.width = source.width;
        this.height = source.height;
        this.pixels = Uint8Array.from(Array.prototype.slice.call(source.data, 0, source.width * source.height * 4));
        this.repetition = repetition;
    }
    /**
     * Validate createPattern arguments and build a pattern.
     *
     * @ignore
     */
    static create(source, repetition) {
        if (!isPatternSource(source)) {
            throw new TypeError("createPattern: image must be a canvas, image bitmap or image data");
        }
        if (source.width === 0 || source.height === 0) {
            throw new DOMException("createPattern: image has no pixels", "InvalidStateError");
        }
        // null and the empty string both mean "repeat"; anything else must match exactly
        const rep = repetition === null || repetition === "" ? "repeat" : String(repetition);
        if (!REPETITIONS.has(rep)) {
            throw new DOMException(`createPattern: unknown repetition "${rep}"`, "SyntaxError");
        }
        return new CanvasPattern(source, rep);
    }
    /**
     * Set the transform from pattern space to user space.
     *
     */
    setTransform(transform = {}) {
        const m = matrixFromInit(transform !== null && transform !== void 0 ? transform : {});
        // per spec, a matrix with non-finite values is ignored
        if (!m.every(Number.isFinite))
            return;
        this.matrix = m;
        this.cache = null;
    }
    /**
     * The pattern color at the centre of device pixel (x, y), for the given current transform.
     *
     * @ignore
     */
    colorAt(x, y, ctm) {
        if (!this.cache || !this.cache.ctm.every((v, i) => v === ctm[i])) {
            this.cache = { ctm: ctm.slice(), inverse: invert(multiply(ctm, this.matrix)) };
        }
        const inv = this.cache.inverse;
        if (!inv)
            return 0;
        const px = x + 0.5;
        const py = y + 0.5;
        let u = Math.floor(inv[0] * px + inv[2] * py + inv[4]);
        let v = Math.floor(inv[1] * px + inv[3] * py + inv[5]);
        const repeatX = this.repetition === "repeat" || this.repetition === "repeat-x";
        const repeatY = this.repetition === "repeat" || this.repetition === "repeat-y";
        if (repeatX)
            u = ((u % this.width) + this.width) % this.width;
        else if (u < 0 || u >= this.width)
            return 0;
        if (repeatY)
            v = ((v % this.height) + this.height) % this.height;
        else if (v < 0 || v >= this.height)
            return 0;
        const i = (v * this.width + u) * 4;
        const p = this.pixels;
        return ((p[i] << 24) | (p[i + 1] << 16) | (p[i + 2] << 8) | p[i + 3]) >>> 0;
    }
}
exports.CanvasPattern = CanvasPattern;
function isPatternSource(value) {
    if (typeof value !== "object" || value === null)
        return false;
    const { width, height, data } = value;
    return (Number.isInteger(width) &&
        Number.isInteger(height) &&
        data !== undefined &&
        typeof data.length === "number" &&
        data.length >= width * height * 4);
}
