"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setBaseHref = setBaseHref;
const resource_url_impl_1 = require("../../internals/resource_url_impl");
/**
 * Sets the Href attribute from the given TrustedResourceUrl.
 */
function setBaseHref(baseEl, url) {
    baseEl.href = (0, resource_url_impl_1.unwrapResourceUrl)(url);
}
