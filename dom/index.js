"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.workerGlobalScopeImportScripts = exports.createWorker = exports.createSharedWorker = exports.windowOpen = exports.getStyleNonce = exports.getScriptNonce = exports.objectUrlFromSafeSource = exports.serviceWorkerContainerRegister = exports.rangeCreateContextualFragment = exports.setLocationHref = exports.locationReplace = exports.locationAssign = exports.globalEval = exports.fetchResourceUrl = exports.domParserParseXml = exports.domParserParseHtml = exports.domParserParseFromString = exports.documentWrite = exports.documentExecCommandInsertHtml = exports.documentExecCommand = exports.setSvgUseHref = exports.setSvgAttribute = exports.setStyleTextContent = exports.setScriptTextContent = exports.setScriptSrc = exports.setObjectData = exports.setLinkWithResourceUrlHrefAndRel = exports.setLinkHrefAndRel = exports.setInputFormaction = exports.TypeCannotBeUsedWithIframeIntentError = exports.setIframeSrcWithIntent = exports.setIframeSrcdocWithIntent = exports.setIframeSrcdoc = exports.setIframeSrc = exports.IframeIntent = exports.setFormActionLite = exports.setFormAction = exports.setEmbedSrc = exports.setElementPrefixedAttribute = exports.setElementOuterHtml = exports.setElementInnerHtml = exports.setElementAttribute = exports.elementInsertAdjacentHtml = exports.buildPrefixedAttributeSetter = exports.setButtonFormaction = exports.setBaseHref = exports.setAreaHref = exports.setAnchorHrefLite = exports.setAnchorHref = void 0;
/**
 * @fileoverview This file re-exports all of the wrappers to ensure that we have
 * a clearly defined interface.
 */
var anchor_1 = require("./elements/anchor");
Object.defineProperty(exports, "setAnchorHref", { enumerable: true, get: function () { return anchor_1.setAnchorHref; } });
Object.defineProperty(exports, "setAnchorHrefLite", { enumerable: true, get: function () { return anchor_1.setAnchorHrefLite; } });
var area_1 = require("./elements/area");
Object.defineProperty(exports, "setAreaHref", { enumerable: true, get: function () { return area_1.setAreaHref; } });
var base_1 = require("./elements/base");
Object.defineProperty(exports, "setBaseHref", { enumerable: true, get: function () { return base_1.setBaseHref; } });
var button_1 = require("./elements/button");
Object.defineProperty(exports, "setButtonFormaction", { enumerable: true, get: function () { return button_1.setButtonFormaction; } });
var element_1 = require("./elements/element");
Object.defineProperty(exports, "buildPrefixedAttributeSetter", { enumerable: true, get: function () { return element_1.buildPrefixedAttributeSetter; } });
Object.defineProperty(exports, "elementInsertAdjacentHtml", { enumerable: true, get: function () { return element_1.elementInsertAdjacentHtml; } });
Object.defineProperty(exports, "setElementAttribute", { enumerable: true, get: function () { return element_1.setElementAttribute; } });
Object.defineProperty(exports, "setElementInnerHtml", { enumerable: true, get: function () { return element_1.setElementInnerHtml; } });
Object.defineProperty(exports, "setElementOuterHtml", { enumerable: true, get: function () { return element_1.setElementOuterHtml; } });
Object.defineProperty(exports, "setElementPrefixedAttribute", { enumerable: true, get: function () { return element_1.setElementPrefixedAttribute; } });
var embed_1 = require("./elements/embed");
Object.defineProperty(exports, "setEmbedSrc", { enumerable: true, get: function () { return embed_1.setEmbedSrc; } });
var form_1 = require("./elements/form");
Object.defineProperty(exports, "setFormAction", { enumerable: true, get: function () { return form_1.setFormAction; } });
Object.defineProperty(exports, "setFormActionLite", { enumerable: true, get: function () { return form_1.setFormActionLite; } });
var iframe_1 = require("./elements/iframe");
Object.defineProperty(exports, "IframeIntent", { enumerable: true, get: function () { return iframe_1.IframeIntent; } });
Object.defineProperty(exports, "setIframeSrc", { enumerable: true, get: function () { return iframe_1.setIframeSrc; } });
Object.defineProperty(exports, "setIframeSrcdoc", { enumerable: true, get: function () { return iframe_1.setIframeSrcdoc; } });
Object.defineProperty(exports, "setIframeSrcdocWithIntent", { enumerable: true, get: function () { return iframe_1.setIframeSrcdocWithIntent; } });
Object.defineProperty(exports, "setIframeSrcWithIntent", { enumerable: true, get: function () { return iframe_1.setIframeSrcWithIntent; } });
Object.defineProperty(exports, "TypeCannotBeUsedWithIframeIntentError", { enumerable: true, get: function () { return iframe_1.TypeCannotBeUsedWithIframeIntentError; } });
var input_1 = require("./elements/input");
Object.defineProperty(exports, "setInputFormaction", { enumerable: true, get: function () { return input_1.setInputFormaction; } });
var link_1 = require("./elements/link");
Object.defineProperty(exports, "setLinkHrefAndRel", { enumerable: true, get: function () { return link_1.setLinkHrefAndRel; } });
Object.defineProperty(exports, "setLinkWithResourceUrlHrefAndRel", { enumerable: true, get: function () { return link_1.setLinkWithResourceUrlHrefAndRel; } });
var object_1 = require("./elements/object");
Object.defineProperty(exports, "setObjectData", { enumerable: true, get: function () { return object_1.setObjectData; } });
var script_1 = require("./elements/script");
Object.defineProperty(exports, "setScriptSrc", { enumerable: true, get: function () { return script_1.setScriptSrc; } });
Object.defineProperty(exports, "setScriptTextContent", { enumerable: true, get: function () { return script_1.setScriptTextContent; } });
var style_1 = require("./elements/style");
Object.defineProperty(exports, "setStyleTextContent", { enumerable: true, get: function () { return style_1.setStyleTextContent; } });
var svg_1 = require("./elements/svg");
Object.defineProperty(exports, "setSvgAttribute", { enumerable: true, get: function () { return svg_1.setSvgAttribute; } });
var svg_use_1 = require("./elements/svg_use");
Object.defineProperty(exports, "setSvgUseHref", { enumerable: true, get: function () { return svg_use_1.setSvgUseHref; } });
var document_1 = require("./globals/document");
Object.defineProperty(exports, "documentExecCommand", { enumerable: true, get: function () { return document_1.documentExecCommand; } });
Object.defineProperty(exports, "documentExecCommandInsertHtml", { enumerable: true, get: function () { return document_1.documentExecCommandInsertHtml; } });
Object.defineProperty(exports, "documentWrite", { enumerable: true, get: function () { return document_1.documentWrite; } });
var dom_parser_1 = require("./globals/dom_parser");
Object.defineProperty(exports, "domParserParseFromString", { enumerable: true, get: function () { return dom_parser_1.domParserParseFromString; } });
Object.defineProperty(exports, "domParserParseHtml", { enumerable: true, get: function () { return dom_parser_1.domParserParseHtml; } });
Object.defineProperty(exports, "domParserParseXml", { enumerable: true, get: function () { return dom_parser_1.domParserParseXml; } });
var global_1 = require("./globals/global");
Object.defineProperty(exports, "fetchResourceUrl", { enumerable: true, get: function () { return global_1.fetchResourceUrl; } });
Object.defineProperty(exports, "globalEval", { enumerable: true, get: function () { return global_1.globalEval; } });
var location_1 = require("./globals/location");
Object.defineProperty(exports, "locationAssign", { enumerable: true, get: function () { return location_1.locationAssign; } });
Object.defineProperty(exports, "locationReplace", { enumerable: true, get: function () { return location_1.locationReplace; } });
Object.defineProperty(exports, "setLocationHref", { enumerable: true, get: function () { return location_1.setLocationHref; } });
var range_1 = require("./globals/range");
Object.defineProperty(exports, "rangeCreateContextualFragment", { enumerable: true, get: function () { return range_1.rangeCreateContextualFragment; } });
var service_worker_container_1 = require("./globals/service_worker_container");
Object.defineProperty(exports, "serviceWorkerContainerRegister", { enumerable: true, get: function () { return service_worker_container_1.serviceWorkerContainerRegister; } });
var url_1 = require("./globals/url");
Object.defineProperty(exports, "objectUrlFromSafeSource", { enumerable: true, get: function () { return url_1.objectUrlFromSafeSource; } });
var window_1 = require("./globals/window");
Object.defineProperty(exports, "getScriptNonce", { enumerable: true, get: function () { return window_1.getScriptNonce; } });
Object.defineProperty(exports, "getStyleNonce", { enumerable: true, get: function () { return window_1.getStyleNonce; } });
Object.defineProperty(exports, "windowOpen", { enumerable: true, get: function () { return window_1.windowOpen; } });
var worker_1 = require("./globals/worker");
Object.defineProperty(exports, "createSharedWorker", { enumerable: true, get: function () { return worker_1.createSharedWorker; } });
Object.defineProperty(exports, "createWorker", { enumerable: true, get: function () { return worker_1.createWorker; } });
Object.defineProperty(exports, "workerGlobalScopeImportScripts", { enumerable: true, get: function () { return worker_1.workerGlobalScopeImportScripts; } });
