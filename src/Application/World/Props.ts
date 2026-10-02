import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import Application from '../Application';
import NightMode, { applyNightShader, nightUniforms } from './NightMode';

// The desk top sits at y = -450 in world units (~33 units per cm)
const DESK_Y = -450;

/**
 * Extra props that are not part of the baked scene: an architect desk lamp, a
 * trophy and an award frame. They use real (non-baked) materials, so they get their own
 * lights, which only affect these props since the baked scene is unlit.
 */
export default class Props {
    application: Application;
    scene: THREE.Scene;
    group: THREE.Group;
    envMap: THREE.Texture;
    metals: THREE.MeshStandardMaterial[] = [];

    constructor(nightMode: NightMode) {
        this.application = new Application();
        this.scene = this.application.scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);

        const pmrem = new THREE.PMREMGenerator(this.application.renderer.instance);
        this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();

        const lamp = this.createArchitectLamp();
        const lights = this.createLights();
        this.createTrophy();
        this.createAwardFrame();

        nightMode.onChange((night) => {
            lights.hemi.intensity = THREE.MathUtils.lerp(1.0, 0.25, night);
            lights.key.intensity = THREE.MathUtils.lerp(1.1, 0.15, night);
            lights.screen.intensity = THREE.MathUtils.lerp(0, 1.4, night);
            lights.lamp.intensity = THREE.MathUtils.lerp(0, 2.0, night);
            lamp.glow.color.copy(lamp.offColor).lerp(lamp.onColor, night);
            lamp.halo.opacity = night * 0.6;
            this.metals.forEach((m) => (m.envMapIntensity = THREE.MathUtils.lerp(1, 0.35, night)));
        });
    }

    createLights() {
        const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
        const key = new THREE.DirectionalLight(0xffffff, 1.1);
        key.position.set(-3000, 6000, 4000);
        const screen = new THREE.PointLight(0x7fdde0, 0, 3000, 1.6);
        screen.position.copy(nightUniforms.uScreenPos.value);
        const lamp = new THREE.PointLight(0xffb36b, 0, 3200, 1.6);
        lamp.position.copy(nightUniforms.uLampPos.value);
        this.group.add(hemi, key, screen, lamp);
        return { hemi, key, screen, lamp };
    }

    metal(color: number, roughness: number) {
        const m = new THREE.MeshStandardMaterial({
            color,
            metalness: 1,
            roughness,
            envMap: this.envMap,
        });
        this.metals.push(m);
        return m;
    }

    /**
     * Modern architect lamp in the back-left corner of the desk: weighted round
     * base, two slim arms with brass hinges, and a cone head bent down towards
     * the desk. At night the inside of the head glows and lights the desk.
     */
    createArchitectLamp() {
        const lamp = new THREE.Group();
        const charcoal = new THREE.MeshStandardMaterial({ color: 0x232327, roughness: 0.45, metalness: 0.35 });
        const brass = this.metal(0xc9a24f, 0.3);

        // A cylinder spanning two points, used for the arms
        const rod = (a: THREE.Vector3, b: THREE.Vector3, radius: number) => {
            const dir = b.clone().sub(a);
            const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 20), charcoal);
            mesh.position.copy(a).add(b).multiplyScalar(0.5);
            mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
            return mesh;
        };
        // Hinge: a short brass axle across the arm
        const hinge = (p: THREE.Vector3) => {
            const mesh = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 70, 20), brass);
            mesh.position.copy(p);
            mesh.rotation.x = Math.PI / 2;
            mesh.rotation.z = Math.PI / 4;
            return mesh;
        };

        const base = new THREE.Mesh(new THREE.CylinderGeometry(175, 185, 45, 48), charcoal);
        base.position.y = 22;
        const post = new THREE.Vector3(0, 90, 0);
        const shoulder = new THREE.Vector3(0, 110, 0);
        const elbow = new THREE.Vector3(-80, 950, -120);
        const wrist = new THREE.Vector3(520, 1130, 470);

        // Head: open cone aimed down and forward, over the papers
        const aim = new THREE.Vector3(0.3, -1, 0.34).normalize();
        const head = new THREE.Mesh(
            new THREE.ConeGeometry(160, 280, 48, 1, true),
            new THREE.MeshStandardMaterial({ color: 0x232327, roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide })
        );
        head.position.copy(wrist).addScaledVector(aim, 150);
        head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim.clone().negate());

        const offColor = new THREE.Color(0xcfc7b6);
        const onColor = new THREE.Color(0xfff2d0);
        const glow = new THREE.MeshBasicMaterial({ color: offColor, side: THREE.DoubleSide });
        const bulb = new THREE.Mesh(new THREE.CircleGeometry(150, 48), glow);
        bulb.position.copy(wrist).addScaledVector(aim, 270);
        bulb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), aim);

        const halo = new THREE.SpriteMaterial({
            map: haloTexture(),
            color: 0xffb060,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        const sprite = new THREE.Sprite(halo);
        sprite.position.copy(bulb.position).addScaledVector(aim, 40);
        sprite.scale.setScalar(620);

        lamp.add(
            base,
            rod(new THREE.Vector3(0, 40, 0), post, 34),
            hinge(shoulder),
            rod(shoulder, elbow, 18),
            hinge(elbow),
            rod(elbow, wrist, 16),
            hinge(wrist),
            head,
            bulb,
            sprite
        );
        lamp.position.set(-2950, DESK_Y, -880);
        lamp.rotation.y = 0.15;
        lamp.scale.setScalar(1.3);
        this.group.add(lamp);

        // The night light pool sits just below the bulb, in world space
        lamp.updateMatrixWorld(true);
        const light = bulb.getWorldPosition(new THREE.Vector3()).addScaledVector(aim, 120);
        nightUniforms.uLampPos.value.copy(light);
        return { glow, halo, offColor, onColor, light };
    }

    /** Gold cup on a black base, where the binders used to stand behind the coffee. */
    createTrophy() {
        const trophy = new THREE.Group();
        const gold = this.metal(0xe8b84a, 0.22);
        const marble = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.25, metalness: 0.1 });

        const base = new THREE.Mesh(new THREE.BoxGeometry(330, 120, 330), marble);
        base.position.y = 60;
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(240, 70, 240), marble);
        plinth.position.y = 155;

        // Cup profile (radius, height), revolved around the y axis
        const profile = [
            [0, 200], [95, 200], [95, 215], [40, 240], [30, 330], [45, 380],
            [150, 420], [185, 520], [190, 640], [175, 640], [170, 525], [140, 435], [0, 425],
        ].map(([r, y]) => new THREE.Vector2(r, y));
        const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), gold);
        gold.side = THREE.DoubleSide;

        const handleGeo = new THREE.TorusGeometry(75, 14, 12, 32, Math.PI);
        const left = new THREE.Mesh(handleGeo, gold);
        left.position.set(-185, 545, 0);
        left.rotation.z = Math.PI / 2;
        const right = left.clone();
        right.position.x = 185;
        right.rotation.z = -Math.PI / 2;

        const plate = new THREE.Mesh(new THREE.PlaneGeometry(170, 60), gold);
        plate.position.set(0, 60, 172);

        trophy.add(base, plinth, cup, left, right, plate);
        trophy.position.set(1830, DESK_Y, -500);
        trophy.rotation.y = 0.6;
        trophy.scale.setScalar(1.8);
        this.group.add(trophy);
    }

    /** Framed award on a small stand in the front-left corner, facing the camera. */
    createAwardFrame() {
        const frame = new THREE.Group();
        const wood = new THREE.MeshStandardMaterial({ color: 0x2a1b12, roughness: 0.6 });
        const W = 700;
        const H = 520;

        const border = new THREE.Mesh(new THREE.BoxGeometry(W, H, 30), wood);
        // Keep the picture well in front of the frame's face (z = 15) to avoid z-fighting
        const art = new THREE.MeshBasicMaterial({ map: this.awardTexture() });
        applyNightShader(art);
        const picture = new THREE.Mesh(new THREE.PlaneGeometry(W - 70, H - 70), art);
        picture.position.z = 24;
        const stand = new THREE.Mesh(new THREE.BoxGeometry(60, 420, 20), wood);
        stand.position.set(0, -60, -150);
        stand.rotation.x = 0.55;

        frame.add(border, picture, stand);
        frame.position.set(-3050, DESK_Y + H / 2 - 10, 1150);
        // The default camera looks in from +x/+z, so face that way
        frame.rotation.set(-0.12, Math.PI / 4, 0, 'YXZ');
        this.group.add(frame);
    }

    awardTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1260;
        canvas.height = 900;
        const ctx = canvas.getContext('2d')!;
        const navy = '#0b1f4d';

        ctx.fillStyle = '#f6f1e3';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#b8902f';
        ctx.lineWidth = 14;
        ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
        ctx.lineWidth = 4;
        ctx.strokeRect(70, 70, canvas.width - 140, canvas.height - 140);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#b8902f';
        ctx.font = 'bold 120px Georgia, serif';
        ctx.fillText('★', 630, 230);
        ctx.fillStyle = navy;
        ctx.font = 'bold 96px Georgia, serif';
        ctx.fillText('OVERALL WINNER', 630, 380);
        ctx.font = 'italic 56px Georgia, serif';
        ctx.fillText('& WDK Track Winner', 630, 460);
        ctx.font = 'bold 60px Georgia, serif';
        ctx.fillText('Tether Developers Cup 2026', 630, 590);
        ctx.fillStyle = '#5b5b5b';
        ctx.font = '44px Georgia, serif';
        ctx.fillText('Wangsit Nursyahada  ·  Tarkam', 630, 690);

        const texture = new THREE.CanvasTexture(canvas);
        texture.encoding = THREE.sRGBEncoding;
        texture.anisotropy = 8;
        return texture;
    }
}

// Soft round glow; fades to black because it is drawn with additive blending
function haloTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 128, 128);
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgb(255,255,255)');
    g.addColorStop(0.2, 'rgb(120,120,120)');
    g.addColorStop(0.5, 'rgb(28,28,28)');
    g.addColorStop(1, 'rgb(0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
}
