// Wraps the contents of every slide <h1> in <span class="heading-text">.
//
// The heading text is gradient-filled with `background-clip: text` (see
// .heading-text in screen.css). That has to live on an element whose only
// background is the text gradient: stacking it over the box fill on the <h1>
// itself makes Firefox paint the gradient across the whole box. Partyboi's
// slide markup has no inner element to hang it on, so one is added here.
//
// Slides are swapped in by screen.js at any time, so a MutationObserver wraps
// each heading as it is inserted. Without this script the headings fall back
// to the plain solid colour set on h1.

const WRAPPER_CLASS = "heading-text";

const wrapHeading = (h1) => {
  if (h1.querySelector(`:scope > .${WRAPPER_CLASS}`)) return;
  const wrapper = document.createElement("span");
  wrapper.className = WRAPPER_CLASS;
  wrapper.append(...h1.childNodes);
  h1.append(wrapper);
};

const wrapHeadings = () => document.querySelectorAll("h1").forEach(wrapHeading);

// Wrapping adds nodes and so re-triggers the observer once; the second pass
// finds every heading already wrapped and changes nothing.
new MutationObserver(wrapHeadings).observe(document.documentElement, {
  childList: true,
  subtree: true,
});

wrapHeadings();
