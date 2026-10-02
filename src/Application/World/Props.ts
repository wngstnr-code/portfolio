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
        this.createBooks();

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
        // The frame leans back by TILT and rests its lowest back edge on the desk
        const TILT = 0.3;
        const lowest = (H / 2) * Math.cos(TILT) + 15 * Math.sin(TILT);

        // Stand: a strut from the back of the frame down to the desk. Its foot is placed
        // in frame space at the desk's height, so it never pokes through the picture.
        const top = new THREE.Vector3(0, 60, -25);
        const footZ = -330;
        const footY = (-(lowest - 2) - footZ * Math.sin(TILT)) / Math.cos(TILT);
        const foot = new THREE.Vector3(0, footY, footZ);
        const strut = foot.clone().sub(top);
        const stand = new THREE.Mesh(new THREE.BoxGeometry(60, strut.length(), 20), wood);
        stand.position.copy(top).add(foot).multiplyScalar(0.5);
        stand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), strut.normalize());

        frame.add(border, picture, stand);
        frame.position.set(-3050, DESK_Y + lowest - 2, 1150);
        // The default camera looks in from +x/+z, so face that way, tilted up a little
        frame.rotation.set(-TILT, Math.PI / 4, 0, 'YXZ');
        this.group.add(frame);
    }

    /**
     * Three hardcover books where the loose paper stack used to be, spines facing
     * the camera, with a rubber debugging duck sitting on top. Each book is built
     * like a real hardcover: two boards and a spine wrapped around an inset page
     * block, so the covers read as lines above and below the pages.
     */
    createBooks() {
        const stack = new THREE.Group();
        const pages = new THREE.MeshStandardMaterial({ map: pagesTexture(), roughness: 0.9 });
        const BOARD = 14; // cover thickness
        const INSET = 22; // how far the pages sit inside the covers

        const books = [
            {
                title: 'DESIGNING DATA-INTENSIVE APPLICATIONS',
                cover: ['Designing Data-', 'Intensive Applications'],
                author: 'KLEPPMANN',
                art: 'database' as CoverArt,
                color: '#1f2f4f',
                ink: '#f2ead8',
                size: [900, 130, 680],
                turn: 0.06,
            },
            {
                title: 'MASTERING ETHEREUM',
                cover: ['Mastering', 'Ethereum'],
                author: 'ANTONOPOULOS · WOOD',
                art: 'ethereum' as CoverArt,
                color: '#6d2a1f',
                ink: '#f3c66b',
                size: [820, 110, 620],
                turn: -0.1,
            },
            {
                title: 'CLEAN CODE',
                cover: ['Clean Code'],
                author: 'ROBERT C. MARTIN',
                art: 'braces' as CoverArt,
                color: '#2a2a2e',
                ink: '#f2efe6',
                size: [760, 100, 560],
                turn: 0.14,
            },
        ];

        let y = 0;
        books.forEach((b) => {
            const [length, thickness, width] = b.size;
            const book = new THREE.Group();
            const cover = new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.6 });
            const spineFace = new THREE.MeshStandardMaterial({
                map: spineTexture(b.title, b.author, b.color, b.ink, length / thickness),
                roughness: 0.6,
            });

            // Boards stop at the spine so the two never overlap (no z-fighting at the corner)
            const boardGeometry = new THREE.BoxGeometry(length, BOARD, width - BOARD);
            const art = new THREE.MeshStandardMaterial({
                map: coverTexture(b.cover, b.author, b.art, b.color, b.ink, length / (width - BOARD)),
                roughness: 0.6,
            });
            // The front cover art goes on the top face (+y)
            const top = new THREE.Mesh(boardGeometry, [cover, cover, art, cover, cover, cover]);
            top.position.set(0, thickness / 2 - BOARD / 2, -BOARD / 2);
            const bottom = new THREE.Mesh(boardGeometry, cover);
            bottom.position.set(0, -top.position.y, -BOARD / 2);
            // BoxGeometry faces: +x, -x, +y, -y, +z, -z; the title goes on +z
            const spine = new THREE.Mesh(new THREE.BoxGeometry(length, thickness, BOARD), [cover, cover, cover, cover, spineFace, cover]);
            spine.position.z = width / 2 - BOARD / 2;
            const block = new THREE.Mesh(new THREE.BoxGeometry(length - INSET * 2, thickness - BOARD * 2, width - BOARD - INSET), pages);
            block.position.z = (INSET - BOARD) / 2;

            book.add(top, bottom, spine, block);
            book.position.y = y + thickness / 2;
            book.rotation.y = b.turn;
            stack.add(book);
            y += thickness;
        });

        const duck = this.createDuck();
        // Towards the back-left of the top cover, so the cover title stays in view
        duck.position.set(-150, y, -110);
        duck.rotation.y = 0.5;
        stack.add(duck);

        stack.position.set(-1640, DESK_Y, -210);
        // The default camera sits towards -x/+z. Turned a little past facing it, so both the
        // spines (+z) and the page edges at the +x end (clear of the paper tray) are in view
        stack.rotation.y = -Math.PI / 4 - 0.35;
        this.group.add(stack);
    }

    /** Classic yellow rubber duck, about 9 cm tall, looking along +z. */
    createDuck() {
        const duck = new THREE.Group();
        const yellow = new THREE.MeshStandardMaterial({ color: 0xffcf1f, roughness: 0.35 });
        const orange = new THREE.MeshStandardMaterial({ color: 0xff8a1c, roughness: 0.4 });
        const black = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });

        const body = new THREE.Mesh(new THREE.SphereGeometry(150, 40, 28), yellow);
        body.scale.set(1, 0.72, 1.22);
        body.position.y = 108;
        // Tail: a small cone pointing up and back
        const tail = new THREE.Mesh(new THREE.ConeGeometry(55, 120, 24), yellow);
        tail.position.set(0, 175, -165);
        tail.rotation.x = -0.9;
        const head = new THREE.Mesh(new THREE.SphereGeometry(92, 36, 24), yellow);
        head.position.set(0, 285, 75);
        const beak = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), orange);
        beak.scale.set(1.1, 0.42, 1.25);
        beak.position.set(0, 262, 160);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(13, 16, 12), black);
        const left = eye.clone();
        left.position.set(-46, 312, 140);
        const right = eye.clone();
        right.position.set(46, 312, 140);

        duck.add(body, tail, head, beak, left, right);
        return duck;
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

// Book spine: author and title along the spine, sized to the face's aspect ratio
function spineTexture(title: string, author: string, color: string, ink: string, aspect: number) {
    const c = document.createElement('canvas');
    c.height = 128;
    c.width = Math.round(128 * aspect);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, c.width, c.height);
    // Thin rules near the ends, like a printed hardcover
    ctx.fillStyle = ink;
    ctx.fillRect(28, 18, 6, 92);
    ctx.fillRect(c.width - 34, 18, 6, 92);
    ctx.textBaseline = 'middle';
    // Author on the left, title on the right: the left end of the stack sits behind the paper tray
    ctx.font = '30px Georgia, serif';
    const authorWidth = ctx.measureText(author).width;
    ctx.fillText(author, 64, 66);

    // The title gets the space right of the author: one line if it fits at a readable
    // size, otherwise two lines split at the word break that balances them best
    const room = c.width - 64 - authorWidth - 48 - 64;
    const fits = (lines: string[], size: number) => {
        ctx.font = `bold ${size}px Georgia, serif`;
        return lines.every((l) => ctx.measureText(l).width <= room);
    };
    let lines = [title];
    let size = 54;
    while (size > 34 && !fits(lines, size)) size--;
    if (!fits(lines, size)) {
        const words = title.split(' ');
        let best = lines;
        let bestWidth = Infinity;
        for (let i = 1; i < words.length; i++) {
            const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
            ctx.font = 'bold 40px Georgia, serif';
            const w = Math.max(...pair.map((l) => ctx.measureText(l).width));
            if (w < bestWidth) [best, bestWidth] = [pair, w];
        }
        lines = best;
        size = 44;
        while (size > 16 && !fits(lines, size)) size--;
    }
    ctx.font = `bold ${size}px Georgia, serif`;
    ctx.textAlign = 'right';
    lines.forEach((l, i) => ctx.fillText(l, c.width - 64, 66 + (i - (lines.length - 1) / 2) * size * 1.05));
    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 8;
    return texture;
}

type CoverArt = 'braces' | 'ethereum' | 'database';

/**
 * Front cover: a simple graphic in the back half and the title near the spine (the
 * edge facing the camera). The two sit in separate bands, and every line of text
 * is shrunk to fit its width, so nothing overlaps.
 */
function coverTexture(lines: string[], author: string, art: CoverArt, color: string, ink: string, aspect: number) {
    const c = document.createElement('canvas');
    c.height = 512;
    c.width = Math.round(512 * aspect);
    const ctx = c.getContext('2d')!;
    const W = c.width;
    const H = c.height;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Graphic band: top 45% of the canvas, on the right (the duck sits on the left)
    const gx = W * 0.72;
    const gy = H * 0.27;
    const g = H * 0.17;
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    if (art === 'ethereum') {
        ctx.beginPath();
        ctx.moveTo(gx, gy - g * 1.1);
        ctx.lineTo(gx + g * 0.7, gy + g * 0.05);
        ctx.lineTo(gx, gy + g * 0.4);
        ctx.lineTo(gx - g * 0.7, gy + g * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gx - g * 0.7, gy + g * 0.25);
        ctx.lineTo(gx, gy + g * 0.6);
        ctx.lineTo(gx + g * 0.7, gy + g * 0.25);
        ctx.lineTo(gx, gy + g * 1.1);
        ctx.closePath();
        ctx.fill();
    } else if (art === 'database') {
        for (let i = 0; i < 3; i++) {
            const y = gy - g * 0.75 + i * g * 0.6;
            ctx.beginPath();
            ctx.ellipse(gx, y, g * 0.9, g * 0.25, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(gx - g * 0.9, gy - g * 0.75);
        ctx.lineTo(gx - g * 0.9, gy + g * 0.45);
        ctx.moveTo(gx + g * 0.9, gy - g * 0.75);
        ctx.lineTo(gx + g * 0.9, gy + g * 0.45);
        ctx.stroke();
    } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `bold ${Math.round(g * 1.9)}px Menlo, Consolas, monospace`;
        ctx.fillText('{ }', gx, gy);
    }

    // Title band: bottom half, left aligned; each line shrinks until it fits
    const left = 60;
    const maxWidth = W - left * 2;
    const fit = (text: string, size: number, weight: string) => {
        ctx.font = `${weight} ${size}px Georgia, serif`;
        while (size > 18 && ctx.measureText(text).width > maxWidth) ctx.font = `${weight} ${--size}px Georgia, serif`;
        return size;
    };
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    // The title lines and the author share the band from 52% down to the inner border
    const AUTHOR = 34;
    const GAP = 16;
    const band = H - 48 - H * 0.52;
    const byHeight = Math.floor((band - AUTHOR - GAP) / (lines.length * 1.12));
    const titleSize = Math.min(byHeight, ...lines.map((l) => fit(l, 76, 'bold')));
    let y = H * 0.52;
    lines.forEach((l) => {
        y += titleSize * 1.12;
        ctx.font = `bold ${titleSize}px Georgia, serif`;
        ctx.fillText(l, left, y);
    });
    const authorSize = fit(author, AUTHOR, 'normal');
    ctx.fillText(author, left, y + GAP + authorSize);

    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 8;
    return texture;
}

// Page edges: off-white with a few uneven lines, like the edges of stacked sheets
function pagesTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#f4f0e6';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(70, 62, 50, 0.55)';
    for (let y = 18; y < 120; y += 18) {
        const start = 8 + ((y * 37) % 60);
        ctx.fillRect(start, y, 120 + ((y * 53) % 110), 3);
    }
    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 8;
    return texture;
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
