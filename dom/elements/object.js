"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setObjectData = setObjectData;
const resource_url_impl_1 = require("../../internals/resource_url_impl");
/** Sets the data attribute using a TrustedResourceUrl */
function setObjectData(obj, v) {
    obj.data = (0, resource_url_impl_1.unwrapResourceUrl)(v);
}
