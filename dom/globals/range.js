"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.rangeCreateContextualFragment = rangeCreateContextualFragment;
const html_impl_1 = require("../../internals/html_impl");
/** Safely creates a contextualFragment. */
function rangeCreateContextualFragment(range, html) {
    return range.createContextualFragment((0, html_impl_1.unwrapHtml)(html));
}
