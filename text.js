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
exports.debug_list_of_fonts = void 0;
exports.registerFont = registerFont;
exports.processTextPath = processTextPath;
exports.measureText = measureText;
const fs = __importStar(require("node:fs"));
const opentype = __importStar(require("opentype.js"));
const font_js_1 = require("./font.js");
/** Map containing all the fonts available for use */
const _fonts = {};
class RegisteredFont {
    constructor(binaryPath, family, weight, style, variant) {
        this.binary = binaryPath;
        this.family = family;
        this.weight = weight;
        this.style = style;
        this.variant = variant;
        this.loaded = false;
        this.font = null;
    }
    _load(cb) {
        if (this.loaded) {
            if (cb)
                cb();
            return;
        }
        const onLoad = function (err, font) {
            if (err)
                throw new Error("Could not load font: " + err);
            this.loaded = true;
            this.font = font;
            if (cb)
                cb();
        }.bind(this);
        opentype.load(this.binary, onLoad);
    }
    loadSync() {
        if (this.loaded) {
            return this;
        }
        try {
            this.font = opentype.loadSync(this.binary);
            this.loaded = true;
            return this;
        }
        catch (err) {
            throw new Error("Could not load font: " + err);
        }
    }
    load() {
        return this.loadPromise();
    }
    loadPromise() {
        return new Promise((res, _rej) => {
            this._load(() => res());
        });
    }
}
/**
 * Register Font
 *
 * @returns Font instance
 */
function registerFont(
/** Path to the font binary file(.eot, .ttf etc.) */
binaryPath, 
/** The name to give the font */
family, 
/** The font weight to use */
weight, 
/** Font style */
style, 
/** Font variant */
variant) {
    _fonts[family] = new RegisteredFont(binaryPath, family, weight, style, variant);
    return _fonts[family];
}
/**@ignore */
exports.debug_list_of_fonts = _fonts;
/**
 * Find the registered font for a context font: the first family in its list that is registered,
 * or else the first registered font.
 */
function findFont(font) {
    var _a;
    const families = (_a = font.families) !== null && _a !== void 0 ? _a : [{ name: font.family, quoted: false }];
    for (const family of families) {
        if (_fonts[family.name] && !(0, font_js_1.isGenericFamily)(family))
            return _fonts[family.name];
    }
    // a generic family such as serif can still name a registered font
    for (const family of families) {
        if (_fonts[family.name])
            return _fonts[family.name];
    }
    return _fonts[Object.keys(_fonts)[0]];
}
/** start and end resolved to left or right by the context's direction. */
function physicalAlign(align, ctx) {
    if (align === "left" || align === "right" || align === "center")
        return align;
    const rtl = ctx.direction === "rtl";
    return (align === "start") !== rtl ? "left" : "right";
}
const isWordSeparator = (ch) => ch === " " || ch === "\u00a0";
/**
 * Lays out text with the context's letterSpacing and wordSpacing. Without spacing, glyphs come
 * from opentype.js's shaping (so ligatures apply); with spacing, there is one glyph per character.
 */
function layoutText(font, text, size, ctx) {
    const scale = size / font.unitsPerEm;
    const spacing = ctx._spacingPx();
    const glyphs = [];
    // advances are summed in font units and scaled once, so widths don't pick up rounding error
    let units = 0;
    let extra = 0;
    if (spacing.letter === 0 && spacing.word === 0) {
        // pass the render options explicitly: with no options, opentype.js 1.3.4 applies GSUB
        // features in a way that throws for fonts using lookups it doesn't support (e.g. Lato)
        // (@types/opentype.js omits the options parameter)
        const otFont = font;
        for (const glyph of otFont.stringToGlyphs(text, otFont.defaultRenderOptions)) {
            glyphs.push({ glyph, x: units * scale });
            units += glyph.advanceWidth;
        }
        return { glyphs, width: units * scale };
    }
    for (const ch of text) {
        const glyph = font.charToGlyph(ch);
        glyphs.push({ glyph, x: units * scale + extra });
        units += glyph.advanceWidth;
        extra += spacing.letter + (isWordSeparator(ch) ? spacing.word : 0);
    }
    return { glyphs, width: units * scale + extra };
}
/** Text width when no font is available: half an em per character, plus spacing. */
function fallbackWidth(text, size, ctx) {
    const spacing = ctx._spacingPx();
    let width = 0;
    for (const ch of text)
        width += size / 2 + spacing.letter + (isWordSeparator(ch) ? spacing.word : 0);
    return width;
}
/** Process Text Path */
function processTextPath(
/** The {@link Context} to paint on */
ctx, 
/** The text to write to the given Context */
text, 
/** X position */
x, 
/** Y position */
y, 
/** Indicates wether or not the font should be filled */
fill, hAlign, vAlign, 
/** If given, the text is squeezed horizontally to fit this width; nothing is drawn if it isn't positive */
maxWidth) {
    if (maxWidth !== undefined && !(maxWidth > 0))
        return;
    const font = findFont(ctx._font);
    if (!font) {
        warnOnce(`no fonts registered; cannot draw text in "${ctx._font.family}"`);
        return;
    }
    if (!font.loaded) {
        warnOnce(`font "${font.family}" is not loaded yet; call load() or loadSync() before drawing`);
        return;
    }
    text = prepareText(text);
    const size = ctx._font.size;
    const layout = layoutText(font.font, text, size, ctx);
    const scaleX = maxWidth !== undefined && layout.width > maxWidth ? maxWidth / layout.width : 1;
    const drawnWidth = layout.width * scaleX;
    // move from the alignment point to the start of the text on the alphabetic baseline
    const align = physicalAlign(hAlign, ctx);
    if (align === "right")
        x = x - drawnWidth;
    if (align === "center")
        x = x - drawnWidth / 2;
    y = y + baselineCoordinate(fontMetrics(font, size), vAlign);
    // glyph outlines are laid out from x = 0, then squeezed to fit maxWidth
    const commands = [];
    if (ctx._spacingPx().letter === 0 && ctx._spacingPx().word === 0) {
        commands.push(...font.font.getPath(text, 0, y, size).commands);
    }
    else {
        for (const g of layout.glyphs)
            commands.push(...g.glyph.getPath(g.x, y, size).commands);
    }
    const px = (cx) => x + cx * scaleX;
    // build every contour into one path and fill it once: a glyph's inner contours wind the
    // opposite way to its outer ones, so the nonzero rule cuts out holes such as the middle of an o
    ctx.beginPath();
    commands.forEach(function (cmd) {
        switch (cmd.type) {
            case "M":
                ctx.moveTo(px(cmd.x), cmd.y);
                break;
            case "Q":
                ctx.quadraticCurveTo(px(cmd.x1), cmd.y1, px(cmd.x), cmd.y);
                break;
            case "L":
                ctx.lineTo(px(cmd.x), cmd.y);
                break;
            case "C":
                ctx.bezierCurveTo(px(cmd.x1), cmd.y1, px(cmd.x2), cmd.y2, px(cmd.x), cmd.y);
                break;
            case "Z":
                ctx.closePath();
                break;
        }
    });
    if (fill)
        ctx.fill();
    else
        ctx.stroke();
}
const warned = new Set();
/** Warn about a problem once, rather than for every glyph or call. */
function warnOnce(message) {
    if (warned.has(message))
        return;
    warned.add(message);
    // eslint-disable-next-line no-console
    console.warn("pureimage: " + message);
}
/**
 * Canvas text preparation: ASCII whitespace (tab, LF, FF, CR) becomes a space. U+0000 is
 * dropped so it takes up no space, as in browsers; other characters are drawn as-is.
 */
function prepareText(text) {
    return String(text)
        .replace(/[\t\n\f\r]/g, " ")
        .replace(/\u0000/g, "");
}
/** Read the horizontal baselines from a font's BASE table, if it has one. */
function readBaselines(binaryPath) {
    var _a;
    try {
        const b = fs.readFileSync(binaryPath);
        const numTables = b.readUInt16BE(4);
        let base = -1;
        for (let i = 0; i < numTables; i++) {
            const rec = 12 + 16 * i;
            if (b.toString("latin1", rec, rec + 4) === "BASE")
                base = b.readUInt32BE(rec + 8);
        }
        if (base < 0)
            return null;
        const axis = base + b.readUInt16BE(base + 4); // horizAxisOffset
        if (axis === base)
            return null;
        const tagList = axis + b.readUInt16BE(axis);
        const scriptList = axis + b.readUInt16BE(axis + 2);
        const tags = [];
        for (let i = 0; i < b.readUInt16BE(tagList); i++) {
            tags.push(b.toString("latin1", tagList + 2 + 4 * i, tagList + 6 + 4 * i));
        }
        if (b.readUInt16BE(scriptList) === 0)
            return null;
        // use the first script (usually DFLT or latn)
        const script = scriptList + b.readUInt16BE(scriptList + 6);
        const valuesOffset = b.readUInt16BE(script);
        if (valuesOffset === 0)
            return null;
        const values = script + valuesOffset;
        const coords = {};
        const count = b.readUInt16BE(values + 2);
        for (let i = 0; i < count && i < tags.length; i++) {
            const coord = values + b.readUInt16BE(values + 4 + 2 * i);
            coords[tags[i]] = b.readInt16BE(coord + 2);
        }
        const romn = (_a = coords.romn) !== null && _a !== void 0 ? _a : 0;
        return {
            hanging: coords.hang !== undefined ? coords.hang - romn : undefined,
            ideographic: coords.ideo !== undefined ? coords.ideo - romn : undefined,
        };
    }
    catch {
        return null;
    }
}
function fontMetrics(font, size) {
    const f = font.font;
    const scale = size / f.unitsPerEm;
    const os2 = f.tables.os2;
    // like browsers, prefer the typographic metrics when the font asks for them (USE_TYPO_METRICS)
    const useTypo = os2 && (os2.fsSelection & 0x80) !== 0;
    const ascentUnits = useTypo ? os2.sTypoAscender : f.ascender;
    const descentUnits = -(useTypo ? os2.sTypoDescender : f.descender);
    const ascent = ascentUnits * scale;
    const descent = descentUnits * scale;
    // the em box is the font's ascent:descent ratio scaled to exactly one em
    const total = ascentUnits + descentUnits;
    const emAscent = total > 0 ? (size * ascentUnits) / total : size;
    if (font.baselines === undefined)
        font.baselines = readBaselines(font.binary);
    const base = font.baselines;
    return {
        ascent,
        descent,
        emAscent,
        emDescent: size - emAscent,
        hanging: (base === null || base === void 0 ? void 0 : base.hanging) !== undefined ? base.hanging * scale : ascent * 0.8,
        ideographic: (base === null || base === void 0 ? void 0 : base.ideographic) !== undefined ? base.ideographic * scale : -descent,
    };
}
/** The position of a textBaseline, upwards from the alphabetic baseline. */
function baselineCoordinate(m, baseline) {
    switch (baseline) {
        case "top":
            return m.emAscent;
        case "hanging":
            return m.hanging;
        case "middle":
            return (m.emAscent - m.emDescent) / 2;
        case "ideographic":
            return m.ideographic;
        case "bottom":
            return -m.emDescent;
        default:
            return 0;
    }
}
/** Measure text in the context's current font, relative to its textAlign and textBaseline. */
function measureText(
/** The {@link Context} whose font, textAlign and textBaseline are used */
ctx, 
/** The text to measure */
text) {
    const font = findFont(ctx._font);
    text = prepareText(text);
    const size = ctx._font.size;
    if (!font || !font.font) {
        warnOnce(`can't measure text: font "${ctx._font.family}" is not registered and loaded`);
        return fallbackMetrics(fallbackWidth(text, size, ctx), size, physicalAlign(ctx.textAlign, ctx));
    }
    const layout = layoutText(font.font, text, size, ctx);
    const width = layout.width;
    const m = fontMetrics(font, size);
    const ref = baselineCoordinate(m, ctx.textBaseline);
    const align = physicalAlign(ctx.textAlign, ctx);
    const alignX = align === "right" ? width : align === "center" ? width / 2 : 0;
    // ink bounds; path coordinates grow downwards, and an empty path has an all-zero box
    let x1 = 0;
    let y1 = 0;
    let x2 = 0;
    let y2 = 0;
    let first = true;
    // whitespace without a glyph in this font is blank, as with a fallback font
    const inkText = text.replace(/\s/g, " ");
    for (const g of layoutText(font.font, inkText, size, ctx).glyphs) {
        const box = g.glyph.getPath(g.x, 0, size).getBoundingBox();
        if (box.x1 === 0 && box.x2 === 0 && box.y1 === 0 && box.y2 === 0)
            continue;
        if (first)
            ({ x1, y1, x2, y2 } = box);
        else {
            x1 = Math.min(x1, box.x1);
            y1 = Math.min(y1, box.y1);
            x2 = Math.max(x2, box.x2);
            y2 = Math.max(y2, box.y2);
        }
        first = false;
    }
    return {
        width,
        actualBoundingBoxLeft: alignX - x1,
        actualBoundingBoxRight: x2 - alignX,
        actualBoundingBoxAscent: -y1 - ref,
        actualBoundingBoxDescent: y2 + ref,
        fontBoundingBoxAscent: m.ascent - ref,
        fontBoundingBoxDescent: m.descent + ref,
        emHeightAscent: m.emAscent - ref,
        emHeightDescent: m.emDescent + ref,
        hangingBaseline: m.hanging - ref,
        alphabeticBaseline: -ref,
        ideographicBaseline: m.ideographic - ref,
    };
}
/** Approximate metrics when no font is available. */
function fallbackMetrics(width, size, align) {
    const ascent = size * 0.8;
    const descent = size * 0.2;
    const alignX = align === "right" ? width : align === "center" ? width / 2 : 0;
    return {
        width,
        actualBoundingBoxLeft: alignX,
        actualBoundingBoxRight: width - alignX,
        actualBoundingBoxAscent: ascent,
        actualBoundingBoxDescent: descent,
        fontBoundingBoxAscent: ascent,
        fontBoundingBoxDescent: descent,
        emHeightAscent: ascent,
        emHeightDescent: descent,
        hangingBaseline: ascent * 0.8,
        alphabeticBaseline: 0,
        ideographicBaseline: -descent,
    };
}
