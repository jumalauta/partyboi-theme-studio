// @vitest-environment jsdom
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {setupScreenMock} from './screenMock';

const setupDom = () => {
    document.body.innerHTML = `
        <main class="shown" id="screen1"></main>
        <main id="screen2"></main>
    `;
};

const sendSlide = (html: string) => {
    window.dispatchEvent(new MessageEvent('message', {data: html}));
};

const screen1 = () => document.querySelector('#screen1')!;
const screen2 = () => document.querySelector('#screen2')!;

describe('setupScreenMock', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        setupDom();
        setupScreenMock(window);
    });

    it('writes the first slide into #screen2 and swaps shown', () => {
        sendSlide('<article>Hello</article>');

        expect(screen2().innerHTML).toBe('<article>Hello</article>');
        expect(screen1().classList.contains('shown')).toBe(false);
        expect(screen2().classList.contains('shown')).toBe(true);
    });

    it('marks the outgoing screen as .hiding during the transition', () => {
        sendSlide('<p>a</p>');
        expect(screen1().classList.contains('hiding')).toBe(true);

        vi.advanceTimersByTime(1000);
        expect(screen1().classList.contains('hiding')).toBe(false);
    });

    it('alternates between #screen1 and #screen2 on subsequent slides', () => {
        sendSlide('<p>first</p>');
        expect(screen2().innerHTML).toBe('<p>first</p>');

        sendSlide('<p>second</p>');
        expect(screen1().innerHTML).toBe('<p>second</p>');
        expect(screen1().classList.contains('shown')).toBe(true);
        expect(screen2().classList.contains('shown')).toBe(false);

        sendSlide('<p>third</p>');
        expect(screen2().innerHTML).toBe('<p>third</p>');
        expect(screen2().classList.contains('shown')).toBe(true);
    });

    it('keeps adding .hiding to the outgoing screen each cycle', () => {
        sendSlide('<p>1</p>');
        vi.advanceTimersByTime(1000);

        sendSlide('<p>2</p>');
        expect(screen2().classList.contains('hiding')).toBe(true);
        vi.advanceTimersByTime(1000);
        expect(screen2().classList.contains('hiding')).toBe(false);
    });
});
