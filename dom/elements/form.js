"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setFormAction = setFormAction;
exports.setFormActionLite = setFormActionLite;
const url_builders_1 = require("../../builders/url_builders");
/**
 * Sets the Action attribute from the given Url.
 *
 */
function setFormAction(form, url) {
    const sanitizedUrl = (0, url_builders_1.unwrapUrlOrSanitize)(url);
    if (sanitizedUrl !== undefined) {
        form.action = sanitizedUrl;
    }
}
