"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Context = void 0;
const line_js_1 = require("./line.js");
const named_colors_js_1 = require("./named_colors.js");
const point_js_1 = require("./point.js");
const TEXT = __importStar(require("./text.js"));
const G = __importStar(require("./gradients.js"));
const pattern_js_1 = require("./pattern.js");
const uint32_js_1 = require("./uint32.js");
// bitmap.ts imports this module too; Bitmap is only used at call time, so the cycle is safe
const bitmap_js_1 = require("./bitmap.js");
const imagedata_js_1 = require("./imagedata.js");
const types_js_1 = require("./types.js");
const color_js_1 = require("./color.js");
const composite_js_1 = require("./composite.js");
const transform_js_1 = require("./transform.js");
const stroke_js_1 = require("./stroke.js");
const path_js_1 = require("./path.js");
const path2d_js_1 = require("./path2d.js");
const font_js_1 = require("./font.js");
const TEXT_ALIGNS = ["start", "end", "left", "right", "center"];
const TEXT_BASELINES = ["top", "hanging", "middle", "alphabetic", "ideographic", "bottom"];
const DIRECTIONS = ["ltr", "rtl", "inherit"];
const FONT_KERNINGS = ["auto", "normal", "none"];
const FONT_VARIANT_CAPS = [
    "normal",
    "small-caps",
    "all-small-caps",
    "petite-caps",
    "all-petite-caps",
    "unicase",
    "titling-caps",
];
const TEXT_RENDERINGS = ["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"];
/** The value if it is one of the allowed keywords (case-sensitively), else undefined. */
function keyword(allowed, value) {
    return allowed.find((k) => k === value);
}
const isStyleObject = (val) => val instanceof G.CanvasGradient || val instanceof pattern_js_1.CanvasPattern;
function parseFillRule(value) {
    if (value === "nonzero" || value === "evenodd")
        return value;
    throw new TypeError(`'${String(value)}' is not a valid CanvasFillRule`);
}
/**
 * Used for drawing rectangles, text, images and other objects onto the canvas element. It provides the 2D rendering context for a drawing surface.
 *
 *
 * @class Context
 */
class Context extends path_js_1.PathBuilder {
    /** Creates a new pure image Context */
    constructor(
    /** An instance of the {@link Bitmap} class. Used for direct pixel manipulation(for example setting pixel colours) */
    bitmap) {
        super();
        this._compositeOp = "source-over";
        /**
         * While a shape is drawn with a non source-over operator, its pixels are collected here
         * and composited onto the bitmap in one pass, so the operator sees the whole shape.
         */
        this._layer = null;
        this._bitmap = bitmap;
        this._resetState();
    }
    /** Put every piece of drawing state back to its initial value (spec defaults) */
    _resetState() {
        this._fillColor = named_colors_js_1.NAMED_COLORS.black;
        this._strokeColor = named_colors_js_1.NAMED_COLORS.black;
        this._lineWidth = 1;
        this._globalAlpha = 1;
        this._transform = new transform_js_1.Transform();
        this._font = {
            family: "sans-serif",
            families: [{ name: "sans-serif", quoted: false }],
            size: 10,
        };
        this._textAlign = "start";
        this._textBaseline = "alphabetic";
        this.imageSmoothingEnabled = true;
        this.imageSmoothingQuality = "low";
        this._direction = "inherit";
        this.filter = "none";
        this._fontKerning = "auto";
        this._fontStretch = "normal";
        this._fontVariantCaps = "normal";
        this._letterSpacing = { value: 0, unit: "px" };
        this.lineDashOffset = 0;
        this._textRendering = "auto";
        this._wordSpacing = { value: 0, unit: "px" };
        this.lang = "inherit";
        this._lineCap = "butt";
        this._lineJoin = "miter";
        this._miterLimit = 10;
        this.shadowBlur = 0;
        this.shadowColor = "rgba(0, 0, 0, 0)";
        this.shadowOffsetX = 0;
        this.shadowOffsetY = 0;
        this.globalCompositeOperation = "source-over";
        this._clip = null;
        this._fillStyle_text = "#000000";
        this._strokeStyle_text = "#000000";
        this.states = [];
        this.path = [];
        this.pathstart = undefined;
    }
    /**
     * Resets the context to its default state and clears the bitmap to transparent black.
     *
     */
    reset() {
        this._bitmap.data.fill(0);
        this._resetState();
    }
    /**
     *  `canvas` is a read only reference to the Bitmap that this context draws into.
     */
    get canvas() {
        return this._bitmap;
    }
    /**
     * The thickness of lines in space units. When getting, it returns the current value (1.0 by default). When setting, zero, negative, `Infinity` and `NaN` values are ignored; otherwise the current value is set to the new value.
     *
     */
    get lineWidth() {
        return this._lineWidth;
    }
    /** @example ctx.lineWidth = 15; */
    set lineWidth(val) {
        const v = Number(val);
        if (Number.isFinite(v) && v > 0)
            this._lineWidth = v;
    }
    /** How the ends of open subpaths are drawn: butt (the default), round or square. */
    get lineCap() {
        return this._lineCap;
    }
    set lineCap(val) {
        if (val === "butt" || val === "round" || val === "square")
            this._lineCap = val;
    }
    /** How corners between segments are drawn: miter (the default), round or bevel. */
    get lineJoin() {
        return this._lineJoin;
    }
    set lineJoin(val) {
        if (val === "miter" || val === "round" || val === "bevel")
            this._lineJoin = val;
    }
    /** The longest a miter join may be, as a multiple of the line width, before it is bevelled. */
    get miterLimit() {
        return this._miterLimit;
    }
    set miterLimit(val) {
        const v = Number(val);
        if (Number.isFinite(v) && v > 0)
            this._miterLimit = v;
    }
    /**
     * The alpha value that is applied to shapes and images before they are drawn onto the canvas. The value is in the range from 0.0 (fully transparent) to 1.0 (fully opaque).
     *
     */
    get globalAlpha() {
        return this._globalAlpha;
    }
    /** @example ctx.globalAlpha = 1; */
    set globalAlpha(val) {
        // per spec, out-of-range and non-finite values are ignored, not clamped
        if (!Number.isFinite(val) || val < 0 || val > 1)
            return;
        this._globalAlpha = val;
    }
    /**
     * How shapes and images are composited onto the canvas: a Porter-Duff operator or a blend mode.
     * Unsupported values are ignored.
     *
     */
    get globalCompositeOperation() {
        return this._compositeOp;
    }
    /** @example ctx.globalCompositeOperation = "multiply"; */
    set globalCompositeOperation(val) {
        const op = String(val);
        if ((0, composite_js_1.isCompositeOperation)(op))
            this._compositeOp = op;
    }
    /**
     * Run a drawing operation through the current composite operator. source-over draws
     * straight onto the bitmap; other operators render the shape into a layer first and then
     * composite it, including (for unbounded operators) the pixels the shape doesn't cover.
     */
    paint(draw) {
        const op = this._compositeOp;
        if (op === "source-over" || this._layer) {
            draw();
            return;
        }
        const { width, height } = this._bitmap;
        const layer = new Uint32Array(width * height);
        this._layer = layer;
        try {
            draw();
        }
        finally {
            this._layer = null;
        }
        const unbounded = (0, composite_js_1.isUnbounded)(op);
        for (let j = 0; j < height; j++) {
            for (let i = 0; i < width; i++) {
                const src = layer[j * width + i];
                if (src === 0 && !unbounded)
                    continue;
                if (!this.pixelInsideClip(i, j))
                    continue;
                const dst = this._bitmap.getPixelRGBA(i, j);
                this._bitmap.setPixelRGBA(i, j, (0, composite_js_1.compositePixel)(op, src, this._globalAlpha, dst));
            }
        }
    }
    /** Write a source pixel into the active layer, combining overlapping writes with source-over. */
    writeLayer(x, y, col) {
        const layer = this._layer;
        const idx = y * this._bitmap.width + x;
        layer[idx] = (0, composite_js_1.compositePixel)("source-over", col, 1, layer[idx]);
    }
    /**
     * The current text style being used when drawing text. This string uses the same syntax as the CSS font specifier
     *
     */
    get font() {
        var _a, _b;
        const f = this._font;
        return (0, font_js_1.serializeFont)({ ...f, size: (_a = f.size) !== null && _a !== void 0 ? _a : 10, families: (_b = f.families) !== null && _b !== void 0 ? _b : [{ name: f.family, quoted: false }] });
    }
    /**
     * Sets the font from a CSS font shorthand value. Sizes are converted to px, with relative
     * sizes such as em resolved against the default 10px. Invalid values are ignored.
     *
     * @example ctx.font = 'bold italic 12px Arial';
     */
    set font(val) {
        const parsed = (0, font_js_1.parseFont)(val);
        if (!parsed)
            return;
        this._font.size = parsed.size;
        this._font.families = parsed.families;
        this._font.family = parsed.families[0].name;
        this._font.style = parsed.style;
        this._font.variant = parsed.variant;
        this._font.weight = parsed.weight;
        this._font.stretch = parsed.stretch;
    }
    /** Horizontal text alignment: start (the default), end, left, right or center. */
    get textAlign() {
        return this._textAlign;
    }
    set textAlign(value) {
        var _a;
        this._textAlign = (_a = keyword(TEXT_ALIGNS, value)) !== null && _a !== void 0 ? _a : this._textAlign;
    }
    /** The baseline text is aligned to: top, hanging, middle, alphabetic (the default), ideographic or bottom. */
    get textBaseline() {
        return this._textBaseline;
    }
    set textBaseline(value) {
        var _a;
        this._textBaseline = (_a = keyword(TEXT_BASELINES, value)) !== null && _a !== void 0 ? _a : this._textBaseline;
    }
    /** Text direction: ltr, rtl, or inherit (the default, which is ltr). It decides which side start and end are. */
    get direction() {
        return this._direction;
    }
    set direction(value) {
        var _a;
        this._direction = (_a = keyword(DIRECTIONS, value)) !== null && _a !== void 0 ? _a : this._direction;
    }
    /** auto, normal or none. Stored, but kerning isn't applied. */
    get fontKerning() {
        return this._fontKerning;
    }
    set fontKerning(value) {
        var _a;
        this._fontKerning = (_a = keyword(FONT_KERNINGS, value)) !== null && _a !== void 0 ? _a : this._fontKerning;
    }
    /** A font-stretch keyword, such as condensed. Stored, but doesn't affect drawing. */
    get fontStretch() {
        return this._fontStretch;
    }
    set fontStretch(value) {
        var _a;
        this._fontStretch = (_a = keyword(font_js_1.FONT_STRETCHES, value)) !== null && _a !== void 0 ? _a : this._fontStretch;
    }
    /** A font-variant-caps keyword, such as small-caps. Stored, but doesn't affect drawing. */
    get fontVariantCaps() {
        return this._fontVariantCaps;
    }
    set fontVariantCaps(value) {
        var _a;
        this._fontVariantCaps = (_a = keyword(FONT_VARIANT_CAPS, value)) !== null && _a !== void 0 ? _a : this._fontVariantCaps;
    }
    /** auto, optimizeSpeed, optimizeLegibility or geometricPrecision. Stored, but doesn't affect drawing. */
    get textRendering() {
        return this._textRendering;
    }
    set textRendering(value) {
        var _a;
        this._textRendering = (_a = keyword(TEXT_RENDERINGS, value)) !== null && _a !== void 0 ? _a : this._textRendering;
    }
    /** Extra space after each character, as a CSS length such as "2px" or "0.1em". Invalid values are ignored. */
    get letterSpacing() {
        return (0, font_js_1.serializeSpacing)(this._letterSpacing);
    }
    set letterSpacing(value) {
        var _a;
        this._letterSpacing = (_a = (0, font_js_1.parseSpacing)(value)) !== null && _a !== void 0 ? _a : this._letterSpacing;
    }
    /** Extra space after each space character, as a CSS length such as "4px". Invalid values are ignored. */
    get wordSpacing() {
        return (0, font_js_1.serializeSpacing)(this._wordSpacing);
    }
    set wordSpacing(value) {
        var _a;
        this._wordSpacing = (_a = (0, font_js_1.parseSpacing)(value)) !== null && _a !== void 0 ? _a : this._wordSpacing;
    }
    /** @internal letterSpacing and wordSpacing in px, at the current font size */
    _spacingPx() {
        const px = (s) => { var _a; return (_a = (0, font_js_1.lengthToPx)(s.value, s.unit, this._font.size)) !== null && _a !== void 0 ? _a : 0; };
        return { letter: px(this._letterSpacing), word: px(this._wordSpacing) };
    }
    /**
     * The color or style to use inside shapes. The default is #000 (black).
     *
     */
    get fillStyle() {
        // a gradient or pattern is returned as the same object; colors as their serialized string
        return typeof this._fillColor === "number" ? this._fillStyle_text : this._fillColor;
    }
    /** @example ctx.fillStyle = 'rgba(0, 25, 234, 0.6)'; */
    set fillStyle(val) {
        if (isStyleObject(val)) {
            this._fillColor = val;
            return;
        }
        // per spec, other values are stringified and invalid colors are ignored
        const color = (0, color_js_1.parseColor)(String(val));
        if (color === null)
            return;
        this._fillColor = color;
        this._fillStyle_text = (0, color_js_1.serializeColor)(color);
    }
    /**
     * The color or style to use for the lines around shapes. The default is #000 (black).
     *
     */
    get strokeStyle() {
        return typeof this._strokeColor === "number" ? this._strokeStyle_text : this._strokeColor;
    }
    /** @example ctx.strokeStyle = 'rgba(0, 25, 234, 0.6)'; */
    set strokeStyle(val) {
        if (isStyleObject(val)) {
            this._strokeColor = val;
            return;
        }
        const color = (0, color_js_1.parseColor)(String(val));
        if (color === null)
            return;
        this._strokeColor = color;
        this._strokeStyle_text = (0, color_js_1.serializeColor)(color);
    }
    /**
     * Creates a gradient along the line from (x0, y0) to (x1, y1).
     *
     */
    createLinearGradient(x0, y0, x1, y1) {
        (0, path_js_1.requireArgs)(arguments.length, 4, "createLinearGradient");
        return new G.LinearGradient(+x0, +y0, +x1, +y1);
    }
    /**
     * Creates a gradient between the circle at (x0, y0) with radius r0 and the circle at (x1, y1)
     * with radius r1.
     *
     */
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
        (0, path_js_1.requireArgs)(arguments.length, 6, "createRadialGradient");
        return new G.RadialGradient(+x0, +y0, +r0, +x1, +y1, +r1);
    }
    /**
     * Creates a pattern that repeats an image. The pattern copies the image's pixels, so later
     * changes to a source canvas don't affect it.
     *
     *
     * @param image      a Bitmap, ImageBitmap or ImageData-like object with straight RGBA pixels
     * @param repetition "repeat" (default for null or ""), "repeat-x", "repeat-y" or "no-repeat"
     */
    createPattern(image, repetition) {
        (0, path_js_1.requireArgs)(arguments.length, 2, "createPattern");
        return pattern_js_1.CanvasPattern.create(image, repetition);
    }
    /**
     * Creates a gradient that sweeps clockwise around (x, y), starting at `startAngle` radians.
     *
     */
    createConicGradient(startAngle, x, y) {
        (0, path_js_1.requireArgs)(arguments.length, 3, "createConicGradient");
        return new G.ConicalGradient(+startAngle, +x, +y);
    }
    /**
     * Saves the entire state of the canvas by pushing the current state onto a stack
     *
     */
    save() {
        this.states.push({
            _clip: this._clip,
            _fillColor: this._fillColor,
            _strokeColor: this._strokeColor,
            _fillStyle_text: this._fillStyle_text,
            _strokeStyle_text: this._strokeStyle_text,
            _lineWidth: this._lineWidth,
            _globalAlpha: this._globalAlpha,
            _font: { ...this._font },
            _textAlign: this._textAlign,
            _textBaseline: this._textBaseline,
            _direction: this._direction,
            _fontKerning: this._fontKerning,
            _fontStretch: this._fontStretch,
            _fontVariantCaps: this._fontVariantCaps,
            _textRendering: this._textRendering,
            _letterSpacing: this._letterSpacing,
            _wordSpacing: this._wordSpacing,
            lang: this.lang,
            imageSmoothingEnabled: this.imageSmoothingEnabled,
            lineCap: this.lineCap,
            lineJoin: this.lineJoin,
            miterLimit: this.miterLimit,
            shadowBlur: this.shadowBlur,
            shadowColor: this.shadowColor,
            shadowOffsetX: this.shadowOffsetX,
            shadowOffsetY: this.shadowOffsetY,
            globalCompositeOperation: this.globalCompositeOperation,
        });
        this._transform.save();
    }
    /**
     * Adds a translation transformation by moving the canvas and its origin `x` horizontally and `y` vertically on the grid
     *
     *
     * @param {number} x X position
     * @param {number} y Y position
     *
     * @returns {void}
     *
     * @memberof Context
     */
    translate(
    /** X position */
    x, 
    /** Y position */
    y) {
        (0, path_js_1.requireArgs)(arguments.length, 2, "translate");
        this._transform.translate(x, y);
    }
    /**
     * Add a rotation to the transformation matrix. The angle argument represents a clockwise rotation angle and is expressed in adians
     *
     *
     * @param {number} angle Degrees of rotation (in radians)
     *
     * @returns {void}
     *
     * @memberof Context
     */
    rotate(
    /** Degrees of rotation (in radians) */
    angle) {
        (0, path_js_1.requireArgs)(arguments.length, 1, "rotate");
        this._transform.rotate(angle);
    }
    /**
     * Adds a scaling transformation to the canvas units by `x` horizontally and by `y` vertically
     *
     *
     * @param {number} sx Scale X amount
     * @param {number} sy Scale Y amount
     *
     * @returns {void}
     *
     * @memberof Context
     */
    scale(sx, sy) {
        (0, path_js_1.requireArgs)(arguments.length, 2, "scale");
        this._transform.scale(sx, sy);
    }
    transform(...args) {
        (0, path_js_1.requireArgs)(args.length, 6, "transform");
        if (args.length !== 6 || !args.every(Number.isFinite))
            return;
        let new_mat = [...args];
        this._transform.multiply(new_mat);
    }
    setTransform(...args) {
        if (args.length === 0) {
            this._transform.identity();
            return;
        }
        if (args.length === 1 && args[0] && typeof args[0] === "object") {
            const matrix = args[0];
            const values = [matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f];
            if (!values.every(Number.isFinite))
                return;
            this._transform.identity();
            let new_mat = this._transform.fromDomMatrix(args[0]);
            this._transform.multiply(new_mat);
        }
        else {
            (0, path_js_1.requireArgs)(args.length, 6, "setTransform");
            if (args.length !== 6 || !args.every(Number.isFinite))
                return;
            this._transform.identity();
            this._transform.multiply([...args]);
        }
    }
    pathTransform() {
        return this._transform;
    }
    getTransform() {
        return this._transform.asDomMatrix();
    }
    /** Resets the current transform to the identity matrix. */
    resetTransform() {
        this._transform.identity();
    }
    /**
     * Restores the most recently saved canvas state by popping the top entry in the drawing state stack. If there is no saved state, this method does nothing.
     *
     *
     * @returns {void}
     *
     * @memberof Context
     */
    restore() {
        this._transform.restore();
        let state = this.states.pop();
        if (state) {
            Object.assign(this, state);
        }
    }
    /**
     * Draws a filled rectangle whose starting point is at the coordinates `(x, y)` with the specified width and height and whose style is determined by the fillStyle attribute.
     *
     *
     * @param {number} x X position
     * @param {number} y Y position
     * @param {number} w Width
     * @param {number} h Height
     *
     * @returns {void}
     *
     * @memberof Context
     */
    fillRect(x, y, w, h) {
        (0, path_js_1.requireArgs)(arguments.length, 4, "fillRect");
        if (![x, y, w, h].every(Number.isFinite))
            return;
        if (w < 0) {
            x += w;
            w = -w;
        }
        if (h < 0) {
            y += h;
            h = -h;
        }
        const matrix = this._transform.getMatrix();
        if (matrix[0] * matrix[3] - matrix[1] * matrix[2] === 0)
            return;
        this.paint(() => this.fillRectPixels(x, y, w, h));
    }
    fillRectPixels(x, y, w, h) {
        if (this._transform.isIdentity()) {
            //fast path for fillRect with non-transparent color
            if (typeof this._fillColor == "number" && this._globalAlpha === 1 && !this._layer) {
                const new_rgba = (0, uint32_js_1.getBytesBigEndian)(this._fillColor);
                if (new_rgba[3] === 255) {
                    for (let i = x; i < x + w; i++) {
                        for (let j = y; j < y + h; j++) {
                            if (this.pixelInsideClip(i, j) &&
                                this._bitmap._isValidCoords(i, j)) {
                                this._bitmap.setPixelRGBA(i, j, this._fillColor);
                            }
                        }
                    }
                    return;
                }
            }
            for (let i = x; i < x + w; i++) {
                for (let j = y; j < y + h; j++) {
                    this.fillPixelWithColor(i, j, this.calculateRGBA(i, j));
                }
            }
        }
        else {
            const old_path = this.path;
            const old_pathstart = this.pathstart;
            this.beginPath();
            this.rect(x, y, w, h);
            this.fill();
            this.path = old_path;
            this.pathstart = old_pathstart;
        }
    }
    /**
     * Sets all pixels in the rectangle defined by starting point `(x, y)` and size `(width, height)` to transparent black, erasing any previously drawn content.
     *
     *
     * @param {number} x X position
     * @param {number} y Y position
     * @param {number} w Width
     * @param {number} h Height
     *
     * @returns {void}
     *
     * @memberof Context
     */
    clearRect(x, y, w, h) {
        (0, path_js_1.requireArgs)(arguments.length, 4, "clearRect");
        if (![x, y, w, h].every(Number.isFinite))
            return;
        if (w < 0) {
            x += w;
            w = -w;
        }
        if (h < 0) {
            y += h;
            h = -h;
        }
        if (this._transform.isIdentity()) {
            const x1 = Math.max(0, Math.floor(x));
            const y1 = Math.max(0, Math.floor(y));
            const x2 = Math.min(this._bitmap.width, Math.ceil(x + w));
            const y2 = Math.min(this._bitmap.height, Math.ceil(y + h));
            for (let i = x1; i < x2; i++) {
                for (let j = y1; j < y2; j++) {
                    if (this.pixelInsideClip(i, j))
                        this._bitmap.setPixelRGBA(i, j, named_colors_js_1.TRANSPARENT_BLACK);
                }
            }
            return;
        }
        // transformed: clear every pixel whose center falls inside the transformed quad
        const quad = [
            new point_js_1.Point(x, y),
            new point_js_1.Point(x + w, y),
            new point_js_1.Point(x + w, y + h),
            new point_js_1.Point(x, y + h),
        ].map((pt) => this._transform.transformPoint(pt));
        const xs = quad.map((pt) => pt.x);
        const ys = quad.map((pt) => pt.y);
        const x1 = Math.max(0, Math.floor(Math.min(...xs)));
        const y1 = Math.max(0, Math.floor(Math.min(...ys)));
        const x2 = Math.min(this._bitmap.width, Math.ceil(Math.max(...xs)));
        const y2 = Math.min(this._bitmap.height, Math.ceil(Math.max(...ys)));
        for (let i = x1; i < x2; i++) {
            for (let j = y1; j < y2; j++) {
                if (insideConvexQuad(quad, i + 0.5, j + 0.5) && this.pixelInsideClip(i, j)) {
                    this._bitmap.setPixelRGBA(i, j, named_colors_js_1.TRANSPARENT_BLACK);
                }
            }
        }
    }
    /**
     * Paints a rectangle which has a starting point at `(x, y)` and has a `w` width and an `h` height onto the canvas, using the current stroke style.
     *
     *
     * @param {number} x X position
     * @param {number} y Y position
     * @param {number} w Width
     * @param {number} h Height
     *
     * @returns {void}
     *
     * @memberof Context
     */
    strokeRect(x, y, w, h) {
        (0, path_js_1.requireArgs)(arguments.length, 4, "strokeRect");
        if (![x, y, w, h].every(Number.isFinite))
            return;
        // per spec, a rect with no width and no height strokes nothing
        if (w === 0 && h === 0)
            return;
        // stroke a temporary closed rect path so lineWidth, joins and transforms apply
        const old_path = this.path;
        const old_pathstart = this.pathstart;
        // built by hand rather than with rect(): rect() already returns to its start point,
        // and closePath() would then add a zero-length segment the stroker can't handle
        this.beginPath();
        this.moveTo(x, y);
        if (w === 0 || h === 0) {
            // a flat rect is a closed path that doubles back on itself: no caps, but it joins
            // at both ends
            this.lineTo(x + w, y + h);
            this.closePath();
        }
        else {
            this.lineTo(x + w, y);
            this.lineTo(x + w, y + h);
            this.lineTo(x, y + h);
            this.closePath();
        }
        this.stroke();
        this.path = old_path;
        this.pathstart = old_pathstart;
    }
    /**
     * Paints a pixel which has an x axis position of `x` and a y axis position of `y`
     *
     * @param {number} x The x axis of the pixel to stroke
     * @param {number} y The y axis of the pixel to stroke
     *
     * @returns {void}
     *
     * @memberof Context
     */
    strokePixel(x, y) {
        if (this._layer) {
            if (this._bitmap._isValidCoords(x, y))
                this.writeLayer(x, y, this.calculateRGBA_stroke(x, y));
            return;
        }
        if (!this.pixelInsideClip(x, y)) {
            return;
        }
        const new_pixel = this.calculateRGBA_stroke(x, y);
        const old_pixel = this._bitmap.getPixelRGBA(x, y);
        const final_pixel = this.composite(old_pixel, new_pixel);
        this._bitmap.setPixelRGBA(x, y, final_pixel);
    }
    /**
     * Fill Pixel With Color
     *
     * @param {number} x   The x axis of the pixel to fill
     * @param {number} y   The y axis of the pixel to fill
     * @param {number} col
     *
     * @ignore
     *
     * @returns {void}
     *
     * @memberof Context
     */
    fillPixelWithColor(x, y, col) {
        if (this._layer) {
            if (this._bitmap._isValidCoords(x, y))
                this.writeLayer(x, y, col);
            return;
        }
        if (!this.pixelInsideClip(x, y)) {
            return;
        }
        if (!this._bitmap._isValidCoords(x, y))
            return;
        const new_pixel = col;
        const old_pixel = this._bitmap.getPixelRGBA(x, y);
        const final_pixel = this.composite(old_pixel, new_pixel);
        this._bitmap.setPixelRGBA(x, y, final_pixel);
    }
    /** Composite a source pixel onto a destination pixel with source-over and globalAlpha. */
    composite(old_pixel, new_pixel) {
        return (0, composite_js_1.compositePixel)("source-over", new_pixel, this._globalAlpha, old_pixel);
    }
    /**
     * Calculate RGBA
     *
     * @param {number} x X position
     * @param {number} y Y position
     *
     * @ignore
     *
     * @returns {number}
     *
     * @memberof Context
     */
    calculateRGBA(x, y) {
        return this.styleColorAt(this._fillColor, x, y);
    }
    styleColorAt(style, x, y) {
        if (typeof style === "number")
            return style;
        if (style instanceof pattern_js_1.CanvasPattern)
            return style.colorAt(x, y, this._transform.getMatrix());
        return style.colorAt(x, y, this._transform.getMatrix());
    }
    /**
     * Calculate RGBA Stroke
     *
     * @param {number} x X position
     * @param {number} y Y position
     *
     * @ignore
     *
     * @returns {number}
     *
     * @memberof Context
     */
    calculateRGBA_stroke(x, y) {
        return this.styleColorAt(this._strokeColor, x, y);
    }
    createImageData(a, b, settings) {
        (0, path_js_1.requireArgs)(arguments.length, 1, "createImageData");
        if (arguments.length === 1) {
            if (!(a instanceof imagedata_js_1.ImageData))
                throw new TypeError("createImageData: argument 1 is not an ImageData");
            return new imagedata_js_1.ImageData(a.width, a.height);
        }
        const sw = (0, imagedata_js_1.enforceRange)(a, "createImageData");
        const sh = (0, imagedata_js_1.enforceRange)(b, "createImageData");
        if (sw === 0 || sh === 0) {
            throw new DOMException("createImageData: width or height is zero", "IndexSizeError");
        }
        return new imagedata_js_1.ImageData(Math.abs(sw), Math.abs(sh), settings);
    }
    /**
     * Copies a rectangle of the canvas into new ImageData, as straight RGBA. A negative width or
     * height extends the rectangle left or up from (sx, sy). Parts outside the canvas are
     * transparent black. The current transform, clip and alpha don't apply.
     *
     */
    getImageData(sx, sy, sw, sh, settings) {
        (0, path_js_1.requireArgs)(arguments.length, 4, "getImageData");
        let x = (0, imagedata_js_1.enforceRange)(sx, "getImageData");
        let y = (0, imagedata_js_1.enforceRange)(sy, "getImageData");
        let w = (0, imagedata_js_1.enforceRange)(sw, "getImageData");
        let h = (0, imagedata_js_1.enforceRange)(sh, "getImageData");
        if (w === 0 || h === 0)
            throw new DOMException("getImageData: width or height is zero", "IndexSizeError");
        if (w < 0) {
            x += w;
            w = -w;
        }
        if (h < 0) {
            y += h;
            h = -h;
        }
        const out = new imagedata_js_1.ImageData(w, h, settings);
        const src = this._bitmap;
        // copy only the rows and columns that overlap the canvas
        const x0 = Math.max(x, 0);
        const x1 = Math.min(x + w, src.width);
        const y0 = Math.max(y, 0);
        const y1 = Math.min(y + h, src.height);
        if (x0 < x1) {
            for (let j = y0; j < y1; j++) {
                const from = (j * src.width + x0) * 4;
                out.data.set(src.data.subarray(from, from + (x1 - x0) * 4), ((j - y) * w + (x0 - x)) * 4);
            }
        }
        return out;
    }
    putImageData(imagedata, dx, dy, dirtyX, dirtyY, dirtyWidth, dirtyHeight) {
        const n = arguments.length;
        if (n !== 3 && n !== 7)
            throw new TypeError(`putImageData: expected 3 or 7 arguments, got ${n}`);
        if (!(imagedata instanceof imagedata_js_1.ImageData) && !(imagedata instanceof bitmap_js_1.Bitmap)) {
            throw new TypeError("putImageData: argument 1 is not an ImageData");
        }
        const ox = (0, imagedata_js_1.enforceRange)(dx, "putImageData");
        const oy = (0, imagedata_js_1.enforceRange)(dy, "putImageData");
        const { width, height, data } = imagedata;
        let x = 0;
        let y = 0;
        let w = width;
        let h = height;
        if (n === 7) {
            x = (0, imagedata_js_1.enforceRange)(dirtyX, "putImageData");
            y = (0, imagedata_js_1.enforceRange)(dirtyY, "putImageData");
            w = (0, imagedata_js_1.enforceRange)(dirtyWidth, "putImageData");
            h = (0, imagedata_js_1.enforceRange)(dirtyHeight, "putImageData");
            if (w < 0) {
                x += w;
                w = -w;
            }
            if (h < 0) {
                y += h;
                h = -h;
            }
            if (x < 0) {
                w += x;
                x = 0;
            }
            if (y < 0) {
                h += y;
                y = 0;
            }
            w = Math.min(w, width - x);
            h = Math.min(h, height - y);
        }
        // clip the dirty rectangle to the canvas too
        const dst = this._bitmap;
        const x0 = Math.max(x, -ox);
        const x1 = Math.min(x + w, dst.width - ox);
        const y0 = Math.max(y, -oy);
        const y1 = Math.min(y + h, dst.height - oy);
        if (x0 >= x1 || y0 >= y1)
            return;
        for (let j = y0; j < y1; j++) {
            const from = (j * width + x0) * 4;
            dst.data.set(data.subarray(from, from + (x1 - x0) * 4), ((oy + j) * dst.width + ox + x0) * 4);
        }
    }
    /**
     * Provides different ways to draw an image onto the canvas.
     *
     *
     * @param {Bitmap} bitmap An instance of the {@link Bitmap} class to use for drawing
     * @param {number} sx     The X coordinate of the top left corner of the sub-rectangle of the source image to draw into the destination context.
     * @param {number} sy     The Y coordinate of the top left corner of the sub-rectangle of the source image to draw into the destination context.
     * @param {number} sw     The width of the sub-rectangle of the source {@link Bitmap} to draw into the destination context. If not specified, the entire rectangle from the coordinates specified by `sx` and `sy` to the bottom-right corner of the image is used.
     * @param {number} sh     The height of the sub-rectangle of the source {@link Bitmap} to draw into the destination context.
     * @param {number} dx     The X coordinate in the destination canvas at which to place the top-left corner of the source {@link Bitmap}
     * @param {number} dy     The Y coordinate in the destination canvas at which to place the top-left corner of the source {@link Bitmap}
     * @param {number} dw     The width to draw the {@link Bitmap} in the destination canvas. This allows scaling of the drawn image. If not specified, the image is not scaled in width when drawn
     * @param {number} dh     The height to draw the {@link Bitmap} in the destination canvas. This allows scaling of the drawn image. If not specified, the image is not scaled in height when drawn
     *
     * @returns {void}
     *
     * @memberof Context
     */
    drawImage(bitmap, sx, sy, sw, sh, dx, dy, dw, dh) {
        (0, path_js_1.requireArgs)(arguments.length, 3, "drawImage");
        // two argument form
        if (typeof sw === "undefined")
            return this.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height, sx, sy, bitmap.width, bitmap.height);
        // four argument form
        if (typeof dx === "undefined")
            return this.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height, sx, sy, sw, sh);
        this.paint(() => this.drawImagePixels(bitmap, sx, sy, sw, sh, dx, dy, dw, dh));
    }
    drawImagePixels(bitmap, sx, sy, sw, sh, dx, dy, dw, dh) {
        let src_bounds = new point_js_1.Bounds(sx, sy, sx + sw, sy + sh);
        let pts = [
            new point_js_1.Point(dx, dy),
            new point_js_1.Point(dx + dw, dy),
            new point_js_1.Point(dx + dw, dy + dh),
            new point_js_1.Point(dx, dy + dh),
        ];
        pts = pts.map((pt) => this._transform.transformPoint(pt));
        let dst_bounds = (0, point_js_1.calc_min_bounds)(pts);
        let bitmap_bounds = new point_js_1.Bounds(0, 0, this._bitmap.width, this._bitmap.height);
        dst_bounds = dst_bounds.intersect(bitmap_bounds);
        let inv = this._transform.cloneTransform();
        inv.invert();
        //map dx to dx+dw  from sx to sx+sw
        function remap(n, a1, a2, b1, b2) {
            let t = (n - a1) / (a2 - a1);
            return t * (b2 - b1) + b1;
        }
        for (let i = dst_bounds.x1; i < dst_bounds.x2; i++) {
            for (let j = dst_bounds.y1; j < dst_bounds.y2; j++) {
                let dst_pt = new point_js_1.Point(i, j);
                let src_pt = inv.transformPoint(dst_pt).round();
                src_pt = new point_js_1.Point(remap(src_pt.x, dx, dx + dw, sx, sx + sw), remap(src_pt.y, dy, dy + dh, sy, sy + sh));
                if (src_bounds.contains(src_pt)) {
                    if (this._layer) {
                        if (this._bitmap._isValidCoords(dst_pt.x, dst_pt.y)) {
                            this.writeLayer(dst_pt.x, dst_pt.y, bitmap.getPixelRGBA(src_pt.x, src_pt.y));
                        }
                    }
                    else if (this.pixelInsideClip(dst_pt.x, dst_pt.y) &&
                        this._bitmap._isValidCoords(dst_pt.x, dst_pt.y)) {
                        const new_pixel = bitmap.getPixelRGBA(src_pt.x, src_pt.y);
                        const old_pixel = this._bitmap.getPixelRGBA(dst_pt.x, dst_pt.y);
                        const final_pixel = this.composite(old_pixel, new_pixel);
                        this._bitmap.setPixelRGBA(dst_pt.x, dst_pt.y, final_pixel);
                    }
                }
            }
        }
    }
    /**
     * Starts a new path by emptying the list of sub-paths. Call this method when you want to create a new path.
     *
     *
     * @returns {void}
     *
     * @memberof Context
     */
    beginPath() {
        /**
         * @type {Array}
         */
        this.path = [];
        this.pathstart = undefined;
    }
    clip(...args) {
        var _a;
        const [path, fillRule] = this.pathAndRule(args, "clip");
        const rule = parseFillRule(fillRule);
        // intersect with any existing clip; build a new array so states saved by save() are untouched
        this._clip = [...((_a = this._clip) !== null && _a !== void 0 ? _a : []), { lines: pathToFillLines(path), rule }];
    }
    /**
     * The device-space path a drawing method acts on: the given Path2D under the current
     * transform, or the context's own path.
     */
    devicePath(path) {
        if (!path)
            return this.path;
        return (0, path2d_js_1.mapPath)(path.path, (pt) => this._transform.transformPoint(pt));
    }
    /**
     * Resolve the `(fillRule?)` / `(path, fillRule?)` overloads of fill() and clip(). Anything
     * but a Path2D first is a fill rule, so a missing or wrong path throws when the rule is parsed.
     */
    pathAndRule(args, method) {
        if (args[0] instanceof path2d_js_1.Path2D)
            return [this.devicePath(args[0]), args[1] === undefined ? "nonzero" : args[1]];
        if (args.length >= 2)
            throw new TypeError(`${method}: argument 1 is not a Path2D`);
        return [this.path, args[0] === undefined ? "nonzero" : args[0]];
    }
    /**
     * Measure Text
     *
     * @ignore
     *
     * @throws {Error} Method is not yet implemented
     *
     * @memberof Context
     */
    measureText(text) {
        (0, path_js_1.requireArgs)(arguments.length, 1, "measureText");
        return TEXT.measureText(this, text);
    }
    /**
     * Strokes the current or given path with the current stroke style
     *
     *
     * @returns {void}
     *
     * @memberof Context
     */
    stroke(path) {
        if (arguments.length > 0 && !(path instanceof path2d_js_1.Path2D)) {
            throw new TypeError("stroke: argument 1 is not a Path2D");
        }
        const device = this.devicePath(path);
        this.paint(() => this.strokePath(device));
    }
    strokePath(path) {
        const lines = this.strokeOutline(path);
        if (!lines)
            return;
        const old_fillStyle = this.fillStyle;
        this.fillStyle = this.strokeStyle;
        // the outline polygons overlap at every join and all wind the same way, so the nonzero
        // rule fills their union
        this.imageSmoothingEnabled
            ? this.fill_aa(lines, "nonzero")
            : this.fill_noaa(lines, "nonzero");
        this.fillStyle = old_fillStyle;
    }
    /** True if the current transform can be inverted (so user space maps onto the canvas). */
    transformInvertible() {
        const m = this._transform.getMatrix();
        // compared rather than subtracted: with huge scales the products overflow to Infinity,
        // which still means invertible
        return m.every(Number.isFinite) && m[0] * m[3] !== m[1] * m[2];
    }
    /**
     * The device-space edges of the stroke outline of `path` (in device space), to fill with the
     * nonzero rule, or null if the current transform can't be inverted.
     */
    strokeOutline(path) {
        // the stroke is traced in the user space of the transform in effect now, which need not
        // be the one the path was built with: scale(2, 1) makes vertical lines twice as thick
        const m = this._transform.getMatrix();
        const det = m[0] * m[3] - m[1] * m[2];
        if (!det || !Number.isFinite(det))
            return null;
        const inverse = this._transform.cloneTransform();
        inverse.invert();
        const subpaths = pathToSubpaths(path, (pt) => inverse.transformPoint(pt));
        const polygons = (0, stroke_js_1.strokePolygons)(subpaths, {
            width: this._lineWidth,
            cap: this._lineCap,
            join: this._lineJoin,
            miterLimit: this._miterLimit,
            tolerance: 0.125 / Math.sqrt(Math.abs(det)),
        });
        const lines = [];
        for (const poly of polygons) {
            const pts = poly.map((pt) => this._transform.transformPoint(new point_js_1.Point(pt.x, pt.y)));
            for (let i = 0; i < pts.length; i++)
                lines.push(new line_js_1.Line(pts[i], pts[(i + 1) % pts.length]));
        }
        return lines;
    }
    isPointInPath(...args) {
        (0, path_js_1.requireArgs)(args.length, 2, "isPointInPath");
        // a Path2D first, or four arguments, means the (path, x, y, fillRule) overload
        const withPath = args[0] instanceof path2d_js_1.Path2D || args.length >= 4;
        if (withPath && !(args[0] instanceof path2d_js_1.Path2D)) {
            throw new TypeError("isPointInPath: argument 1 is not a Path2D");
        }
        const [x, y, fillRule] = withPath ? args.slice(1) : args;
        const rule = parseFillRule(fillRule === undefined ? "nonzero" : fillRule);
        if (!(0, path_js_1.allFinite)(x, y) || !this.transformInvertible())
            return false;
        const path = this.devicePath(withPath ? args[0] : undefined);
        return pointInLines(pathToFillLines(path), Number(x), Number(y), rule);
    }
    isPointInStroke(...args) {
        (0, path_js_1.requireArgs)(args.length, 2, "isPointInStroke");
        const withPath = args[0] instanceof path2d_js_1.Path2D || args.length >= 3;
        if (withPath && !(args[0] instanceof path2d_js_1.Path2D)) {
            throw new TypeError("isPointInStroke: argument 1 is not a Path2D");
        }
        const [x, y] = withPath ? args.slice(1) : args;
        if (!(0, path_js_1.allFinite)(x, y))
            return false;
        const lines = this.strokeOutline(this.devicePath(withPath ? args[0] : undefined));
        return !!lines && pointInLines(lines, Number(x), Number(y), "nonzero");
    }
    /**
     * Draw a line using the correct anti-aliased, or non-anti-aliased line drawing function based on the value of {@link imageSmoothingEnabled}
     *
     * @param {Line} line A set of co-ordinates representing the start and end of the line. You can also pass a plain js object if you wish
     * @example
     * //All of the following are valid:
     * ctx.drawLine({start: {x: 20, y:42}, end: {x: 20, y:90}})
     * ctx.drawLine(new Line(new Point(20, 42), new Point(20, 90)))
     * ctx.drawLine(new Line(20, 42, 20, 90))
     *
     * @returns {void}
     *
     * @memberof Context
     */
    drawLine(line) {
        if (line.is_invalid())
            return console.error("cannot draw line", line);
        this.imageSmoothingEnabled
            ? this.drawLine_aa(line)
            : this.drawLine_noaa(line);
    }
    /**
     *
     * Draw a line without anti-aliasing using Bresenham's algorithm
     *
     * @param {Line} line A set of co-ordinates representing the start and end of the line. You can also pass a plain js object if you wish
     * @example
     * //All of the following are valid:
     * ctx.drawLine({start: {x: 20, y:42}, end: {x: 20, y:90}})
     * ctx.drawLine(new Line(new Point(20, 42), new Point(20, 90)))
     * ctx.drawLine(new Line(20, 42, 20, 90))
     *
     * @returns {void}
     *
     * @memberof Context
     */
    drawLine_noaa(line) {
        // Bresenham's from Rosetta Code
        let x0 = Math.floor(line.start.x);
        let y0 = Math.floor(line.start.y);
        const x1 = Math.floor(line.end.x);
        const y1 = Math.floor(line.end.y);
        const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
        const dy = Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
        let err = (dx > dy ? dx : -dy) / 2;
        while (true) {
            this.strokePixel(x0, y0);
            if (x0 === x1 && y0 === y1)
                break;
            const e2 = err;
            if (e2 > -dx) {
                err -= dy;
                x0 += sx;
            }
            if (e2 < dy) {
                err += dx;
                y0 += sy;
            }
        }
    }
    /**
     * Draw Line Anti-aliased
     *
     * Draw anti-aliased line using Bresenham's algorithm
     *
     *
     * @param {Line} line A set of co-ordinates representing the start and end of the line. You can also pass a plain js object if you wish
     * @example
     * //All of the following are valid:
     * ctx.drawLine({start: {x: 20, y:42}, end: {x: 20, y:90}})
     * ctx.drawLine(new Line(new Point(20, 42), new Point(20, 90)))
     * ctx.drawLine(new Line(20, 42, 20, 90))
     *
     * @memberof Context
     */
    drawLine_aa(line) {
        let width = this._lineWidth;
        let x0 = Math.floor(line.start.x);
        let y0 = Math.floor(line.start.y);
        let x1 = Math.floor(line.end.x);
        let y1 = Math.floor(line.end.y);
        let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
        let dy = Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
        let err = dx - dy, e2, x2, y2;
        let ed = dx + dy === 0 ? 1 : Math.sqrt(dx * dx + dy * dy);
        let rgb = (0, uint32_js_1.and)(this.calculateRGBA_stroke(x0, y0), 0xffffff00);
        let a1 = (0, uint32_js_1.and)(this.calculateRGBA_stroke(x0, y0), 0x000000ff);
        for (width = (width + 1) / 2;;) {
            const alpha = ~~Math.max(0, 255 * (Math.abs(err - dx + dy) / ed - width + 1));
            const a2 = 255 - alpha;
            const color = (0, uint32_js_1.or)(rgb, (a1 * a2) / 255);
            this.fillPixelWithColor(x0, y0, color);
            e2 = err;
            x2 = x0;
            if (2 * e2 >= -dx) {
                for (e2 += dy, y2 = y0; e2 < ed * width && (y1 !== y2 || dx > dy); e2 += dx) {
                    const alpha = ~~Math.max(0, 255 * (Math.abs(e2) / ed - width + 1));
                    const a2 = 255 - alpha;
                    const color = (0, uint32_js_1.or)(rgb, (a1 * a2) / 255);
                    this.fillPixelWithColor(x0, (y2 += sy), color);
                }
                if (x0 === x1)
                    break;
                e2 = err;
                err -= dy;
                x0 += sx;
            }
            if (2 * e2 <= dy) {
                for (e2 = dx - e2; e2 < ed * width && (x1 !== x2 || dx < dy); e2 += dy) {
                    const alpha = ~~Math.max(0, 255 * (Math.abs(e2) / ed - width + 1));
                    const a2 = 255 - alpha;
                    const color = (0, uint32_js_1.or)(rgb, (a1 * a2) / 255);
                    this.fillPixelWithColor((x2 += sx), y0, color);
                }
                if (y0 === y1)
                    break;
                err += dx;
                y0 += sy;
            }
        }
    }
    fill(...args) {
        const [path, fillRule] = this.pathAndRule(args, "fill");
        const rule = parseFillRule(fillRule);
        // every subpath is filled as if closed, without changing the path itself
        const lines = pathToFillLines(path);
        this.paint(() => this.imageSmoothingEnabled ? this.fill_aa(lines, rule) : this.fill_noaa(lines, rule));
    }
    /**
     * Fill Anti-aliased
     *
     * @returns {void}
     *
     * @memberof Context
     */
    fill_aa(lines, rule = "evenodd") {
        const bounds = calcMinimumBounds(lines);
        const width = this._bitmap.width;
        // iterate whole pixel rows; the bounds are fractional, so rows must be snapped
        const startY = Math.min(Math.floor(bounds.y2), this._bitmap.height - 1);
        const endY = Math.max(Math.floor(bounds.y), 0);
        // horizontal coverage for the current row, summed over every span before compositing,
        // so spans that meet inside one pixel (e.g. a path that doubles back on itself)
        // don't leave a seam from compositing two partial coverages separately
        const coverage = new Float64Array(width);
        for (let j = startY; j >= endY; j--) {
            // sample each scanline at the pixel centre (j + 0.5), as browsers do
            const ints = calcSpans(lines, j + 0.5, rule);
            let minX = width;
            let maxX = -1;
            for (let i = 0; i + 1 < ints.length; i += 2) {
                const a = Math.max(0, Math.min(width, ints[i]));
                const b = Math.max(0, Math.min(width, ints[i + 1]));
                if (!(b > a))
                    continue;
                const start = Math.floor(a);
                const end = Math.floor(b);
                if (start === end) {
                    coverage[start] += b - a;
                }
                else {
                    coverage[start] += 1 - fract(a);
                    for (let ii = start + 1; ii < end; ii++)
                        coverage[ii] += 1;
                    if (end < width)
                        coverage[end] += fract(b);
                }
                minX = Math.min(minX, start);
                maxX = Math.max(maxX, Math.min(end, width - 1));
            }
            for (let ii = minX; ii <= maxX; ii++) {
                const cov = coverage[ii];
                coverage[ii] = 0;
                if (cov <= 0)
                    continue;
                const col = this.calculateRGBA(ii, j);
                // floating-point error can leave a fully covered pixel a hair short of 1
                if (cov >= 1 - 1e-9) {
                    this.fillPixelWithColor(ii, j, col);
                }
                else {
                    const rgb = (0, uint32_js_1.and)(col, 0xffffff00);
                    const alpha = (0, uint32_js_1.and)(col, 0xff);
                    this.fillPixelWithColor(ii, j, (0, uint32_js_1.or)(rgb, cov * alpha));
                }
            }
        }
    }
    /**
     * Fill No Anti-aliased
     *
     * @returns {void}
     *
     * @memberof Context
     */
    fill_noaa(lines, rule = "evenodd") {
        const bounds = calcMinimumBounds(lines);
        const width = this._bitmap.width;
        // iterate whole pixel rows; the bounds are fractional, so rows must be snapped
        const startY = Math.min(Math.floor(bounds.y2), this._bitmap.height - 1);
        const endY = Math.max(Math.floor(bounds.y), 0);
        for (let j = startY; j >= endY; j--) {
            // sample each scanline at the pixel centre (j + 0.5), as browsers do
            const ints = calcSpans(lines, j + 0.5, rule);
            for (let i = 0; i + 1 < ints.length; i += 2) {
                // paint the pixels whose centres (ii + 0.5) fall inside [start, end)
                const first = Math.max(0, Math.ceil(ints[i] - 0.5));
                const last = Math.min(width - 1, Math.ceil(ints[i + 1] - 0.5) - 1);
                for (let ii = first; ii <= last; ii++) {
                    this.fillPixelWithColor(ii, j, this.calculateRGBA(ii, j));
                }
            }
        }
    }
    /**
     * Pixel Inside Clip
     *
     * technically this is not correct as the default algorithm for
     * html canvas is supposed to be the non-zero winding rule instead
     *
     *
     * @param {number} x
     * @param {number} y
     *
     * @returns {void}
     *
     * @memberof Context
     */
    pixelInsideClip(x, y) {
        if (!this._clip)
            return true;
        //turn into a list of lines
        // calculate intersections with a horizontal line at j
        return this._clip.every(({ lines, rule }) => {
            // test the pixel centre (x + 0.5, y + 0.5) so clipping agrees with fill_aa/fill_noaa
            const spans = calcSpans(lines, y + 0.5, rule);
            for (let i = 0; i + 1 < spans.length; i += 2) {
                if (spans[i] < x + 0.5 && x + 0.5 <= spans[i + 1])
                    return true;
            }
            return false;
        });
    }
    /**
     *  Draws a text string at the specified coordinates, filling the string's characters with the current foreground color
     *
     *
     * @param {string} text A string specifying the text string to render into the context. The text is rendered using the settings specified by {@link font}.
     * @param {number} x    The x -coordinate of the point at which to begin drawing the text, in pixels.
     * @param {number} y    The y-coordinate of the point at which to begin drawing the text, in pixels.
     * @param {number} maxWidth If given, the text is squeezed horizontally to fit this width.
     *
     * @returns {void}
     *
     * @memberof Context
     */
    fillText(text, x, y, maxWidth) {
        (0, path_js_1.requireArgs)(arguments.length, 3, "fillText");
        const max = maxWidth === undefined ? undefined : Number(maxWidth);
        // glyphs are filled one at a time, so composite them together as one shape
        this.paint(() => TEXT.processTextPath(this, text, x, y, true, this.textAlign, this.textBaseline, max));
    }
    /**
     * Draws the outlines of the characters of a specified text string at the given (x, y) position.
     *
     * @param {string} text The text to draw using the current {@link font} values.
     * @param {number} x    The x axis of the coordinate for the text starting point.
     * @param {number} y    The y axis of the coordinate for the text starting point.
     * @param {number} maxWidth If given, the text is squeezed horizontally to fit this width.
     *
     * @returns {void}
     *
     * @memberof Context
     */
    strokeText(text, x, y, maxWidth) {
        (0, path_js_1.requireArgs)(arguments.length, 3, "strokeText");
        const max = maxWidth === undefined ? undefined : Number(maxWidth);
        // glyphs are filled one at a time, so composite them together as one shape
        this.paint(() => TEXT.processTextPath(this, text, x, y, false, this.textAlign, this.textBaseline, max));
    }
}
exports.Context = Context;
/**
 * Returns the decimal portion of a given floating point number
 *
 * @param {number} v The number to return the declimal fration of
 * @example
 * console.log(fract(12.35))
 * // Prints out 0.34999999999999964
 *
 * @returns {number}
 */
/** True if (px, py) lies inside (or on the edge of) a convex quad, regardless of winding. */
function insideConvexQuad(quad, px, py) {
    let sign = 0;
    for (let i = 0; i < quad.length; i++) {
        const a = quad[i];
        const b = quad[(i + 1) % quad.length];
        const cross = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
        if (cross === 0)
            continue;
        const s = Math.sign(cross);
        if (sign === 0)
            sign = s;
        else if (s !== sign)
            return false;
    }
    return true;
}
function fract(v) {
    return v - Math.floor(v);
}
/**
 * Convert a path of points to an array of lines
 *
 * @param {Array} path List of sub-paths
 *
 * @returns {Array<Line>}
 */
/** The lines of a path as filled: each subpath is implicitly closed back to its start. */
function pathToFillLines(path) {
    var _a;
    const lines = [];
    let start = null;
    let curr = null;
    const close = () => {
        if (start && curr && !curr.equals(start))
            lines.push(new line_js_1.Line(curr, start));
    };
    for (const cmd of path) {
        if (cmd[0] === types_js_1.PATH_COMMAND.MOVE) {
            close();
            start = curr = cmd[1];
            continue;
        }
        for (const line of pathToLines([[types_js_1.PATH_COMMAND.MOVE, curr], cmd]))
            lines.push(line);
        curr = (_a = cmd[3]) !== null && _a !== void 0 ? _a : cmd[1];
    }
    close();
    return lines;
}
/**
 * Whether (x, y) is inside the polygon edges `lines` under `rule`, counting points on an edge
 * as inside. Infinite coordinates (from a huge transform) are clamped to the largest finite
 * number so the arithmetic stays finite.
 */
function pointInLines(lines, x, y, rule) {
    const clamp = (v) => Math.max(-Number.MAX_VALUE, Math.min(Number.MAX_VALUE, v));
    const ON_EDGE = 1e-6;
    let winding = 0;
    let crossings = 0;
    for (const line of lines) {
        const ax = clamp(line.start.x);
        const ay = clamp(line.start.y);
        const bx = clamp(line.end.x);
        const by = clamp(line.end.y);
        // on the edge: within its bounding box and (almost) on its line
        if (x >= Math.min(ax, bx) - ON_EDGE &&
            x <= Math.max(ax, bx) + ON_EDGE &&
            y >= Math.min(ay, by) - ON_EDGE &&
            y <= Math.max(ay, by) + ON_EDGE) {
            const dx = bx - ax;
            const dy = by - ay;
            const len = Math.hypot(dx, dy);
            if (len === 0 || Math.abs(dx * (y - ay) - dy * (x - ax)) <= ON_EDGE * len)
                return true;
        }
        // a ray to the right crosses edges that span y (half-open, so shared vertices count once)
        if (ay <= y !== by <= y) {
            const cx = ax + ((y - ay) / (by - ay)) * (bx - ax);
            if (cx > x) {
                crossings++;
                winding += by > ay ? 1 : -1;
            }
        }
    }
    return rule === "evenodd" ? crossings % 2 === 1 : winding !== 0;
}
function pathToLines(path) {
    const lines = [];
    let curr = null;
    path.forEach(function (cmd) {
        if (cmd[0] === types_js_1.PATH_COMMAND.MOVE) {
            curr = cmd[1];
        }
        if (cmd[0] === types_js_1.PATH_COMMAND.LINE || cmd[0] === types_js_1.PATH_COMMAND.CLOSE) {
            const pt = cmd[1];
            if (!(0, path_js_1.samePoint)(curr, pt))
                lines.push(new line_js_1.Line(curr, pt));
            curr = pt;
        }
        if (cmd[0] === types_js_1.PATH_COMMAND.BEZIER_CURVE) {
            for (const pt of flattenCubic(curr, cmd[1], cmd[2], cmd[3])) {
                lines.push(new line_js_1.Line(curr, pt));
                curr = pt;
            }
        }
    });
    return lines;
}
/**
 * Split a device-space path into the subpaths to stroke, in the space given by `toUser`.
 * Curves are flattened to lines, consecutive duplicate points are dropped, and a subpath
 * that is only a moveTo (no segments, not even zero-length ones) is left out.
 */
function pathToSubpaths(path, toUser) {
    var _a;
    const subpaths = [];
    let sub = null;
    let curr = null;
    const finish = () => {
        if (sub && sub.segments > 0) {
            subpaths.push({ points: sub.points, tangents: sub.tangents, closed: sub.closed });
        }
        sub = null;
    };
    const start = (pt) => {
        finish();
        sub = { points: [toUser(pt)], tangents: [null], closed: false, segments: 0 };
    };
    // `tangent` (device space) marks a point inside a curve, where the stroke bends rather
    // than joins
    const lineTo = (pt, tangent = null) => {
        if (!sub)
            start(curr);
        sub.segments++;
        const u = toUser(new point_js_1.Point(pt.x, pt.y));
        let t = null;
        if (tangent && (tangent.x || tangent.y)) {
            const v = toUser(new point_js_1.Point(pt.x + tangent.x, pt.y + tangent.y));
            t = new point_js_1.Point(v.x - u.x, v.y - u.y);
        }
        const last = sub.points.length - 1;
        if ((0, path_js_1.samePoint)(sub.points[last], u)) {
            if (!t)
                sub.tangents[last] = null; // a corner wins over a curve point
            return;
        }
        sub.points.push(u);
        sub.tangents.push(t);
    };
    for (const cmd of path) {
        if (cmd[0] === types_js_1.PATH_COMMAND.MOVE) {
            start(cmd[1]);
        }
        else if (cmd[0] === types_js_1.PATH_COMMAND.LINE) {
            lineTo(cmd[1]);
        }
        else if (cmd[0] === types_js_1.PATH_COMMAND.BEZIER_CURVE) {
            const curve = [curr, cmd[1], cmd[2], cmd[3]];
            const { points: pts, params: ts } = flattenCubicWithParams(curr, cmd[1], cmd[2], cmd[3]);
            // tiny first and last segments that follow the curve's true end tangents, so caps and
            // joins at its ends are square to the curve even for very wide lines
            const eps = 1e-4;
            const at = (t) => lineTo(cubicAt(curve, t), cubicTangent(curve, t));
            at(eps);
            for (let i = 0; i < pts.length - 1; i++)
                at(ts[i]);
            at(1 - eps);
            lineTo(cmd[3]);
        }
        else if (cmd[0] === types_js_1.PATH_COMMAND.CLOSE) {
            if (sub) {
                lineTo(cmd[1]);
                sub.closed = true;
            }
            // closing starts a new subpath at the closed one's first point
            start(cmd[1]);
        }
        curr = (_a = cmd[3]) !== null && _a !== void 0 ? _a : cmd[1];
    }
    finish();
    return subpaths;
}
/** The point at parameter t on a cubic Bézier curve. */
function cubicAt(p, t) {
    const u = 1 - t;
    const a = u * u * u;
    const b = 3 * u * u * t;
    const c = 3 * u * t * t;
    const d = t * t * t;
    return new point_js_1.Point(a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x, a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y);
}
/** The derivative of a cubic Bézier curve at parameter t. */
function cubicTangent(p, t) {
    const u = 1 - t;
    const a = 3 * u * u;
    const b = 6 * u * t;
    const c = 3 * t * t;
    return new point_js_1.Point(a * (p[1].x - p[0].x) + b * (p[2].x - p[1].x) + c * (p[3].x - p[2].x), a * (p[1].y - p[0].y) + b * (p[2].y - p[1].y) + c * (p[3].y - p[2].y));
}
/**
 * Flatten a cubic Bézier curve into points (excluding p0, ending with p3) that stay within
 * 0.1 pixel of it.
 */
function flattenCubic(p0, p1, p2, p3) {
    return flattenCubicWithParams(p0, p1, p2, p3).points;
}
/** flattenCubic, also giving the curve parameter t of each point. */
function flattenCubicWithParams(p0, p1, p2, p3) {
    // Roger Willcocks' bound: the curve is within sqrt(flatness / 16) of its chord
    const FLATNESS = 16 * 0.1 * 0.1;
    const MAX_DEPTH = 16; // at most 65536 segments, however large the curve
    const out = [];
    const params = [];
    const recurse = (a, b, c, d, depth, t0, t1) => {
        const ux = Math.max((3 * b.x - 2 * a.x - d.x) ** 2, (3 * c.x - 2 * d.x - a.x) ** 2);
        const uy = Math.max((3 * b.y - 2 * a.y - d.y) ** 2, (3 * c.y - 2 * d.y - a.y) ** 2);
        if (ux + uy <= FLATNESS || depth >= MAX_DEPTH || !Number.isFinite(ux + uy)) {
            out.push(new point_js_1.Point(d.x, d.y));
            params.push(t1);
            return;
        }
        const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
        const ab = mid(a, b);
        const bc = mid(b, c);
        const cd = mid(c, d);
        const abc = mid(ab, bc);
        const bcd = mid(bc, cd);
        const m = mid(abc, bcd);
        const tm = (t0 + t1) / 2;
        recurse(a, ab, abc, m, depth + 1, t0, tm);
        recurse(m, bcd, cd, d, depth + 1, tm, t1);
    };
    recurse(p0, p1, p2, p3, 0, 0, 1);
    return { points: out, params };
}
/**
 * Calculate Minimum Bounds
 *
 * @param {Array} lines
 *
 * @ignore
 *
 * @returns {{x: Number.MAX_VALUE, y: Number.MAX_VALUE, x2: Number.MIN_VALUE, y2: Number.MIN_VALUE}}
 */
function calcMinimumBounds(lines) {
    const bounds = {
        x: Number.MAX_VALUE,
        y: Number.MAX_VALUE,
        x2: Number.MIN_VALUE,
        y2: Number.MIN_VALUE,
    };
    function checkPoint(pt) {
        bounds.x = Math.min(bounds.x, pt.x);
        bounds.y = Math.min(bounds.y, pt.y);
        bounds.x2 = Math.max(bounds.x2, pt.x);
        bounds.y2 = Math.max(bounds.y2, pt.y);
    }
    lines.forEach(function (line) {
        checkPoint(line.start);
        checkPoint(line.end);
    });
    return bounds;
}
/**
 * Calculate Sorted Intersections
 *
 *
 *
 * @param {Array} lines An {@link Array} of Line
 * @param {number} y
 *
 * @ignore
 *
 * @returns {Array}
 */
function calcSpans(lines, y, rule) {
    if (rule === "evenodd")
        return calcSortedIntersections(lines, y);
    const crossings = [];
    for (let i = 0; i < lines.length; i++) {
        const A = lines[i].start;
        const B = lines[i].end;
        // same half-open crossing test as calcSortedIntersections
        if ((A.y < y && B.y >= y) || (B.y < y && A.y >= y)) {
            const x = A.x + ((y - A.y) / (B.y - A.y)) * (B.x - A.x);
            crossings.push({ x, dir: B.y > A.y ? 1 : -1 });
        }
    }
    crossings.sort((a, b) => a.x - b.x);
    // emit [start, end] pairs where the winding number is non-zero
    const spans = [];
    let winding = 0;
    for (const { x, dir } of crossings) {
        const was = winding;
        winding += dir;
        if (was === 0 && winding !== 0) {
            // a span starting where the last one ended (two shapes sharing an edge) continues it
            if (spans.length && x - spans[spans.length - 1] < 1e-9)
                spans.pop();
            else
                spans.push(x);
        }
        else if (was !== 0 && winding === 0)
            spans.push(x);
    }
    return spans;
}
function calcSortedIntersections(lines, y) {
    const xlist = [];
    for (let i = 0; i < lines.length; i++) {
        const A = lines[i].start;
        const B = lines[i].end;
        if ((A.y < y && B.y >= y) || (B.y < y && A.y >= y)) {
            const xval = A.x + ((y - A.y) / (B.y - A.y)) * (B.x - A.x);
            xlist.push(xval);
        }
    }
    return xlist.sort(function (a, b) {
        return a - b;
    });
}
