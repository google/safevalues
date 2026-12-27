"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SafeStyleSheet = void 0;
exports.createStyleSheetInternal = createStyleSheetInternal;
exports.isStyleSheet = isStyleSheet;
exports.unwrapStyleSheet = unwrapStyleSheet;
/** @fileoverview Internal implementations of SafeStyleSheet. */
const dev_1 = require("../environment/dev");
const secrets_1 = require("./secrets");
/**
 * A complete CSS style sheet, safe to use in style contexts in an HTML
 * document or DOM APIs.
 *
 * @final
 */
class SafeStyleSheet {
    privateDoNotAccessOrElseWrappedStyleSheet;
    constructor(token, value) {
        if (dev_1.process.env.NODE_ENV !== 'production') {
            (0, secrets_1.ensureTokenIsValid)(token);
        }
        this.privateDoNotAccessOrElseWrappedStyleSheet = value;
    }
    toString() {
        return this.privateDoNotAccessOrElseWrappedStyleSheet;
    }
}
exports.SafeStyleSheet = SafeStyleSheet;
const StyleSheetImpl = SafeStyleSheet;
/**
 * Builds a new `SafeStyleSheet` from the given string, without enforcing
 * safety guarantees. This shouldn't be exposed to application developers, and
 * must only be used as a step towards safe builders or safe constants.
 */
function createStyleSheetInternal(value) {
    return new StyleSheetImpl(secrets_1.secretToken, value);
}
/**
 * Checks if the given value is a `SafeStyleSheet` instance.
 *
 */
function isStyleSheet(value) {
    return value instanceof SafeStyleSheet;
}
/**
 * Returns the string value of the passed `SafeStyleSheet` object while ensuring it
 * has the correct type.
 */
function unwrapStyleSheet(value) {
    if (isStyleSheet(value)) {
        return value
            .privateDoNotAccessOrElseWrappedStyleSheet;
    }
    let message = '';
    if (dev_1.process.env.NODE_ENV !== 'production') {
        message = `Unexpected type when unwrapping SafeStyleSheet, got '${value}' of type '${typeof value}'`;
    }
    throw new Error(message);
}
