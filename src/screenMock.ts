// Local replacement for Partyboi's `screen.js` slide-rotation runtime.
// Cross-fades between two screen divs whenever a new slide HTML arrives
// via postMessage.

export const setupScreenMock = (win: Window): void => {
    const doc = win.document;
    const screens = [
        doc.querySelector("#screen1")!,
        doc.querySelector("#screen2")!,
    ];

    let currentScreen: 0 | 1 = 0;

    win.addEventListener("message", event => {
        currentScreen = (currentScreen + 1) % 2 as 0 | 1;
        screens[currentScreen].innerHTML = event.data;
        screens.forEach((s) => s.classList.toggle("shown"));

        const hiding = screens[1 - currentScreen];
        hiding.classList.add("hiding");
        win.setTimeout(() => {
            hiding.classList.remove("hiding");
        }, 1000);
    });
};

if (typeof document !== 'undefined' && document.querySelector('#screen1')) {
    setupScreenMock(window);
}
