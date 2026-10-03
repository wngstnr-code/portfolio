import AudioManager from './AudioManager';
import * as THREE from 'three';
import UIEventBus from '../UI/EventBus';
import { Vector3 } from 'three';

export class AudioSource {
    manager: AudioManager;

    constructor(manager: AudioManager) {
        this.manager = manager;
    }

    update() {}
}
export class ComputerAudio extends AudioSource {
    lastKey: string;

    constructor(manager: AudioManager) {
        super(manager);

        document.addEventListener('mousedown', (event) => {
            // @ts-ignore
            if (event.inComputer) {
                this.manager.playAudio('mouseDown', {
                    volume: 0.8,
                    position: new THREE.Vector3(800, -300, 1200),
                });
            }
        });

        document.addEventListener('mouseup', (event) => {
            // @ts-ignore
            if (event.inComputer) {
                this.manager.playAudio('mouseUp', {
                    volume: 0.8,
                    position: new THREE.Vector3(800, -300, 1200),
                });
            }
        });

        UIEventBus.on('computerPower', (event: string) => {
            if (event === 'shutdown' || event === 'restart') {
                this.manager.playAudio('shutdown', { volume: 0.4, randDetuneScale: 0 });
            } else if (event === 'post') {
                this.manager.playAudio('postBeep', {
                    volume: 0.25,
                    randDetuneScale: 0,
                    position: new THREE.Vector3(0, 950, 255),
                });
            }
        });

        document.addEventListener('keyup', (event) => {
            // @ts-ignore
            if (event.inComputer) {
                this.lastKey = '';
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key.includes('_AUTO_')) {
                this.manager.playAudio('ccType', {
                    volume: 0.1,
                    randDetuneScale: 0,
                    pitch: 20,
                });
                return;
            }
            if (this.lastKey === event.key) return;
            this.lastKey = event.key;

            // @ts-ignore
            if (event.inComputer) {
                this.manager.playAudio('keyboardKeydown', {
                    volume: 0.8,
                    position: new THREE.Vector3(-300, -400, 1200),
                });
            }
        });
    }
}

// Background music comes in right under the startup sound, then fades up
const MUSIC_DELAY = 500;
const MUSIC_FADE = 2500;
// Music volume relative to the rain at every camera position. Above 1 because the rain
// covers the whole spectrum and would otherwise mask a soft pad.
const MUSIC_LEVEL = 1.4;
// The music is muffled less than the rain, so it stays clear while using the computer
const MUSIC_CUTOFF_SCALE = 2.5;
// The music drops back while the computer is switched off, leaving mostly the rain
const MUSIC_OFF_LEVEL = 0.35;

export class AmbienceAudio extends AudioSource {
    poolKey: string;
    musicKey: string;
    musicStart = 0;
    musicPower = 1;
    musicPowerTarget = 1;

    constructor(manager: AudioManager) {
        super(manager);
        UIEventBus.on('computerPower', (event: string) => {
            if (event === 'off') this.musicPowerTarget = MUSIC_OFF_LEVEL;
            if (event === 'on') this.musicPowerTarget = 1;
        });
        UIEventBus.on('loadingScreenDone', () => {
            this.poolKey = this.manager.playAudio('rain', {
                volume: 1,
                loop: true,
                randDetuneScale: 0,
                filter: {
                    type: 'lowpass',
                    frequency: 1000,
                },
            });
            this.manager.playAudio('startup', {
                volume: 0.4,
                randDetuneScale: 0,
            });
            setTimeout(() => {
                this.musicKey = this.manager.playAudio('music', {
                    volume: 0.0001,
                    loop: true,
                    randDetuneScale: 0,
                    filter: {
                        type: 'lowpass',
                        frequency: 1000,
                    },
                });
                this.musicStart = performance.now();
            }, MUSIC_DELAY);
        });
    }

    update() {
        // Outdoor rain: open and crisp from the room view, like standing out in it, then
        // muffled a bit at the desk and more at the monitor, as if stepping inside. The
        // music follows the same curve, quieter.
        // Each stop is [camera distance, low-pass cutoff in Hz, volume]; the camera sits
        // ~2200 from the origin at the monitor, ~5800 at the desk and ~20000 idle.
        const stops: [number, number, number][] = [
            [2200, 800, 0.08],
            [5800, 2500, 0.15],
            [15000, 20000, 0.25],
        ];
        const distance = this.manager.application.camera.instance.position.length();
        const i = distance < stops[1][0] ? 0 : 1;
        const [d0, f0, v0] = stops[i];
        const [d1, f1, v1] = stops[i + 1];
        const t = THREE.MathUtils.clamp((distance - d0) / (d1 - d0), 0, 1);

        // Cutoff moves on a log scale so each step sounds even
        const cutoff = f0 * Math.pow(f1 / f0, t);
        const volume = THREE.MathUtils.lerp(v0, v1, t);
        this.manager.setAudioFilterFrequency(this.poolKey, cutoff);
        this.manager.setAudioVolume(this.poolKey, volume);

        if (this.musicKey) {
            const fade = Math.min(1, (performance.now() - this.musicStart) / MUSIC_FADE);
            this.musicPower += (this.musicPowerTarget - this.musicPower) * 0.02;
            this.manager.setAudioFilterFrequency(this.musicKey, Math.min(20000, cutoff * MUSIC_CUTOFF_SCALE));
            this.manager.setAudioVolume(this.musicKey, volume * MUSIC_LEVEL * fade * this.musicPower);
        }
    }
}
