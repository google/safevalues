"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.INNOCUOUS_URL = exports.ABOUT_BLANK = exports.SafeUrl = void 0;
exports.createUrlInternal = createUrlInternal;
exports.isUrl = isUrl;
exports.unwrapUrl = unwrapUrl;
/** @fileoverview Internal implementations of SafeUrl. */
const dev_1 = require("../environment/dev");
const secrets_1 = require("./secrets");
/**
 * URL that is safe to use in navigation contexts
 * (e.g. `document.location`, `a.href`)
 *
 * @final
 */
class SafeUrl {
    privateDoNotAccessOrElseWrappedUrl;
    constructor(token, value) {
        if (dev_1.process.env.NODE_ENV !== 'production') {
            (0, secrets_1.ensureTokenIsValid)(token);
        }
        this.privateDoNotAccessOrElseWrappedUrl = value;
    }
    toString() {
        return this.privateDoNotAccessOrElseWrappedUrl;
    }
}
exports.SafeUrl = SafeUrl;
const UrlImpl = SafeUrl;
/**
 * Builds a new `SafeUrl` from the given string, without enforcing
 * safety guarantees. This shouldn't be exposed to application developers, and
 * must only be used as a step towards safe builders or safe constants.
 */
function createUrlInternal(value) {
    return new UrlImpl(secrets_1.secretToken, value);
}
/** A SafeUrl containing 'about:blank'. */
exports.ABOUT_BLANK = createUrlInternal('about:blank');
/**
 * A SafeUrl containing an inert URL, used as an inert return value when
 * an unsafe input was sanitized.
 */
exports.INNOCUOUS_URL = createUrlInternal('about:invalid#zClosurez');
/**
 * Checks if the given value is a `SafeUrl` instance.
 *
 */
function isUrl(value) {
    return value instanceof SafeUrl;
}
/**
 * Returns the string value of the passed `SafeUrl` object while ensuring it
 * has the correct type.
 */
function unwrapUrl(value) {
    if (isUrl(value)) {
        return value.privateDoNotAccessOrElseWrappedUrl;
    }
    let message = '';
    if (dev_1.process.env.NODE_ENV !== 'production') {
        message = `Unexpected type when unwrapping SafeUrl, got '${value}' of type '${typeof value}'`;
    }
    throw new Error(message);
}
