/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CssSanitizerBuilder,
  HtmlSanitizerBuilder,
} from '../../../src/builders/html_sanitizer/html_sanitizer_builder';
import {
  UrlPolicy,
  UrlPolicyHintsType,
} from '../../../src/builders/html_sanitizer/url_policy';

describe('html sanitizer builder test', () => {
  it('throws an error when calling build twice', () => {
    const sanitizerBuilder = new HtmlSanitizerBuilder();
    sanitizerBuilder.build();

    expect(() => sanitizerBuilder.build()).toThrowError(
      'this sanitizer has already called build',
    );
  });

  describe('when calling onlyAllowElements:', () => {
    it('allows elements that its called with', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowElements(new Set<string>(['article']))
        .build();

      expect(sanitizer.sanitize('<article></article>').toString()).toEqual(
        '<article></article>',
      );
    });

    it('allows elements that have attribute policies', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowElements(new Set<string>(['a']))
        .build();

      expect(
        sanitizer.sanitize('<a href="https://www.google.com"></a>').toString(),
      ).toEqual('<a href="https://www.google.com"></a>');
    });

    it('removes elements that were not set', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowElements(new Set<string>(['article']))
        .build();

      expect('').toEqual(sanitizer.sanitize('<a></a>').toString());
    });

    it('throws an error when called with an element not allowed by default.', () => {
      expect(() =>
        new HtmlSanitizerBuilder().onlyAllowElements(
          new Set<string>(['madeupelement']),
        ),
      ).toThrowError(
        'Element: MADEUPELEMENT, is not allowed by html5_contract.textpb',
      );
    });

    it('becomes more restrictive with successive calls rather than replacing the previous set', () => {
      const sanitizerBuilder = new HtmlSanitizerBuilder().onlyAllowElements(
        new Set<string>(['a']),
      );

      expect(() =>
        sanitizerBuilder.onlyAllowElements(new Set<string>(['article'])),
      ).toThrowError(
        'Element: ARTICLE, is not allowed by html5_contract.textpb',
      );
    });

    it("doesn't reallow attributes that were disallowed in onlyAllowAttributes", () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowAttributes(new Set<string>(['href']))
        .onlyAllowElements(new Set<string>(['area']))
        .build();
      expect(
        sanitizer
          .sanitize(
            '<a href="https://google.com" ></a><area href="https://google.com" />',
          )
          .toString(),
      ).toEqual('<area href="https://google.com" />');
    });
  });

  describe('when calling allowCustomElements:', () => {
    it('allows elements that its called with', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowCustomElement('my-element')
        .build();

      expect(
        sanitizer.sanitize('<my-element></my-element>').toString(),
      ).toEqual('<my-element></my-element>');
    });

    it('does not override onlyAllowElements', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowElements(new Set<string>(['article']))
        .allowCustomElement('my-element')
        .build();

      expect(sanitizer.sanitize('<article></article>').toString()).toEqual(
        '<article></article>',
      );
    });

    it('allows attributes on custom elements', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowCustomElement('my-element', new Set<string>(['my-attribute']))
        .build();

      expect(
        sanitizer
          .sanitize('<my-element my-attribute="value"></my-element>')
          .toString(),
      ).toEqual('<my-element my-attribute="value"></my-element>');
    });

    it('allows attributes on custom elements and is case insensitive', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowCustomElement('my-element', new Set<string>(['myAttribute']))
        .build();

      expect(
        sanitizer
          .sanitize(
            '<my-element myAttribute="value"></my-element><my-element myattribute="value"></my-element>',
          )
          .toString(),
      ).toEqual(
        '<my-element myattribute="value"></my-element><my-element myattribute="value"></my-element>',
      );
    });

    it('removes non-allowed attributes on custom elements', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowCustomElement('my-element', new Set<string>(['my-attribute']))
        .build();

      expect(
        sanitizer
          .sanitize('<my-element my-other-attribute="value"></my-element>')
          .toString(),
      ).toEqual('<my-element></my-element>');
    });

    it('removes other custom elements', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowCustomElement('my-element')
        .build();

      expect('').toEqual(
        sanitizer.sanitize('<my-other-element></my-other-element>').toString(),
      );
    });

    it('throws an error when a non-custom-element name is provided', () => {
      expect(() =>
        new HtmlSanitizerBuilder().allowCustomElement('foo').build(),
      ).toThrowError('Element: FOO is not a custom element');
    });

    it('throws an error when a reserved name is provided', () => {
      expect(() =>
        new HtmlSanitizerBuilder().allowCustomElement('font-face').build(),
      ).toThrowError('Element: FONT-FACE is not a custom element');
    });
  });

  describe('when calling onlyAllowAttributes:', () => {
    it('allows global attributes', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowAttributes(new Set<string>(['width']))
        .build();

      expect(
        sanitizer.sanitize('<img width="500" height="600"></img>').toString(),
      ).toEqual('<img width="500" />');
    });

    it('allows global attributes with policies', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowAttributes(new Set<string>(['target']))
        .build();
      expect(
        sanitizer
          .sanitize('<a target="_self" media="something"></a>')
          .toString(),
      ).toEqual('<a target="_self"></a>');
    });

    it("doesn't reallow elements that were disallowed in onlyAllowElements", () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowElements(new Set<string>(['area']))
        .onlyAllowAttributes(new Set<string>(['href']))
        .build();

      expect(
        sanitizer
          .sanitize(
            '<a href="https://google.com" ></a><area href="https://google.com" ></area>',
          )
          .toString(),
      ).toEqual('<area href="https://google.com" />');
    });
  });

  describe('when calling allowDataAttributes:', () => {
    it('allows an exhaustive list of data attributes', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowDataAttributes(['data-foo'])
        .build();

      expect(
        sanitizer.sanitize('<article data-foo="hello"></article>').toString(),
      ).toEqual('<article data-foo="hello"></article>');
    });

    it('throws an error when the attribute name is not prefixed with data', () => {
      expect(() =>
        new HtmlSanitizerBuilder().allowDataAttributes(['foo']).build(),
      ).toThrowError(
        'data attribute: foo does not begin with the prefix "data-"',
      );
    });

    it('allows data attributes when called with onlyAllowAttributes', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .onlyAllowAttributes(new Set<string>(['src']))
        .allowDataAttributes(['data-foo'])
        .build();

      expect(
        sanitizer
          .sanitize(
            '<article data-foo="hello" src="https://google.com"></article>',
          )
          .toString(),
      ).toEqual('<article data-foo="hello"></article>');
    });

    it('allows any data- attributes when called with no argument', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowDataAttributes()
        .build();

      expect(
        sanitizer
          .sanitize(
            '<article data-foo="hello" src="https://google.com"></article>',
          )
          .toString(),
      ).toEqual('<article data-foo="hello"></article>');
    });

    describe('multiple times in the same builder', () => {
      it('allows any data- prefixed attributes when at least one call has no argument provided', () => {
        const sanitizerFinishWithNoArgument = new HtmlSanitizerBuilder()
          .allowDataAttributes(['data-foo', 'data-bar'])
          .allowDataAttributes()
          .build();

        expect(
          sanitizerFinishWithNoArgument
            .sanitize('<article data-hello="hello"></article>')
            .toString(),
        ).toEqual('<article data-hello="hello"></article>');

        const sanitizerFinishWithList = new HtmlSanitizerBuilder()
          .allowDataAttributes()
          .allowDataAttributes(['data-foo', 'data-bar'])
          .build();

        expect(
          sanitizerFinishWithList
            .sanitize('<article data-hello="hello" data-bar="bar"></article>')
            .toString(),
        ).toEqual('<article data-hello="hello" data-bar="bar"></article>');
      });
    });
  });

  describe('when calling allowStyleAttributes:', () => {
    it('allows style attributes', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowStyleAttributes()
        .build();

      expect(
        sanitizer
          .sanitize(
            '<div style="background-image: url(http://www.example.com/image3.jpg);"></div>',
          )
          .toString(),
      ).toEqual(
        '<div style="background-image: url(http://www.example.com/image3.jpg);"></div>',
      );
    });
  });

  describe('when calling allowClassAttributes():', () => {
    it('allows class attributes', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowClassAttributes()
        .build();

      expect(
        sanitizer.sanitize('<div class="my-class"></div>').toString(),
      ).toEqual('<div class="my-class"></div>');
    });
  });

  describe('when calling allowIdAttributes():', () => {
    it('allows id attributes', () => {
      const sanitizer = new HtmlSanitizerBuilder().allowIdAttributes().build();

      expect(sanitizer.sanitize('<div id="my-id"></div>').toString()).toEqual(
        '<div id="my-id"></div>',
      );
    });
  });

  describe('when calling allowNameAttributes():', () => {
    it('allows name attributes', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowNameAttributes()
        .build();

      expect(
        sanitizer.sanitize('<div name="my-name"></div>').toString(),
      ).toEqual('<div name="my-name"></div>');
    });

    it('allows name attributes on anchors', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowNameAttributes()
        .build();

      expect(sanitizer.sanitize('<a name="anchor"></a>').toString()).toEqual(
        '<a name="anchor"></a>',
      );
    });

    it('drops name attributes when not called', () => {
      const sanitizer = new HtmlSanitizerBuilder().build();

      expect(
        sanitizer.sanitize('<div name="my-name"></div>').toString(),
      ).toEqual('<div></div>');
    });

    it('still drops form elements', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowNameAttributes()
        .build();

      expect(
        sanitizer.sanitize('<form name="my-form"></form>').toString(),
      ).toEqual('');
    });
  });

  describe('when calling allowIdReferenceAttributes():', () => {
    it('allows idref attributes', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        .allowIdReferenceAttributes()
        .build();

      expect(
        sanitizer.sanitize('<div aria-labelledby="my-id"></div>').toString(),
      ).toEqual('<div aria-labelledby="my-id"></div>');
    });
  });

  describe('when calling withResourceUrlPolicy:', () => {
    it('sets resourceUrlPolicy to the provided value', () => {
      const resourceUrlPolicy = jasmine
        .createSpy<UrlPolicy>()
        .and.returnValue(new URL('https://returned.by.policy'));
      const sanitizer = new HtmlSanitizerBuilder()
        .withResourceUrlPolicy(resourceUrlPolicy)
        .build();

      const sanitized = sanitizer.sanitize(
        '<img src="https://google.com"></img>',
      );

      expect(resourceUrlPolicy).toHaveBeenCalledOnceWith(
        new URL('https://google.com'),
        {
          type: UrlPolicyHintsType.HTML_ATTRIBUTE,
          attributeName: 'src',
          elementName: 'IMG',
        },
      );
      expect(sanitized.toString()).toEqual(
        '<img src="https://returned.by.policy/" />',
      );
    });
  });

  describe('when calling withNavigationUrlPolicy:', () => {
    it('sets navigationUrlPolicy to the provided value', () => {
      const navigationUrlPolicy = jasmine
        .createSpy<UrlPolicy>()
        .and.returnValue(new URL('https://returned.by.policy'));
      const sanitizer = new HtmlSanitizerBuilder()
        .withNavigationUrlPolicy(navigationUrlPolicy)
        .build();

      const sanitized = sanitizer.sanitize('<a href="https://google.com"></a>');

      expect(navigationUrlPolicy).toHaveBeenCalledOnceWith(
        new URL('https://google.com'),
        {
          type: UrlPolicyHintsType.HTML_ATTRIBUTE,
          attributeName: 'href',
          elementName: 'A',
        },
      );
      expect(sanitized.toString()).toEqual(
        '<a href="https://returned.by.policy/"></a>',
      );
    });

    it('drops attributes when the policy returns null', () => {
      const navigationUrlPolicy = jasmine
        .createSpy<UrlPolicy>()
        .and.returnValue(null);
      const sanitizer = new HtmlSanitizerBuilder()
        .withNavigationUrlPolicy(navigationUrlPolicy)
        .build();

      const sanitized = sanitizer.sanitize('<a href="https://google.com"></a>');

      expect(navigationUrlPolicy).toHaveBeenCalledOnceWith(
        new URL('https://google.com'),
        {
          type: UrlPolicyHintsType.HTML_ATTRIBUTE,
          attributeName: 'href',
          elementName: 'A',
        },
      );
      expect(sanitized.toString()).toEqual('<a></a>');
    });

    it('drops javascript urls regardless of the policy', () => {
      const navigationUrlPolicy = jasmine
        .createSpy<UrlPolicy>()
        .and.returnValue(new URL('javascript:alert(1)'));
      const sanitizer = new HtmlSanitizerBuilder()
        .withNavigationUrlPolicy(navigationUrlPolicy)
        .build();

      const sanitized = sanitizer.sanitize(
        '<a href="javascript:alert(1)"></a>',
      );

      expect(navigationUrlPolicy).toHaveBeenCalledOnceWith(
        new URL('javascript:alert(1)'),
        {
          type: UrlPolicyHintsType.HTML_ATTRIBUTE,
          attributeName: 'href',
          elementName: 'A',
        },
      );
      expect(sanitized.toString()).toEqual(
        '<a href="about:invalid#zClosurez"></a>',
      );
    });

    it('drops sanitizes urls even when no policy is provided', () => {
      const sanitizer = new HtmlSanitizerBuilder()
        // No policy is provided.
        // .withNavigationUrlPolicy(...)
        .build();
      const sanitized = sanitizer.sanitize(
        '<a href="javascript:alert(1)"></a>',
      );
      expect(sanitized.toString()).toEqual(
        '<a href="about:invalid#zClosurez"></a>',
      );
    });
  });
});

describe('CssSanitizerBuilder', () => {
  const STYLE_SELECTOR = 'style:not(#safevalues-internal-style)';
  const ELEMENT_NAME = 'safevalues-with-css';

  /** Helper function to find the element with sanitized shadow root. */
  function findShadowRootElement(root: ParentNode): Element | null | undefined {
    return root.querySelector(ELEMENT_NAME);
  }

  /** Helper function to find the sanitized shadow root. */
  function findShadowRoot(root: ParentNode): ShadowRoot | null | undefined {
    return findShadowRootElement(root)?.shadowRoot;
  }

  describe('sanitizeToFragment', () => {
    // Overriding attachShadow (and changing the mode to 'open') is necessary to
    // inspect the contents of the shadow DOM.
    let originalAttachShadow: typeof Element.prototype.attachShadow;
    beforeEach(() => {
      originalAttachShadow = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (this: Element) {
        return originalAttachShadow.call(this, {mode: 'open'});
      };
    });
    afterEach(() => {
      Element.prototype.attachShadow = originalAttachShadow;
    });

    it('returns an instance of DocumentFragment', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const element = sanitizer.sanitizeToFragment('<div></div>');
      expect(element).toBeInstanceOf(DocumentFragment);
    });

    it('returns a DocumentFragment whose only child is the sanitized element with shadow DOM', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const element = sanitizer.sanitizeToFragment('<div></div>');
      expect(element.children.length).toBe(1);
      expect(element.children[0].tagName.toLowerCase()).toBe(ELEMENT_NAME);
      expect(element.children[0].shadowRoot).not.toBeNull();
    });

    it('adds internal CSS to the shadow DOM', () => {
      // Note that we don't test the exact content of the CSS so that this test
      // doesn't become a "change detector".
      const sanitizer = new CssSanitizerBuilder().build();
      const sanitized = sanitizer.sanitizeToFragment('<div></div>');
      const internalStyle = findShadowRoot(sanitized)?.querySelector(
        'style#safevalues-internal-style',
      );
      expect(internalStyle).not.toBeNull();
      expect(internalStyle?.textContent).toContain(':host');
    });

    it('keeps all STYLE elements', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const sanitized = sanitizer.sanitizeToFragment(
        '<div></div><style id="style1"></style><style id="style2"></style>',
      );

      const elements =
        findShadowRoot(sanitized)?.querySelectorAll(STYLE_SELECTOR);

      expect(elements).toHaveSize(2);
      expect(Array.from(elements!).map((e) => e.id)).toEqual(
        jasmine.arrayWithExactContents(['style1', 'style2']),
      );
    });

    it('keeps the STYLE attribute', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const sanitized = sanitizer.sanitizeToFragment(
        '<div style="background-image: url(http://www.example.com/image3.jpg);"></div>',
      );
      const div = findShadowRoot(sanitized)?.querySelector('div');
      const styleAttribute = div?.getAttribute('style');
      expect(styleAttribute).not.toBeNull();
    });

    it('sanitizes the content of the STYLE element', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const input = `<div>Hello</div><style>p { color: RED; fake-property: abcd; }</style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toBe('p { color: red; }');
    });

    it('sanitizes the content of the STYLE attribute', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const input = `<div style="color: red; fake-property: abcd;"></div>`;
      const output = sanitizer.sanitizeToFragment(input);
      const div = findShadowRoot(output)?.querySelector('div');
      expect(div?.getAttribute('style')).toBe('color: red;');
    });

    it('disallows animations by default', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const input = `
            <div>Hello</div>
            <style>
              @keyframes keyframes {
                from { color: red; }
                to { color: blue; }
              }
              div {
                animation-duration: 1s;
                animation-name: test;
              }
            </style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toBe('div {  }');
    });

    it('allows animations after allowAnimations is called', () => {
      const sanitizer = new CssSanitizerBuilder().allowAnimations().build();
      const input = `
          <div>Hello</div>
          <style>
            @keyframes keyframes {
              from { color: red; }
              to { color: blue; }
            }
            div {
              animation-duration: 1s;
              animation-name: test;
            }
          </style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toBe(
        '@keyframes keyframes { 0% { color: red; } 100% { color: blue; } }\n' +
          'div { animation-duration: 1s;animation-name: test; }',
      );
    });

    it('disallows transition-* properties by default', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const input = `<div>Hello</div><style>div { transition-duration: 1s; transition-property: width }</style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toBe('div {  }');
    });

    it('disallows transition shorthand by default', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const input = `<div>Hello</div><style>div { transition: all 1s; }</style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toBe('div {  }');
    });

    it('allows transition-* properties after allowTransitions is called', () => {
      const sanitizer = new CssSanitizerBuilder().allowTransitions().build();
      const input = `<div>Hello</div><style>div { transition-duration: 1s; transition-property: width }</style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toBe(
        'div { transition-duration: 1s;transition-property: width; }',
      );
    });

    it('allows transition shorthand after allowTransitions is called', () => {
      const sanitizer = new CssSanitizerBuilder().allowTransitions().build();
      const input = `<div>Hello</div><style>div { transition: all 1s; }</style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      // Different browsers expand the shorthand differently, and this is not
      // a specced behavior so it's easier to just check that the shorthand is
      // not removed.
      expect(style?.textContent).not.toEqual('div {  }');
    });

    it('allows all URLs when resource URL policy is not set', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const input = `<div>Hello</div><style>*{background-image: url(https://www.google.com/image.png)}</style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toEqual(
        '* { background-image: url("https://www.google.com/image.png"); }',
      );
    });

    it('when resource URL policy is set, its return value is used as URL', () => {
      const sanitizer = new CssSanitizerBuilder()
        .withResourceUrlPolicy(() => {
          return new URL('https://returned.by.policy');
        })
        .build();
      const input = `<div>Hello</div><style>*{background-image: url(https://www.google.com/image.png)}</style>`;
      const output = sanitizer.sanitizeToFragment(input);
      const style = findShadowRoot(output)?.querySelector(STYLE_SELECTOR);
      expect(style?.textContent).toEqual(
        '* { background-image: url("https://returned.by.policy/"); }',
      );
    });

    it('when navigation URL policy is set, its return value is used as URL', () => {
      const sanitizer = new CssSanitizerBuilder()
        .withNavigationUrlPolicy(() => {
          return new URL('https://returned.by.policy');
        })
        .build();
      const input = `<div>Hello div</div><a href="https://www.google.com">Hello anchor</a>`;
      const output = sanitizer.sanitizeToFragment(input);
      const anchor = findShadowRoot(output)?.querySelector(
        'a',
      ) as HTMLAnchorElement;
      expect(anchor.href!).toEqual('https://returned.by.policy/');
    });

    it('checks functions inside of functions', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      // env() keeps every browser from validating the value while parsing, so
      // the sanitizer, not the browser, is what drops `.bad`.
      const input = `<div>Hello</div><style>
          .ok { color: light-dark(rgb(0, 0, 0), rgb(255, 255, 255)); }
          .bad { color: light-dark(rgb(0, 0, 0), env(safe-area-inset-top, white)); }
        </style>`;

      const output = sanitizer.sanitizeToFragment(input);

      const css =
        findShadowRoot(output)?.querySelector(STYLE_SELECTOR)?.textContent;
      expect(css).toBe(
        '.ok { color: light-dark(rgb(0, 0, 0), rgb(255, 255, 255)); }\n.bad {  }',
      );
    });
  });

  describe('shadow DOM', () => {
    it('is closed by default', () => {
      const sanitizer = new CssSanitizerBuilder().build();
      const sanitized = sanitizer.sanitizeToFragment('<div></div>');
      const elem = findShadowRootElement(sanitized);

      // elem.shadowRoot returns null both when the shadow DOM is closed and
      // when there's no shadow DOM at all. attachShadow throws an exception
      // when there's already a shadow DOM.
      //
      // So to reliably check that the shadow DOM exists and is closed, we
      // check both that elem.shadowRoot is null and that attachShadow throws
      // an exception.
      expect(elem?.shadowRoot).toBeNull();
      expect(() => elem?.attachShadow({mode: 'open'})).toThrow();
    });

    it('is open after calling withOpenShadow', () => {
      const sanitizer = new CssSanitizerBuilder().withOpenShadow().build();
      const sanitized = sanitizer.sanitizeToFragment('<div></div>');
      const shadowRoot = findShadowRoot(sanitized);
      expect(shadowRoot).toBeInstanceOf(ShadowRoot);
    });

    describe('allowCssVariablePrefixes', () => {
      it('drops var() by default', () => {
        const sanitizer = new CssSanitizerBuilder().withOpenShadow().build();

        const sanitized = sanitizer.sanitizeToFragment(
          '<div style="color: var(--mat-fg, black)"></div>',
        );

        const shadowRoot = findShadowRoot(sanitized);
        expect(shadowRoot?.querySelector('div')?.getAttribute('style')).toBe(
          '',
        );
      });

      for (const prefix of ['--', 'mat-', '']) {
        it(`rejects invalid prefix '${prefix}'`, () => {
          const builder = new CssSanitizerBuilder();

          expect(() => builder.allowCssVariablePrefixes([prefix])).toThrow();
        });
      }

      it('ignores an empty prefix list', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowCssVariablePrefixes([])
          .build();

        const sanitized = sanitizer.sanitizeToFragment(
          '<div style="color: var(--mat-fg, black)"></div>',
        );

        const shadowRoot = findShadowRoot(sanitized);
        expect(shadowRoot?.querySelector('div')?.getAttribute('style')).toBe(
          '',
        );
      });

      it('preserves literal "--" prefix and filters by configured prefixes', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowCssVariablePrefixes(['--mat-', '--theme-'])
          .build();

        const sanitized = sanitizer.sanitizeToFragment(`
          <style>
            .a {
              color: var(--mat-fg, black);
              background-color: var(--secret-bg, red);
            }
            .b {
              color: var(--theme-on-surface);
            }
            .c {
              color: var(--mat-a\\.b);
            }
          </style>
          <div style="color: var(--mat-fg, black); background-color: var(--other, red)"></div>
        `);

        const shadowRoot = findShadowRoot(sanitized);
        const css = shadowRoot?.querySelector(STYLE_SELECTOR)?.textContent;
        expect(css).toContain('color: var(--mat-fg, black);');
        expect(css).toContain('color: var(--theme-on-surface);');
        expect(css).toContain('color: var(--mat-a\\2e b);');
        expect(css).not.toContain('--secret-bg');
        expect(shadowRoot?.querySelector('div')?.getAttribute('style')).toBe(
          'color: var(--mat-fg, black);',
        );
      });

      it('recovers pending-substitution shorthands using var()', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowCssVariablePrefixes(['--mat-'])
          .build();

        const sanitized = sanitizer.sanitizeToFragment(`
          <style>
            .card {
              border: 1px solid var(--mat-divider, #dadce0);
              background: var(--mat-bg, #ffffff) !important;
            }
          </style>
          <div style="border: 1px solid var(--mat-divider, #dadce0)"></div>
        `);

        const shadowRoot = findShadowRoot(sanitized);
        const css = shadowRoot?.querySelector(STYLE_SELECTOR)?.textContent;
        expect(css).toContain('border: 1px solid var(--mat-divider, #dadce0);');
        expect(css).toContain('background: var(--mat-bg, #ffffff) !important;');
        expect(
          shadowRoot?.querySelector('div')?.getAttribute('style'),
        ).toContain('border: 1px solid var(--mat-divider, #dadce0);');
      });

      it('does not duplicate non-var shorthands alongside their longhands', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowCssVariablePrefixes(['--mat-'])
          .build();

        const sanitized = sanitizer.sanitizeToFragment(`
          <style>
            .card {
              border: 1px solid red;
              padding: var(--mat-pad, 8px);
            }
          </style>
        `);

        const css =
          findShadowRoot(sanitized)?.querySelector(STYLE_SELECTOR)?.textContent;
        expect(css).toContain('padding: var(--mat-pad, 8px);');
        expect(css).toContain('border-top-width: 1px;');
        expect(css).not.toContain('border: 1px solid red;');
      });

      it('validates fallback arguments recursively and enforces resourceUrlPolicy', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowCssVariablePrefixes(['--mat-'])
          .withResourceUrlPolicy((url) =>
            url.hostname === 'allowed.test'
              ? new URL('https://rewritten.test/ok.png')
              : null,
          )
          .build();

        const sanitized = sanitizer.sanitizeToFragment(`
          <style>
            .ok {
              color: var(--mat-a, var(--mat-b, light-dark(black, white)));
            }
            .ok-ws {
              color: var( --mat-a , black );
            }
            .ok-url {
              background-image: var(--mat-bg, url("https://allowed.test/a.png"));
            }
            .ok-url-ws {
              background-image: var(--mat-bg, url( "https://allowed.test/b.png" ));
            }
            .bad-var {
              color: var(--mat-a, var(--secret));
            }
            .bad-fn {
              color: var(--mat-a, env(safe-area-inset-top, black));
            }
            .bad-url {
              background-image: var(--mat-bg, url("https://evil.test/x.png"));
            }
          </style>
        `);

        const css =
          findShadowRoot(sanitized)?.querySelector(STYLE_SELECTOR)?.textContent;
        expect(css).toContain(
          'color: var(--mat-a, var(--mat-b, light-dark(black, white)));',
        );
        expect(css).toContain('color: var( --mat-a , black );');
        expect(css).toContain(
          'background-image: var(--mat-bg, url("https://rewritten.test/ok.png"));',
        );
        const okUrlWsRule =
          css?.split('\n').find((line) => line.startsWith('.ok-url-ws ')) ?? '';
        expect([
          // Chrome and Firefox preserve whitespace after `url(` inside `var()`.
          '.ok-url-ws { background-image: var(--mat-bg, url( "https://rewritten.test/ok.png" )); }',
          // Safari strips leading whitespace after `url(`.
          '.ok-url-ws { background-image: var(--mat-bg, url("https://rewritten.test/ok.png" )); }',
        ]).toContain(okUrlWsRule);
        expect(css).not.toContain('--secret');
        expect(css).not.toContain('env(');
        expect(css).not.toContain('evil.test');
      });

      it('rejects "all" property with var()', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowCssVariablePrefixes(['--mat-'])
          .build();

        const sanitized = sanitizer.sanitizeToFragment(
          '<div style="all: var(--mat-reset)"></div>',
        );

        const shadowRoot = findShadowRoot(sanitized);
        expect(shadowRoot?.querySelector('div')?.getAttribute('style')).toBe(
          '',
        );
      });

      it('drops breakout tokens and clamps out-of-range escapes in var()', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowCssVariablePrefixes(['--mat-'])
          .build();
        const payload = 'var(--mat-x) </\\73 tyle><img src=x onerror=alert`1`>';

        const sanitized = sanitizer.sanitizeToFragment(`
          <style>
            div {
              color: ${payload};
              border-color: var(--mat-a, red </\\73 tyle><img src=x>);
              background-color: var(--mat-y, \\ffffff );
            }
          </style>
          <div style="color: ${payload.replace(/</g, '&lt;')}"></div>
        `);

        const shadowRoot = findShadowRoot(sanitized);
        expect(shadowRoot?.innerHTML).not.toContain('</style><img');
        expect(
          shadowRoot?.querySelector(STYLE_SELECTOR)?.textContent,
        ).not.toContain('border-color');
        expect(
          shadowRoot?.querySelector('div')?.getAttribute('style') ?? '',
        ).not.toContain('<');
      });
    });

    describe('allowRadioAndCheckboxInputs', () => {
      function getSanitizedHtml(frag: DocumentFragment): string {
        const shadowRoot = findShadowRoot(frag);
        return Array.from(shadowRoot?.children ?? [])
          .filter((el) => el.id !== 'safevalues-internal-style')
          .map((el) => el.outerHTML)
          .join('');
      }

      it('allows label with "for" by default and strips input by default', () => {
        const sanitizer = new CssSanitizerBuilder().withOpenShadow().build();

        const frag = sanitizer.sanitizeToFragment(`
          <label for="tab-1">Tab 1</label>
          <input type="radio" id="tab-1" />
        `);

        expect(getSanitizedHtml(frag)).toBe('<label for="tab-1">Tab 1</label>');
      });

      it('does not allow label in light-DOM HtmlSanitizerBuilder', () => {
        const sanitizer = new HtmlSanitizerBuilder().build();

        const sanitized = sanitizer.sanitize(
          '<label for="tab-1">Tab 1</label>',
        );

        expect(sanitized.toString()).toBe('');
      });

      it('preserves radio and checkbox inputs and drops unsafe attributes/types', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowRadioAndCheckboxInputs()
          .build();

        const frag = sanitizer.sanitizeToFragment(`
          <label for="t1">
            <input id="t1" type="RADIO" checked value="a" autofocus autocomplete="off" list="dl" onclick="alert(1)" />
            Tab
          </label>
          <input type="CheckBox" disabled />
          <!-- U+212A Kelvin sign folds to 'k' under Unicode toLowerCase(), but browsers treat it as type="text". -->
          <input type="chec\u212Abox" />
          <input type=" radio " />
          <input type="password" />
          <input type="file" />
          <input type="text" />
          <input />
        `);

        expect(getSanitizedHtml(frag)).toBe(
          `<label for="t1">
            <input id="t1" type="RADIO" checked="" value="a">
            Tab
          </label><input type="CheckBox" disabled="">`,
        );
      });

      it('drops input elements when onlyAllowAttributes strips "type"', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowRadioAndCheckboxInputs()
          .onlyAllowAttributes(new Set(['id']))
          .build();

        const frag = sanitizer.sanitizeToFragment(
          '<input id="t1" type="radio" />',
        );

        expect(getSanitizedHtml(frag)).toBe('');
      });
    });

    describe('allowMediaQueries', () => {
      it('drops @media rules by default', () => {
        const sanitizer = new CssSanitizerBuilder().withOpenShadow().build();

        const frag = sanitizer.sanitizeToFragment(
          '<style>@media (max-width: 600px) { div { color: white; } }</style>',
        );

        const css =
          findShadowRoot(frag)?.querySelector(STYLE_SELECTOR)?.textContent;
        expect(css).toBe('');
      });

      it('allows @media rules after allowMediaQueries is called', () => {
        const sanitizer = new CssSanitizerBuilder()
          .withOpenShadow()
          .allowMediaQueries()
          .build();

        const frag = sanitizer.sanitizeToFragment(
          '<style>@media (max-width: 600px) { div { color: white; } }</style>',
        );

        const css =
          findShadowRoot(frag)?.querySelector(STYLE_SELECTOR)?.textContent;
        expect(css).toBe(
          '@media (max-width: 600px) {\ndiv { color: white; }\n}',
        );
      });
    });
  });
});
