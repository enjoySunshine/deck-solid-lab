"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _ImageData_width, _ImageData_height, _ImageData_data;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageData = void 0;
exports.enforceRange = enforceRange;
exports.allocSize = allocSize;
/**
 * WebIDL's [EnforceRange] conversion, by default for a long: truncated toward zero, and a
 * TypeError if the value isn't finite or the result is out of range.
 */
function enforceRange(value, method, min = -(2 ** 31), max = 2 ** 31 - 1) {
    const n = Math.trunc(Number(value));
    if (!Number.isFinite(n) || n < min || n > max) {
        throw new TypeError(`${method}: ${String(value)} is not a finite number from ${min} to ${max}`);
    }
    return n;
}
function checkSettings(settings, method) {
    if (settings === undefined || settings === null)
        return;
    if (typeof settings !== "object")
        throw new TypeError(`${method}: settings must be an object`);
    const { colorSpace = "srgb", pixelFormat = "rgba-unorm8" } = settings;
    // only 8-bit sRGB pixels are supported
    if (colorSpace !== "srgb")
        throw new TypeError(`${method}: unsupported colorSpace "${colorSpace}"`);
    if (pixelFormat !== "rgba-unorm8") {
        throw new TypeError(`${method}: unsupported pixelFormat "${pixelFormat}"`);
    }
}
/**
 * A rectangle of straight (not premultiplied) 8-bit sRGB RGBA pixels, as returned by
 * {@link Context.getImageData} and {@link Context.createImageData}.
 *
 */
class ImageData {
    constructor(a, b, c, d) {
        _ImageData_width.set(this, void 0);
        _ImageData_height.set(this, void 0);
        _ImageData_data.set(this, void 0);
        if (arguments.length < 2)
            throw new TypeError("ImageData: at least 2 arguments required");
        if (a instanceof Uint8ClampedArray) {
            const sw = toDimension(b);
            const pixels = a.length / 4;
            if (a.length === 0 || !Number.isInteger(pixels)) {
                throw new DOMException("ImageData: data length must be a non-zero multiple of 4", "InvalidStateError");
            }
            if (sw === 0)
                throw new DOMException("ImageData: width is zero", "IndexSizeError");
            if (pixels % sw !== 0) {
                throw new DOMException("ImageData: data length is not a multiple of the width", "IndexSizeError");
            }
            const sh = pixels / sw;
            if (c !== undefined && toDimension(c) !== sh) {
                throw new DOMException("ImageData: data length doesn't match width × height", "IndexSizeError");
            }
            checkSettings(d, "ImageData");
            __classPrivateFieldSet(this, _ImageData_width, sw, "f");
            __classPrivateFieldSet(this, _ImageData_height, sh, "f");
            __classPrivateFieldSet(this, _ImageData_data, a, "f");
            return;
        }
        const sw = toDimension(a);
        const sh = toDimension(b);
        checkSettings(c, "ImageData");
        if (sw === 0 || sh === 0)
            throw new DOMException("ImageData: width or height is zero", "IndexSizeError");
        __classPrivateFieldSet(this, _ImageData_width, sw, "f");
        __classPrivateFieldSet(this, _ImageData_height, sh, "f");
        __classPrivateFieldSet(this, _ImageData_data, new Uint8ClampedArray(allocSize(sw, sh)), "f");
    }
    get width() {
        return __classPrivateFieldGet(this, _ImageData_width, "f");
    }
    get height() {
        return __classPrivateFieldGet(this, _ImageData_height, "f");
    }
    /** The pixels, row by row, as R, G, B, A bytes. */
    get data() {
        return __classPrivateFieldGet(this, _ImageData_data, "f");
    }
    get colorSpace() {
        return "srgb";
    }
    get pixelFormat() {
        return "rgba-unorm8";
    }
    // Bitmap-style pixel helpers, kept because getImageData used to return a Bitmap
    /** The pixel at (x, y) as a 32-bit RGBA number, or 0 outside the image. */
    getPixelRGBA(x, y) {
        if (!this.contains(x, y))
            return 0;
        const i = (y * __classPrivateFieldGet(this, _ImageData_width, "f") + x) * 4;
        const d = __classPrivateFieldGet(this, _ImageData_data, "f");
        return ((d[i] << 24) | (d[i + 1] << 16) | (d[i + 2] << 8) | d[i + 3]) >>> 0;
    }
    /** The pixel at (x, y) as [r, g, b, a], or transparent black outside the image. */
    getPixelRGBA_separate(x, y) {
        if (!this.contains(x, y))
            return [0, 0, 0, 0];
        const i = (y * __classPrivateFieldGet(this, _ImageData_width, "f") + x) * 4;
        return Array.from(__classPrivateFieldGet(this, _ImageData_data, "f").subarray(i, i + 4));
    }
    /** Sets the pixel at (x, y) from a 32-bit RGBA number. Ignored outside the image. */
    setPixelRGBA(x, y, rgba) {
        if (!this.contains(x, y))
            return;
        const i = (y * __classPrivateFieldGet(this, _ImageData_width, "f") + x) * 4;
        const d = __classPrivateFieldGet(this, _ImageData_data, "f");
        d[i] = (rgba >>> 24) & 0xff;
        d[i + 1] = (rgba >>> 16) & 0xff;
        d[i + 2] = (rgba >>> 8) & 0xff;
        d[i + 3] = rgba & 0xff;
    }
    contains(x, y) {
        return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < __classPrivateFieldGet(this, _ImageData_width, "f") && y < __classPrivateFieldGet(this, _ImageData_height, "f");
    }
    get [(_ImageData_width = new WeakMap(), _ImageData_height = new WeakMap(), _ImageData_data = new WeakMap(), Symbol.toStringTag)]() {
        return "ImageData";
    }
}
exports.ImageData = ImageData;
/** WebIDL [EnforceRange] unsigned long, for the ImageData constructor. */
function toDimension(value) {
    return enforceRange(value, "ImageData", 0, 2 ** 32 - 1);
}
/** The byte length for w × h pixels; a RangeError if it is too big to allocate. */
function allocSize(w, h) {
    const size = w * h * 4;
    if (size > 0x7fffffff)
        throw new RangeError(`ImageData: ${w} × ${h} is too large`);
    return size;
}
