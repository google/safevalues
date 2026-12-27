"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.serviceWorkerContainerRegister = serviceWorkerContainerRegister;
const resource_url_impl_1 = require("../../internals/resource_url_impl");
/** Safely registers a service worker by URL */
function serviceWorkerContainerRegister(container, scriptURL, options) {
    return container.register((0, resource_url_impl_1.unwrapResourceUrl)(scriptURL), options);
}
