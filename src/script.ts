import './style.css';

import Application from './Application/Application';

// Phones get the lightweight OS directly instead of the heavy 3D scene.
// Append ?3d to the URL to force the 3D experience anyway.
const params = new URLSearchParams(window.location.search);
const isPhone =
    window.matchMedia('(pointer: coarse)').matches &&
    Math.min(window.screen.width, window.screen.height) < 768;

if (isPhone && !params.has('3d')) {
    window.location.replace('/os/');
} else {
    new Application();
}
