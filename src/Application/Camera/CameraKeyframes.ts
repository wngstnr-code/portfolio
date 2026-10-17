import * as THREE from 'three';
import { CameraKey } from './Camera';
import Time from '../Utils/Time';
import Application from '../Application';
import Mouse from '../Utils/Mouse';
import Sizes from '../Utils/Sizes';
import { isTouchScreen } from '../Utils/screen';

// Vertical field of view of the camera (Camera.ts)
const FOV = 35;
// The monitor's screen: CSS size in world units and its depth (MonitorScreen.ts)
const SCREEN = { w: 1280, h: 1024, z: 255 };

export class CameraKeyframeInstance {
    position: THREE.Vector3;
    focalPoint: THREE.Vector3;

    constructor(keyframe: CameraKeyframe) {
        this.position = keyframe.position;
        this.focalPoint = keyframe.focalPoint;
    }

    update() {}
}

const keys: { [key in CameraKey]: CameraKeyframe } = {
    idle: {
        position: new THREE.Vector3(-13000, 8500, 13000),
        focalPoint: new THREE.Vector3(0, -700, 0),
    },
    monitor: {
        position: new THREE.Vector3(0, 950, 2000),
        focalPoint: new THREE.Vector3(0, 950, 0),
    },
    desk: {
        position: new THREE.Vector3(0, 1800, 5500),
        focalPoint: new THREE.Vector3(0, 500, 0),
    },
    loading: {
        position: new THREE.Vector3(-35000, 35000, 35000),
        focalPoint: new THREE.Vector3(0, -5000, 0),
    },
    orbitControlsStart: {
        position: new THREE.Vector3(-15000, 10000, 15000),
        focalPoint: new THREE.Vector3(-100, 350, 0),
    },
};

export class MonitorKeyframe extends CameraKeyframeInstance {
    application: Application;
    sizes: Sizes;
    targetPos: THREE.Vector3;
    origin: THREE.Vector3;

    constructor() {
        const keyframe = keys.monitor;
        super(keyframe);
        this.application = new Application();
        this.sizes = this.application.sizes;
        this.origin = new THREE.Vector3().copy(keyframe.position);
        this.targetPos = new THREE.Vector3().copy(keyframe.position);
    }

    update() {
        // Close enough that the screen (plus a sliver of bezel) fills the view: its height
        // on wide screens, its width on tall ones such as phones and portrait tablets
        const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
        const aspect = this.sizes.width / this.sizes.height;
        const fitHeight = (SCREEN.h * 1.12) / 2 / tanHalfFov;
        const fitWidth = (SCREEN.w * 1.06) / 2 / (tanHalfFov * aspect);
        this.targetPos.z = SCREEN.z + Math.max(fitHeight, fitWidth);
        this.position.copy(this.targetPos);
    }
}

export class LoadingKeyframe extends CameraKeyframeInstance {
    constructor() {
        const keyframe = keys.loading;
        super(keyframe);
    }

    update() {}
}

export class DeskKeyframe extends CameraKeyframeInstance {
    origin: THREE.Vector3;
    application: Application;
    mouse: Mouse;
    sizes: Sizes;
    targetFoc: THREE.Vector3;
    targetPos: THREE.Vector3;
    touch: boolean;

    constructor() {
        const keyframe = keys.desk;
        super(keyframe);
        this.application = new Application();
        this.mouse = this.application.mouse;
        this.sizes = this.application.sizes;
        this.origin = new THREE.Vector3().copy(keyframe.position);
        this.targetFoc = new THREE.Vector3().copy(keyframe.focalPoint);
        this.targetPos = new THREE.Vector3().copy(keyframe.position);
        this.touch = isTouchScreen();
    }

    update() {
        // Touch screens have no hover, so the last tap would leave the view turned to
        // one side: look straight ahead instead
        const mouseX = this.touch ? this.sizes.width / 2 : this.mouse.x;
        const mouseY = this.touch ? this.sizes.height / 2 : this.mouse.y;

        // How far the view turns towards the mouse: the focal point swings much
        // further than the camera moves, so it feels like turning your head
        const LOOK_X = 2.5;
        const LOOK_Y = 1.6;
        this.targetFoc.x +=
            ((mouseX - this.sizes.width / 2) * LOOK_X - this.targetFoc.x) * 0.05;
        this.targetFoc.y +=
            (-(mouseY - this.sizes.height) * LOOK_Y - this.targetFoc.y) * 0.05;

        this.targetPos.x +=
            (mouseX - this.sizes.width / 2 - this.targetPos.x) * 0.025;
        this.targetPos.y +=
            (-(mouseY - this.sizes.height * 2) - this.targetPos.y) *
            0.025;

        const aspect = this.sizes.height / this.sizes.width;
        this.targetPos.z = this.origin.z + aspect * 3000 - 1800;

        this.focalPoint.copy(this.targetFoc);
        this.position.copy(this.targetPos);
    }
}

export class IdleKeyframe extends CameraKeyframeInstance {
    time: Time;
    origin: THREE.Vector3;
    sizes: Sizes;

    constructor() {
        const keyframe = keys.idle;
        super(keyframe);
        this.origin = new THREE.Vector3().copy(keyframe.position);
        this.time = new Time();
        this.sizes = new Application().sizes;
    }

    update() {
        this.position.x =
            Math.sin((this.time.elapsed + 19000) * 0.00008) * this.origin.x;
        this.position.y =
            Math.sin((this.time.elapsed + 1000) * 0.000004) * 2600 +
            this.origin.y -
            2000;
        this.position.z = this.origin.z;

        // Tall screens see less of the room from side to side, so step back until it fits
        const aspect = this.sizes.width / this.sizes.height;
        const stepBack = Math.max(1, 0.85 / aspect);
        this.position
            .sub(this.focalPoint)
            .multiplyScalar(stepBack)
            .add(this.focalPoint);
    }
}

export class OrbitControlsStart extends CameraKeyframeInstance {
    constructor() {
        const keyframe = keys.orbitControlsStart;
        super(keyframe);
    }

    update() {}
}
