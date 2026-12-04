/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {secretToken} from '../../internals/secrets.js';
import {
  CSS_FUNCTION_ALLOWLIST,
  CSS_PROPERTY_ALLOWLIST,
} from './css/allowlists.js';
import {
  PropertyDiscarder,
  sanitizeStyleAttribute,
  sanitizeStyleElement,
} from './css/sanitizer.js';
import {
  CssSanitizer,
  ElementFilter,
  ElementPostProcessor,
  HtmlSanitizer,
  HtmlSanitizerImpl,
} from './html_sanitizer.js';
import {DEFAULT_SANITIZER_TABLE} from './sanitizer_table/default_sanitizer_table.js';
import {
  AttributePolicy,
  AttributePolicyAction,
  ElementPolicy,
  SanitizerTable,
  isCustomElement,
} from './sanitizer_table/sanitizer_table.js';
import {UrlPolicy} from './url_policy.js';
/**
 * The base class for all sanitizer builders.
 */
export abstract class BaseSanitizerBuilder<
  T extends HtmlSanitizer | CssSanitizer,
> {
  protected sanitizerTable: SanitizerTable;
  // To denote if the builder has called build() and therefore should make no
  // further changes to the sanitizer table.
  protected calledBuild = false;
  protected resourceUrlPolicy?: UrlPolicy; // For controlling 0-click exfiltrations.
  protected navigationUrlPolicy?: UrlPolicy; // For controlling 1-click exfiltrations.
  protected elementPostProcessor?: ElementPostProcessor;
  constructor() {
    this.sanitizerTable = DEFAULT_SANITIZER_TABLE;
  }
  /** Builder option to restrict allowed elements to a smaller subset. */
  onlyAllowElements(elementSet: ReadonlySet<string>): this {
    const allowedElements = new Set<string>();
    const allowedElementPolicies = new Map<string, ElementPolicy>();
    for (let element of elementSet) {
      element = element.toUpperCase();
      if (!this.sanitizerTable.isAllowedElement(element)) {
        throw new Error(
          `Element: ${element}, is not allowed by html5_contract.textpb`,
        );
      }
      const elementPolicy = this.sanitizerTable.elementPolicies.get(element);
      if (elementPolicy !== undefined) {
        allowedElementPolicies.set(element, elementPolicy);
      } else {
        allowedElements.add(element);
      }
    }
    this.sanitizerTable = new SanitizerTable(
      allowedElements,
      allowedElementPolicies,
      this.sanitizerTable.allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Builder option to allow a set of custom elements. Must be called either
   * without or after `onlyAllowElements` - will be overwritten otherwise.
   * Custom elements must contain a dash.
   */
  allowCustomElement(
    element: string,
    allowedAttributes?: ReadonlySet<string>,
  ): this {
    const allowedElements = new Set<string>(
      this.sanitizerTable.allowedElements,
    );
    const allowedElementPolicies = new Map<string, ElementPolicy>(
      this.sanitizerTable.elementPolicies,
    );
    element = element.toUpperCase();
    if (!isCustomElement(element)) {
      throw new Error(`Element: ${element} is not a custom element`);
    }
    if (allowedAttributes) {
      const elementPolicy = new Map<string, AttributePolicy>();
      for (const attribute of allowedAttributes) {
        elementPolicy.set(attribute.toLowerCase(), {
          policyAction: AttributePolicyAction.KEEP,
        });
      }
      allowedElementPolicies.set(element, elementPolicy);
    } else {
      allowedElements.add(element);
    }
    this.sanitizerTable = new SanitizerTable(
      allowedElements,
      allowedElementPolicies,
      this.sanitizerTable.allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Builder option to restrict allowed attributes to a smaller subset.
   *
   * If the attribute isn't currently allowed then it won't be added.
   */
  onlyAllowAttributes(attributeSet: ReadonlySet<string>): this {
    const allowedGlobalAttributes = new Set<string>();
    const globalAttributePolicies = new Map<string, AttributePolicy>();
    const elementPolicies = new Map<string, ElementPolicy>();
    for (const attribute of attributeSet) {
      if (this.sanitizerTable.allowedGlobalAttributes.has(attribute)) {
        allowedGlobalAttributes.add(attribute);
      }
      if (this.sanitizerTable.globalAttributePolicies.has(attribute)) {
        globalAttributePolicies.set(
          attribute,
          this.sanitizerTable.globalAttributePolicies.get(attribute)!,
        );
      }
    }
    for (const [
      elementName,
      originalElementPolicy,
    ] of this.sanitizerTable.elementPolicies.entries()) {
      const newElementPolicy = new Map<string, AttributePolicy>();
      for (const [
        attribute,
        attributePolicy,
      ] of originalElementPolicy.entries()) {
        if (attributeSet.has(attribute)) {
          newElementPolicy.set(attribute, attributePolicy);
        }
      }
      elementPolicies.set(elementName, newElementPolicy);
    }
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      elementPolicies,
      allowedGlobalAttributes,
      globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Allows all or a definite set of data attributes passed.
   *
   * When called without arguments, all data attributes are allowed.
   * When a set of attributes is passed, its values must be prefixed with "data-"
   *
   * If called with onlyAllowElements or onlyAllowAttributes, those methods must
   * be called first.
   */
  allowDataAttributes(attributes?: string[]): this {
    if (attributes === undefined) {
      const globallyAllowedAttributePrefixes = new Set<string>(
        this.sanitizerTable.globallyAllowedAttributePrefixes,
      );
      globallyAllowedAttributePrefixes.add('data-');

      this.sanitizerTable = new SanitizerTable(
        this.sanitizerTable.allowedElements,
        this.sanitizerTable.elementPolicies,
        this.sanitizerTable.allowedGlobalAttributes,
        this.sanitizerTable.globalAttributePolicies,
        globallyAllowedAttributePrefixes,
      );
      return this;
    }
    const allowedGlobalAttributes = new Set<string>(
      this.sanitizerTable.allowedGlobalAttributes,
    );
    for (const attribute of attributes) {
      if (attribute.indexOf('data-') !== 0) {
        throw new Error(
          `data attribute: ${attribute} does not begin with the prefix "data-"`,
        );
      }
      allowedGlobalAttributes.add(attribute);
    }
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      this.sanitizerTable.elementPolicies,
      allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Preserves style attributes. Note that the sanitizer won't parse and
   * sanitize the values but keep them as they are. In particular this means
   * that the code will be able to call functions that could do undesirable
   * things (e.g. `url` to trigger a network request), as well as any custom
   * properties or functions defined by the application.
   */
  allowStyleAttributes(): this {
    const globalAttributePolicies = new Map<string, AttributePolicy>(
      this.sanitizerTable.globalAttributePolicies,
    );
    globalAttributePolicies.set('style', {
      policyAction: AttributePolicyAction.KEEP_AND_SANITIZE_STYLE,
    });
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      this.sanitizerTable.elementPolicies,
      this.sanitizerTable.allowedGlobalAttributes,
      globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Preserves the class attribute on all elements. This means contents can
   * adopt CSS styles from other page elements and possibly mask themselves as
   * legitimate UI elements, which can lead to phishing.
   */
  allowClassAttributes(): this {
    const allowedGlobalAttributes = new Set<string>(
      this.sanitizerTable.allowedGlobalAttributes,
    );
    allowedGlobalAttributes.add('class');
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      this.sanitizerTable.elementPolicies,
      allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Preserves id attributes. This carries moderate risk as it allows an
   * element to override other elements with the same ID.
   */
  allowIdAttributes(): this {
    const allowedGlobalAttributes = new Set<string>(
      this.sanitizerTable.allowedGlobalAttributes,
    );
    allowedGlobalAttributes.add('id');
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      this.sanitizerTable.elementPolicies,
      allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Preserves name attributes. This carries moderate risk as named elements
   * can shadow ("clobber") existing properties of `window`, `document` and
   * other DOM objects, and confuse code that reads them. `FORM` elements are
   * always dropped by the sanitizer, which removes the most severe clobbering
   * vectors.
   *
   * Prefer `allowIdAttributes` or `allowDataAttributes` when you control the
   * markup. This option exists for content that relies on named anchors
   * (`<a name="...">`).
   */
  allowNameAttributes(): this {
    const allowedGlobalAttributes = new Set<string>(
      this.sanitizerTable.allowedGlobalAttributes,
    );
    allowedGlobalAttributes.add('name');
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      this.sanitizerTable.elementPolicies,
      allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Preserves (some) attributes that reference existing ids. This carries a
   * moderate security risk, because sanitized content can create semantic
   * associations with existing elements in the page, regardless of the layout.
   * This could be used to override the label associated with a form input by a
   * screen reader, and facilitate phishing.
   */
  allowIdReferenceAttributes(): this {
    const allowedGlobalAttributes = new Set<string>(
      this.sanitizerTable.allowedGlobalAttributes,
    );
    allowedGlobalAttributes
      .add('aria-activedescendant')
      .add('aria-controls')
      .add('aria-labelledby')
      .add('aria-owns')
      .add('for')
      .add('list');
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      this.sanitizerTable.elementPolicies,
      allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Sets the UrlPolicy to be used for resource URLs by the sanitizer.
   *
   * The resource UrlPolicy can be used to decide whether a given URL is allowed
   * to be loaded as an external resource. It is a function that an instance
   * of `URL` and a set of hints giving a context on why an image was loaded.
   *
   * The policy can return `null` to indicate that the resource should be
   * dropped, otherwise it should return a valid `URL` that will be used to
   * replace the original URL in the sanitized output.
   *
   * For example the following policy drops all images loaded from
   * `https://forbidden.google.com` but allows all other images.
   *
   * ```typescript
   * const resourceUrlPolicy: UrlPolicy = (url) => {
   *   if (url.origin === 'https://forbidden.google.com') {
   *     return null;
   *   }
   *   return url;
   * };
   * ```
   *
   * You can also use the `UrlPolicyHints` to make the policy more
   * informed. For example the following policy only allows images loaded
   * via an <img src> element but drops all other images.
   *
   * ```typescript
   * const resourceUrlPolicy: UrlPolicy = (url, hints) => {
   *   if (hints.type === UrlPolicyHintsType.HTML_ATTRIBUTE &&
   *       hints.attributeName === 'src' &&
   *       hints.elementName === 'IMG') {
   *     return url;
   *   }
   *   return null;
   * };
   * ```
   */
  withResourceUrlPolicy(resourceUrlPolicy: UrlPolicy): this {
    this.resourceUrlPolicy = resourceUrlPolicy;
    return this;
  }

  /**
   * Sets the UrlPolicy to be used for navigation URLs by the sanitizer.
   *
   * The navigation UrlPolicy can be used to decide whether a given URL is
   * allowed to be used for navigation. It is a function that takes an instance
   * of `URL` and a set of hints giving a context on where this URL is used.
   *
   * The policy can return `null` to indicate that the attribute should be
   * dropped, otherwise it should return a valid `URL` that will be used to
   * replace the original URL in the sanitized output. URLs are always sanitized
   * after the policy is applied.
   *
   * For example the following policy only allows navigations to
   * `https://allowed.google.com`.
   *
   * ```typescript
   * const navigationUrlPolicy: UrlPolicy = (url) => {
   *   if (url.origin === 'https://allowed.google.com') {
   *     return url;
   *   }
   *   return null;
   * };
   * ```
   *
   * You can also use the `UrlPolicyHints` to make the policy more
   * informed. For example the following policy only allows navigations from an
   * anchor tag but drops all other navigations.
   *
   * ```typescript
   * const navigationUrlPolicy: UrlPolicy = (url, hints) => {
   *   if (hints.type === UrlPolicyHintsType.HTML_ATTRIBUTE &&
   *       hints.attributeName === 'href' &&
   *       hints.elementName === 'A') {
   *     return url;
   *   }
   *   return null;
   * };
   * ```
   */
  withNavigationUrlPolicy(navigationUrlPolicy: UrlPolicy): this {
    this.navigationUrlPolicy = navigationUrlPolicy;
    return this;
  }
  /**
   * Allows `<iframe>` elements with an enforced `sandbox` attribute and
   * `src` URLs checked by `withResourceUrlPolicy()`.
   */
  allowSandboxedIframe(sandboxDirectives: readonly string[]): this {
    const allowedDirectives = new Set([
      'allow-downloads',
      'allow-forms',
      'allow-modals',
      'allow-orientation-lock',
      'allow-pointer-lock',
      'allow-popups',
      'allow-popups-to-escape-sandbox',
      'allow-presentation',
      'allow-same-origin',
      'allow-scripts',
    ]);
    const normalizedDirectives = new Set<string>();
    for (const directive of sandboxDirectives) {
      const normalized = directive.toLowerCase();
      if (!allowedDirectives.has(normalized)) {
        throw new Error(`Disallowed iframe sandbox directive: ${directive}`);
      }
      normalizedDirectives.add(normalized);
    }
    if (
      normalizedDirectives.has('allow-scripts') &&
      normalizedDirectives.has('allow-same-origin')
    ) {
      throw new Error(
        'Cannot combine allow-scripts and allow-same-origin in allowSandboxedIframe',
      );
    }
    const elementPolicies = new Map<string, ElementPolicy>(
      this.sanitizerTable.elementPolicies,
    );
    const iframePolicy = new Map<string, AttributePolicy>();
    iframePolicy.set('src', {
      policyAction: AttributePolicyAction.KEEP_AND_USE_RESOURCE_URL_POLICY,
    });
    // A frame name would let sanitized content receive navigations that target
    // a named window.
    iframePolicy.set('name', {policyAction: AttributePolicyAction.DROP});
    elementPolicies.set('IFRAME', iframePolicy);
    const sandbox = Array.from(normalizedDirectives).join(' ');
    this.elementPostProcessor = (el, elementName, setAttr) => {
      if (elementName === 'IFRAME') {
        setAttr(el, 'sandbox', sandbox);
      }
    };
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      elementPolicies,
      this.sanitizerTable.allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  abstract build(): T;
}
/**
 * This class allows modifications to the default sanitizer configuration.
 * It builds an instance of `HtmlSanitizer`.
 */
export class HtmlSanitizerBuilder extends BaseSanitizerBuilder<HtmlSanitizer> {
  build(): HtmlSanitizer {
    if (this.calledBuild) {
      throw new Error('this sanitizer has already called build');
    }
    if (this.elementPostProcessor && !this.resourceUrlPolicy) {
      throw new Error(
        'allowSandboxedIframe() requires withResourceUrlPolicy() to be set',
      );
    }
    this.calledBuild = true;
    return new HtmlSanitizerImpl(
      this.sanitizerTable,
      secretToken,
      /* styleElementSanitizer= */ undefined,
      /* styleAttributeSanitizer= */ undefined,
      this.resourceUrlPolicy,
      this.navigationUrlPolicy,
      /* openShadow= */ undefined,
      /* elementFilter= */ undefined,
      this.elementPostProcessor,
    );
  }
}
/**
 * This class allows modifications to the default sanitizer configuration.
 * It builds an instance of `CssSanitizer`.
 */
export class CssSanitizerBuilder extends BaseSanitizerBuilder<CssSanitizer> {
  private animationsAllowed = false;
  private transitionsAllowed = false;
  private openShadow = false;
  private elementFilter?: ElementFilter;
  allowAnimations(): this {
    this.animationsAllowed = true;
    return this;
  }
  allowTransitions(): this {
    this.transitionsAllowed = true;
    return this;
  }
  /**
   * Allows the given attributes on all sanitized elements and keeps their
   * values as they are.
   *
   * Event handler attributes (`on*`), `style`, and attributes that already have
   * a policy in the sanitizer table (such as URL attributes) are rejected. Only
   * pass attributes that don't change how the browser loads resources or runs
   * code.
   */
  allowGlobalAttributes(attributes: ReadonlyArray<string>): this {
    const allowedGlobalAttributes = new Set<string>(
      this.sanitizerTable.allowedGlobalAttributes,
    );
    const elementPolicies = Array.from(
      this.sanitizerTable.elementPolicies.values(),
    );
    for (const attr of attributes) {
      const normalized = attr.toLowerCase();
      if (
        normalized.startsWith('on') ||
        normalized === 'style' ||
        this.sanitizerTable.globalAttributePolicies.has(normalized) ||
        elementPolicies.some((policy) => policy.has(normalized))
      ) {
        throw new Error(`Disallowed global attribute: ${attr}`);
      }
      allowedGlobalAttributes.add(normalized);
    }
    this.sanitizerTable = new SanitizerTable(
      this.sanitizerTable.allowedElements,
      this.sanitizerTable.elementPolicies,
      allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Allows `<label>` and `<input>` elements restricted to `radio` and
   * `checkbox` types for CSS-driven toggles, dropping `autofocus` and
   * `autocomplete`.
   */
  allowInputElements(): this {
    const allowedElements = new Set<string>(
      this.sanitizerTable.allowedElements,
    );
    allowedElements.add('LABEL');
    const elementPolicies = new Map<string, ElementPolicy>(
      this.sanitizerTable.elementPolicies,
    );
    const inputPolicy = new Map<string, AttributePolicy>();
    for (const attr of ['autofocus', 'autocomplete']) {
      inputPolicy.set(attr, {
        policyAction: AttributePolicyAction.DROP,
      });
    }
    elementPolicies.set('INPUT', inputPolicy);
    this.elementFilter = (node, nodeName, sanitizerTable) => {
      if (nodeName !== 'INPUT') {
        return true;
      }
      const typePolicy = sanitizerTable.getAttributePolicy('type', nodeName);
      const typeKept =
        typePolicy.policyAction === AttributePolicyAction.KEEP ||
        typePolicy.policyAction === AttributePolicyAction.KEEP_AND_NORMALIZE;
      const inputType = (node.getAttribute('type') ?? '').toLowerCase();
      return typeKept && (inputType === 'radio' || inputType === 'checkbox');
    };
    this.sanitizerTable = new SanitizerTable(
      allowedElements,
      elementPolicies,
      this.sanitizerTable.allowedGlobalAttributes,
      this.sanitizerTable.globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
    return this;
  }
  /**
   * Sets the shadow DOM mode to 'open'.
   *
   * While this method is not formally restricted, it can potentially be used to
   * bypass the security guarantees of the CSS sanitizer. If you need open
   * shadow DOM, please contact ise-web-members@ to discuss your use case.
   */
  withOpenShadow(): this {
    this.openShadow = true;
    return this;
  }

  /**
   * Builds a CSS sanitizer.
   *
   * Note that this function always adds `style`, `id`, `name` and `class`
   * attributes to the allowlist as well as the `STYLE` element.
   */
  build(): CssSanitizer {
    if (this.elementPostProcessor && !this.resourceUrlPolicy) {
      throw new Error(
        'allowSandboxedIframe() requires withResourceUrlPolicy() to be set',
      );
    }
    this.extendSanitizerTableForCss();
    const propertyDiscarders: PropertyDiscarder[] = [];
    if (!this.animationsAllowed) {
      propertyDiscarders.push((property) =>
        /^(animation|offset)(-|$)/.test(property),
      );
    }
    if (!this.transitionsAllowed) {
      propertyDiscarders.push((property) => /^transition(-|$)/.test(property));
    }
    const styleElementSanitizer = (cssText: string) =>
      sanitizeStyleElement(
        cssText,
        CSS_PROPERTY_ALLOWLIST,
        CSS_FUNCTION_ALLOWLIST,
        this.resourceUrlPolicy,
        this.animationsAllowed,
        propertyDiscarders,
      );
    const styleAttributeSanitizer = (cssText: string) =>
      sanitizeStyleAttribute(
        cssText,
        CSS_PROPERTY_ALLOWLIST,
        CSS_FUNCTION_ALLOWLIST,
        this.resourceUrlPolicy,
        propertyDiscarders,
      );
    return new HtmlSanitizerImpl(
      this.sanitizerTable,
      secretToken,
      styleElementSanitizer,
      styleAttributeSanitizer,
      this.resourceUrlPolicy,
      this.navigationUrlPolicy,
      this.openShadow,
      this.elementFilter,
      this.elementPostProcessor,
    );
  }
  private extendSanitizerTableForCss() {
    const allowedElements = new Set(this.sanitizerTable.allowedElements);
    const allowedGlobalAttributes = new Set(
      this.sanitizerTable.allowedGlobalAttributes,
    );
    const globalAttributePolicies = new Map(
      this.sanitizerTable.globalAttributePolicies,
    );
    allowedElements.add('STYLE');
    globalAttributePolicies.set('style', {
      policyAction: AttributePolicyAction.KEEP_AND_SANITIZE_STYLE,
    });
    allowedGlobalAttributes.add('id');
    allowedGlobalAttributes.add('name');
    allowedGlobalAttributes.add('class');
    this.sanitizerTable = new SanitizerTable(
      allowedElements,
      this.sanitizerTable.elementPolicies,
      allowedGlobalAttributes,
      globalAttributePolicies,
      this.sanitizerTable.globallyAllowedAttributePrefixes,
    );
  }
}
