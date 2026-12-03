"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PATH_COMMAND = void 0;
/**
 * Enum for path commands (used for encoding and decoding lines, curves etc. to and from a path)
 */
var PATH_COMMAND;
(function (PATH_COMMAND) {
    PATH_COMMAND["MOVE"] = "m";
    PATH_COMMAND["LINE"] = "l";
    PATH_COMMAND["QUADRATIC_CURVE"] = "q";
    PATH_COMMAND["BEZIER_CURVE"] = "b";
    /** closes the current subpath; its point is the subpath's first point */
    PATH_COMMAND["CLOSE"] = "z";
})(PATH_COMMAND || (exports.PATH_COMMAND = PATH_COMMAND = {}));
