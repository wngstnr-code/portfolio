// Phones, small tablets and short landscape screens get the compact UI.
// Keep in sync with the `(max-width: 768px), (max-height: 500px)` media queries in the CSS.
export const isCompactScreen = () =>
    window.innerWidth <= 768 || window.innerHeight <= 500;

// Touch-first devices have no hover, so nothing should follow the pointer
export const isTouchScreen = () =>
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;
