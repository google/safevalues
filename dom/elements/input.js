"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setInputFormaction = setInputFormaction;
const url_builders_1 = require("../../builders/url_builders");
/**
 * Sets the Formaction attribute from the given Url.
 */
function setInputFormaction(input, url) {
    const sanitizedUrl = (0, url_builders_1.unwrapUrlOrSanitize)(url);
    if (sanitizedUrl !== undefined) {
        input.formAction = sanitizedUrl;
    }
}
