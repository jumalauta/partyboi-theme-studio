// Linter for theme CSS. Validates that the stylesheet parses, uses
// real properties/values/units/at-rules/functions per the CSS spec,
// and only uses modern syntax (no vendor prefixes, no legacy color
// or media notation). Purely stylistic rules from stylelint-config-standard
// are turned off — class names come from Partyboi templates and we don't
// dictate formatting.
export default {
  extends: ["stylelint-config-standard"],
  rules: {
    // --- modern syntax only ---
    "at-rule-no-vendor-prefix": true,
    "media-feature-name-no-vendor-prefix": true,
    "property-no-vendor-prefix": true,
    "selector-no-vendor-prefix": true,
    "value-no-vendor-prefix": true,
    "color-function-notation": "modern",
    "alpha-value-notation": "percentage",
    "hue-degree-notation": "angle",
    "import-notation": "string",
    "media-feature-range-notation": "context",
    "length-zero-no-unit": [true, { ignore: ["custom-properties"] }],

    // --- spec validity ---
    "property-no-unknown": true,
    "unit-no-unknown": true,
    "declaration-property-value-no-unknown": true,
    "at-rule-no-unknown": true,
    "function-no-unknown": true,
    "no-invalid-position-at-import-rule": true,
    "no-invalid-double-slash-comments": true,
    "no-duplicate-selectors": true,

    // --- formatting / naming opinions: off ---
    "value-keyword-case": null,
    "color-hex-length": null,
    "selector-class-pattern": null,
    "custom-property-empty-line-before": null,
    "declaration-empty-line-before": null,
    "rule-empty-line-before": null,
    "at-rule-empty-line-before": null,
    "comment-empty-line-before": null,
    "declaration-block-no-redundant-longhand-properties": null,
    "shorthand-property-no-redundant-values": null,
    "no-descending-specificity": null,
    "font-family-name-quotes": null,
    "font-family-no-missing-generic-family-keyword": null,
    "comment-whitespace-inside": null,
    "number-max-precision": null,
    "declaration-block-single-line-max-declarations": null,
    "no-duplicate-selectors": null,
  },
};
