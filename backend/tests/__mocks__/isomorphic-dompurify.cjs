// Jest stub for isomorphic-dompurify. The real package pulls in jsdom, whose
// dependency tree contains ESM-only packages Jest cannot require(). Tests that
// need real sanitization should run against a DOM environment instead.
'use strict';

const DOMPurify = {
  sanitize: (dirty) => (typeof dirty === 'string' ? dirty : String(dirty ?? ''))
};

module.exports = DOMPurify;
module.exports.default = DOMPurify;
