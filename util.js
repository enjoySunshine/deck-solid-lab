"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasOwnProperty = exports.lerp = void 0;
exports.clamp = clamp;
exports.colorStringToUint32 = colorStringToUint32;
exports.typedArrConcat = typedArrConcat;
const color_js_1 = require("./color.js");
/**
 * Clamping is the process of limiting a position to an area
 *
 */
function clamp(
/** The value to apply the clamp restriction to */
value, 
/** Lower limit */
min, 
/** Upper limit */
max) {
    if (value < min)
        return min;
    if (value > max)
        return max;
    return value;
}
/**
 * Linear Interpolation
 *
 * In mathematics, linear interpolation is a method of curve fitting using linear polynomials to construct new data
 * points within the range of a discrete set of known data points.
 *
 * @ignore
 *
 */
const lerp = function (a, b, t) {
    return a + (b - a) * t;
};
exports.lerp = lerp;
/**
 * Parse a CSS color string into a 32-bit RGBA integer.
 *
 * @throws if the string is not a supported CSS color
 */
function colorStringToUint32(str) {
    if (!str)
        return 0x000000;
    const color = (0, color_js_1.parseColor)(str);
    if (color === null)
        throw new Error("unknown style format: " + str);
    return color;
}
exports.hasOwnProperty = Object.hasOwnProperty;
function typedArrConcat(arrays, type = Uint8Array) {
    // sum of individual array lengths
    const totalLength = arrays.reduce((acc, value) => acc + value.length, 0);
    if (!arrays.length)
        return null;
    const result = new type(totalLength);
    // for each array - copy it over result
    // next array is copied right after the previous one
    let length = 0;
    for (const array of arrays) {
        result.set(array, length);
        length += array.length;
    }
    return result;
}
