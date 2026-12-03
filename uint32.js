"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mult = exports.log2 = exports.addMod32 = exports.majority = exports.choose = exports.rotateRight = exports.rotateLeft = exports.shiftRight = exports.shiftLeft = exports.not = exports.xor = exports.and = exports.or = exports.highPart = exports.toUint32 = exports.toHex = exports.getBytesBigEndian = exports.getByteBigEndian = exports.fromBytesBigEndian = void 0;
const POW_2_32 = 0x0100000000;
// const POW_2_52 = 0x10000000000000;
//  Creating and Extracting
//
/**
 *  Creates an uint32 from the given bytes in big endian order.
 *  @returns highByte concat secondHighByte concat thirdHighByte concat lowByte
 */
const fromBytesBigEndian = function (
/** the high byte */
highByte, 
/** the 2nd high byte */
secondHighByte, 
/** the 3rd high byte */
thirdHighByte, 
/** the low byte */
lowByte) {
    return (((highByte << 24) |
        (secondHighByte << 16) |
        (thirdHighByte << 8) |
        lowByte) >>>
        0);
};
exports.fromBytesBigEndian = fromBytesBigEndian;
/**
 *  Returns the byte.
 *  e.g. when byteNo is 0, the high byte is returned, when byteNo = 3 the low byte is returned.
 *  @returns the 0-255 byte according byteNo
 */
const getByteBigEndian = function (
/** the source to be extracted */
uint32value, 
/** 0-3 the byte number, 0 is the high byte, 3 the low byte */
byteNo) {
    return (uint32value >>> (8 * (3 - byteNo))) & 0xff;
};
exports.getByteBigEndian = getByteBigEndian;
/**
 *  Returns the bytes as array.
 *  @returns the array [highByte, 2ndHighByte, 3rdHighByte, lowByte]
 */
const getBytesBigEndian = function (
/** the source to be extracted */
uint32value) {
    return [
        (0, exports.getByteBigEndian)(uint32value, 0),
        (0, exports.getByteBigEndian)(uint32value, 1),
        (0, exports.getByteBigEndian)(uint32value, 2),
        (0, exports.getByteBigEndian)(uint32value, 3),
    ];
};
exports.getBytesBigEndian = getBytesBigEndian;
/**
 *  Converts a given uin32 to a hex string including leading zeros.
 */
const toHex = function (
/** the uint32 to be stringified */
uint32value, 
/** the optional (default 8) */
optionalMinLength = 8) {
    let result = uint32value.toString(16);
    if (result.length < optionalMinLength) {
        result =
            new Array(optionalMinLength - result.length + 1).join("0") + result;
    }
    return result;
};
exports.toHex = toHex;
/**
 *  Converts a number to an uint32.
 *  @return an uint32 value
 */
const toUint32 = function (
/** the number to be converted. */
number) {
    // the shift operator forces js to perform the internal ToUint32 (see ecmascript spec 9.6)
    return number >>> 0;
};
exports.toUint32 = toUint32;
/**
 *  Returns the part above the uint32 border.
 *  Depending to the javascript engine, that are the 54-32 = 22 high bits
 *  @return the high part of the number
 */
const highPart = function (
/** the number to extract the high part */
number) {
    return (0, exports.toUint32)(number / POW_2_32);
};
exports.highPart = highPart;
//
//  Bitwise Logical Operators
//
/**
 *  Returns a bitwise OR operation on two or more values.
 *  @return the bitwise OR uint32 value
 */
const or = function (
/** first uint32 value */
uint32val0, 
/** one or more uint32 values */
...argv) {
    let result = uint32val0;
    for (let index = 0; index < argv.length; index += 1) {
        result = result | argv[index];
    }
    return result >>> 0;
};
exports.or = or;
/**
 *  Returns a bitwise AND operation on two or more values.
 *  @return the bitwise AND uint32 value
 */
const and = function (
/** first uint32 value */
uint32val0, 
/** one or more uint32 values */
...argv) {
    let result = uint32val0;
    for (let index = 0; index < argv.length; index += 1) {
        result = result & argv[index];
    }
    return result >>> 0;
};
exports.and = and;
/**
 *  Returns a bitwise XOR operation on two or more values.
 *  @return the bitwise XOR uint32 value
 */
const xor = function (
/** first uint32 value */
uint32val0, 
/** one or more uint32 values */
...argv) {
    let result = uint32val0;
    for (let index = 0; index < argv.length; index += 1) {
        result = result ^ argv[index];
    }
    return result >>> 0;
};
exports.xor = xor;
/**
 * Logical Not
 */
const not = function (uint32val) {
    return ~uint32val >>> 0;
};
exports.not = not;
//
// Shifting and Rotating
//
/**
 *  Returns the uint32 representation of a << operation.
 *  @returns the uint32 value of the shifted word
 */
const shiftLeft = function (
/** the word to be shifted */
uint32val, 
/** the number of bits to be shifted (0-31) */
numBits) {
    return (uint32val << numBits) >>> 0;
};
exports.shiftLeft = shiftLeft;
/**
 *  Returns the uint32 representation of a >>> operation.
 *  @returns the uint32 value of the shifted word
 */
const shiftRight = function (
/** the word to be shifted */
uint32val, 
/** the number of bits to be shifted (0-31) */
numBits) {
    return uint32val >>> numBits;
};
exports.shiftRight = shiftRight;
const rotateLeft = function (uint32val, numBits) {
    return ((((uint32val << numBits) >>> 0) | (uint32val >>> (32 - numBits))) >>> 0);
};
exports.rotateLeft = rotateLeft;
const rotateRight = function (uint32val, numBits) {
    return (((uint32val >>> numBits) | ((uint32val << (32 - numBits)) >>> 0)) >>> 0);
};
exports.rotateRight = rotateRight;
//
// Logical Gates
//
/**
 *  Bitwise choose bits from y or z, as a bitwise x ? y : z
 */
const choose = function (x, y, z) {
    return ((x & (y ^ z)) ^ z) >>> 0;
};
exports.choose = choose;
/**
 * Majority gate for three parameters. Takes bitwise the majority of x, y and z,
 */
const majority = function (x, y, z) {
    return ((x & (y | z)) | (y & z)) >>> 0;
};
exports.majority = majority;
//
//  Arithmetic
//
/**
 *  Adds the given values modulus 2^32.
 *  @returns the sum of the given values modulus 2^32
 */
const addMod32 = function (uint32val, ...argv) {
    let result = uint32val;
    for (let index = 0; index < argv.length; index += 1) {
        result += argv[index];
    }
    return result >>> 0;
};
exports.addMod32 = addMod32;
/**
 *  Returns the log base 2 of the given value. That is the number of the highest set bit.
 *  @return the logarithm base 2, an integer between 0 and 31
 */
const log2 = function (
/** the value, the log2 is calculated of */
uint32val) {
    return Math.floor(Math.log(uint32val) / Math.LN2);
};
exports.log2 = log2;
/**
 *  Returns the the low and the high uint32 of the multiplication.
 *  @returns undefined
 */
const mult = function (
/** an uint32 */
factor1, 
/** an uint32 */
factor2, 
/** the Array, where the result will be written to */
resultUint32Array2) {
    const high16 = ((factor1 & 0xffff0000) >>> 0) * factor2;
    const low16 = (factor1 & 0x0000ffff) * factor2;
    // the addition is dangerous, because the result will be rounded, so the result depends on the lowest bits, which will be cut away!
    const carry = (0, exports.toUint32)(high16) + (0, exports.toUint32)(low16) >= POW_2_32 ? 1 : 0;
    resultUint32Array2[0] = ((0, exports.highPart)(high16) + (0, exports.highPart)(low16) + carry) >>> 0;
    resultUint32Array2[1] = (high16 >>> 0) + (low16 >>> 0); // >>> 0;
};
exports.mult = mult;
