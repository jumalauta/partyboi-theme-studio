import {describe, expect, it} from 'vitest';
import {injectIntoBody} from './htmlInject';

describe('injectIntoBody', () => {
    it('inserts the snippet immediately after a plain <body>', () => {
        const out = injectIntoBody('<html><body><p>x</p></body></html>', '<div id="injected"/>');
        expect(out).toBe('<html><body><div id="injected"/><p>x</p></body></html>');
    });

    it('preserves attributes on the body tag', () => {
        const out = injectIntoBody('<body class="foo" data-x="y"><p>x</p></body>', '<i/>');
        expect(out).toBe('<body class="foo" data-x="y"><i/><p>x</p></body>');
    });

    it('matches the body tag case-insensitively (templates use lowercase, but be safe)', () => {
        const out = injectIntoBody('<HTML><BODY><P>x</P></BODY></HTML>', '<i/>');
        // The opening tag is normalized to lowercase since the regex emits `<body...>`,
        // but the injection still happens correctly.
        expect(out).toContain('<i/><P>x</P>');
    });

    it('returns the doc unchanged when snippet is empty string', () => {
        const doc = '<body><p>x</p></body>';
        expect(injectIntoBody(doc, '')).toBe(doc);
    });

    it('returns the doc unchanged when snippet is undefined', () => {
        const doc = '<body><p>x</p></body>';
        expect(injectIntoBody(doc, undefined)).toBe(doc);
    });

    it('returns the doc unchanged when there is no body tag', () => {
        const doc = '<html><head></head></html>';
        expect(injectIntoBody(doc, '<i/>')).toBe(doc);
    });

    it('only injects into the first <body> occurrence', () => {
        const doc = '<body><p>1</p></body><body><p>2</p></body>';
        const out = injectIntoBody(doc, '<i/>');
        expect(out).toBe('<body><i/><p>1</p></body><body><p>2</p></body>');
    });
});
