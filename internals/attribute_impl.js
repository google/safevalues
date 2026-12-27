"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SafeAttributePrefix = void 0;
exports.createAttributePrefixInternal = createAttributePrefixInternal;
exports.isAttributePrefix = isAttributePrefix;
exports.unwrapAttributePrefix = unwrapAttributePrefix;
/** @fileoverview Internal implementations of SafeAttributePrefix. */
const dev_1 = require("../environment/dev");
const secrets_1 = require("./secrets");
/**
 * A prefix with which an attribute is safe to set using plain strings.
 *
 * @final
 */
class SafeAttributePrefix {
    privateDoNotAccessOrElseWrappedAttributePrefix;
    constructor(token, value) {
        if (dev_1.process.env.NODE_ENV !== 'production') {
            (0, secrets_1.ensureTokenIsValid)(token);
        }
        this.privateDoNotAccessOrElseWrappedAttributePrefix = value;
    }
    toString() {
        return this.privateDoNotAccessOrElseWrappedAttributePrefix;
    }
}
exports.SafeAttributePrefix = SafeAttributePrefix;
const AttributePrefixImpl = SafeAttributePrefix;
/**
 * Builds a new `SafeAttributePrefix` from the given string, without enforcing
 * safety guarantees. This shouldn't be exposed to application developers, and
 * must only be used as a step towards safe builders or safe constants.
 */
function createAttributePrefixInternal(value) {
    return new AttributePrefixImpl(secrets_1.secretToken, value);
}
/**
 * Checks if the given value is a `SafeAttributePrefix` instance.
 */
function isAttributePrefix(value) {
    return value instanceof SafeAttributePrefix;
}
/**
 * Returns the string value of the passed `SafeAttributePrefix` object while
 * ensuring it has the correct type.
 */
function unwrapAttributePrefix(value) {
    if (isAttributePrefix(value)) {
        return value
            .privateDoNotAccessOrElseWrappedAttributePrefix;
    }
    let message = '';
    if (dev_1.process.env.NODE_ENV !== 'production') {
        message = `Unexpected type when unwrapping SafeAttributePrefix, got '${value}' of type '${typeof value}'`;
    }
    throw new Error(message);
}
