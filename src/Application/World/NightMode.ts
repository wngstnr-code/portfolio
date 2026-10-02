import * as THREE from 'three';
import UIEventBus from '../UI/EventBus';

/**
 * Night mode for the baked scene.
 *
 * The scene's lighting is baked into its textures, so instead of real lights we
 * patch the baked materials' shaders: at night every texel is darkened to a cool
 * ambient and re-lit by soft light pools from the monitor and the desk lamp.
 * uNight blends between the original day look (0) and the night look (1).
 */

// Shared by every patched material, so one update animates the whole scene
export const nightUniforms = {
    uNight: { value: 0 },
    uScreenPos: { value: new THREE.Vector3(0, 900, 650) },
    // Set by Props to just below the desk lamp's bulb
    uLampPos: { value: new THREE.Vector3(-2950, -60, -880) },
};

const VERTEX_HEAD = /* glsl */ `
varying vec3 vNightWorldPos;
`;

const VERTEX_BODY = /* glsl */ `
#include <project_vertex>
vNightWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
`;

const FRAGMENT_HEAD = /* glsl */ `
uniform float uNight;
uniform vec3 uScreenPos;
uniform vec3 uLampPos;
varying vec3 vNightWorldPos;

vec3 lightPool(vec3 lightPos, vec3 color, float radius) {
    float d = distance(vNightWorldPos, lightPos) / radius;
    return color / (1.0 + d * d);
}

vec3 applyNight(vec3 day) {
    vec3 ambient = vec3(0.06, 0.075, 0.16);
    vec3 screen = lightPool(uScreenPos, vec3(0.55, 0.85, 0.95) * 1.9, 1500.0);
    vec3 lamp = lightPool(uLampPos, vec3(1.0, 0.66, 0.36) * 2.2, 1250.0);
    return mix(day, day * (ambient + screen + lamp), uNight);
}
`;

const FRAGMENT_BODY = /* glsl */ `
outgoingLight = applyNight(outgoingLight);
#include <output_fragment>
`;

export function applyNightShader(material: THREE.Material) {
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, nightUniforms);
        shader.vertexShader =
            VERTEX_HEAD +
            shader.vertexShader.replace('#include <project_vertex>', VERTEX_BODY);
        shader.fragmentShader =
            FRAGMENT_HEAD +
            shader.fragmentShader.replace(
                '#include <output_fragment>',
                FRAGMENT_BODY
            );
    };
    material.needsUpdate = true;
}

// Visitors see night mode between 18:00 and 06:00 their local time
export const isNightNow = () => {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
};

export default class NightMode {
    target: number;
    listeners: ((night: number) => void)[] = [];

    constructor() {
        this.target = isNightNow() ? 1 : 0;
        nightUniforms.uNight.value = this.target;

        UIEventBus.on('nightToggle', (night: boolean) => {
            this.target = night ? 1 : 0;
        });
    }

    // Lets non-baked objects (real lights, reflections) follow the transition
    onChange(listener: (night: number) => void) {
        this.listeners.push(listener);
        listener(nightUniforms.uNight.value);
    }

    update() {
        const current = nightUniforms.uNight.value;
        if (current === this.target) return;
        const next =
            Math.abs(this.target - current) < 0.01
                ? this.target
                : current + (this.target - current) * 0.06;
        nightUniforms.uNight.value = next;
        this.listeners.forEach((l) => l(next));
    }
}
