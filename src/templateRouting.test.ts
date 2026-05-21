import {describe, expect, it} from 'vitest';
import {getInitialIndex} from './templateRouting';

describe('getInitialIndex', () => {
    const slidesCount = 5;

    it('returns 0 for the root path', () => {
        expect(getInitialIndex('/', slidesCount)).toBe(0);
    });

    it('returns the parsed index for /N', () => {
        expect(getInitialIndex('/3', slidesCount)).toBe(3);
    });

    it('parses a numeric prefix even with trailing junk (parseInt behaviour)', () => {
        expect(getInitialIndex('/2-anything', slidesCount)).toBe(2);
    });

    it('returns 0 when the segment is not numeric', () => {
        expect(getInitialIndex('/foo', slidesCount)).toBe(0);
    });

    it('returns 0 when the index is out of range (>= slidesCount)', () => {
        expect(getInitialIndex('/99', slidesCount)).toBe(0);
    });

    it('returns 0 for negative indices', () => {
        expect(getInitialIndex('/-1', slidesCount)).toBe(0);
    });

    it('returns 0 for an empty pathname', () => {
        expect(getInitialIndex('', slidesCount)).toBe(0);
    });

    it('accepts the last valid index (slidesCount - 1)', () => {
        expect(getInitialIndex('/4', slidesCount)).toBe(4);
    });
});
