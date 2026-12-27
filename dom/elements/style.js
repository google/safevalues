"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setStyleTextContent = setStyleTextContent;
const style_sheet_impl_1 = require("../../internals/style_sheet_impl");
/** Safe setters for `HTMLStyleElement`s. */
function setStyleTextContent(elem, safeStyleSheet) {
    elem.textContent = (0, style_sheet_impl_1.unwrapStyleSheet)(safeStyleSheet);
}
