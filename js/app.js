import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// 文字 / 图片粒子的呼吸动画：基于原始位置，不累积变形
function gentleWaveAnimation(particles, time) {
    const positions = particles.geometry.attributes.position.array;
    let base = particles.userData.basePositions;
    if (!base) base = particles.userData.basePositions = positions.slice();
    for (let i = 0; i < positions.length; i += 3) {
        positions[i] = base[i];
        positions[i + 1] = base[i + 1] + Math.sin(time * 1.6 + base[i] * 0.7) * 0.045;
        positions[i + 2] = base[i + 2] + Math.sin(time * 1.2 + base[i] * 0.5 + base[i + 1] * 0.5) * 0.22;
    }
}

// ============== 配置常量 ==============
const PARTICLE_CONFIG = {
    nebula: {
        name: '星云',
        createPositions: (count) => {
            const positions = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                const radius = Math.random() * 5 + 2;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
                positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
                positions[i * 3 + 2] = radius * Math.cos(phi);
            }
            return positions;
        },
        animation: (particles, time, handData) => {
            const positions = particles.geometry.attributes.position.array;
            let base = particles.userData.basePositions;
            if (!base) base = particles.userData.basePositions = positions.slice();
            for (let i = 0; i < positions.length; i += 3) {
                const x = base[i], y = base[i + 1], z = base[i + 2];
                const dist = Math.sqrt(x * x + y * y + z * z);
                const scale = 1 + Math.sin(time * 0.5 + dist * 2) * 0.08;
                positions[i] = x * scale;
                positions[i + 1] = y * scale;
                positions[i + 2] = z * scale;
            }
        }
    },
    fireworks: {
        name: '烟花',
        createPositions: (count) => {
            const positions = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.random() * 3;
                const height = (Math.random() - 0.5) * 4;
                positions[i * 3] = Math.cos(angle) * radius;
                positions[i * 3 + 1] = height;
                positions[i * 3 + 2] = Math.sin(angle) * radius;
            }
            return positions;
        },
        animation: (particles, time, handData) => {
            const positions = particles.geometry.attributes.position.array;
            const velocities = particles.userData.velocities;
            // 首次运行动画时初始化速度数组（createMainParticles 中创建的是空数组，不能用真值判断）
            if (!velocities || velocities.length === 0) {
                particles.userData.velocities = [];
                for (let i = 0; i < positions.length / 3; i++) {
                    particles.userData.velocities.push({
                        x: (Math.random() - 0.5) * 0.02,
                        y: (Math.random() - 0.5) * 0.02,
                        z: (Math.random() - 0.5) * 0.02
                    });
                }
            }
            const vels = particles.userData.velocities;
            for (let i = 0; i < positions.length; i += 3) {
                const idx = i / 3;
                positions[i] += vels[idx].x;
                positions[i + 1] += vels[idx].y;
                positions[i + 2] += vels[idx].z;
                if (Math.abs(positions[i]) > 6) vels[idx].x *= -1;
                if (Math.abs(positions[i + 1]) > 6) vels[idx].y *= -1;
                if (Math.abs(positions[i + 2]) > 6) vels[idx].z *= -1;
            }
        }
    },
    heart: {
        name: '爱心',
        createPositions: (count) => {
            const positions = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                // 2D 爱心参数曲线，向内随机填充形成饱满心形
                const theta = Math.random() * Math.PI * 2;
                const shrink = Math.sqrt(Math.random()); // 偏向边缘
                let x = 16 * Math.pow(Math.sin(theta), 3);
                let y = 13 * Math.cos(theta) - 5 * Math.cos(2 * theta)
                      - 2 * Math.cos(3 * theta) - Math.cos(4 * theta);
                x *= shrink * 0.19;
                y *= shrink * 0.19;
                // 厚度：中心厚、边缘薄，形成立体心
                const thickness = 1.7 * Math.sqrt(Math.max(0, 1 - shrink * shrink));
                positions[i * 3] = x;
                positions[i * 3 + 1] = y + 0.5;
                positions[i * 3 + 2] = (Math.random() - 0.5) * thickness;
            }
            return positions;
        },
        animation: (particles, time, handData) => {
            const positions = particles.geometry.attributes.position.array;
            // 记录初始形状，心跳基于原始位置缩放（非累积变形）
            let base = particles.userData.basePositions;
            if (!base) base = particles.userData.basePositions = positions.slice();
            // 心跳节律：咚咚-停（双峰脉冲，周期约 1.3 秒）
            const t = (time * 0.75) % 1;
            let beat = 0;
            if (t < 0.15) beat = Math.sin(Math.PI * t / 0.15);
            else if (t > 0.25 && t < 0.45) beat = 0.6 * Math.sin(Math.PI * (t - 0.25) / 0.2);
            const scale = 1 + beat * 0.12;
            for (let i = 0; i < positions.length; i++) {
                positions[i] = base[i] * scale;
            }
        }
    },
    flower: {
        name: '花朵',
        createPositions: (count) => {
            const positions = new Float32Array(count * 3);
            const petals = 6;
            for (let i = 0; i < count; i++) {
                const petal = Math.floor(Math.random() * petals);
                const angle = (petal / petals) * Math.PI * 2;
                const radius = Math.random() * 2 + 0.5;
                const spread = Math.random() * 0.5;
                positions[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * spread;
                positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
                positions[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * spread;
            }
            return positions;
        },
        animation: (particles, time, handData) => {
            const positions = particles.geometry.attributes.position.array;
            let base = particles.userData.basePositions;
            if (!base) base = particles.userData.basePositions = positions.slice();
            const breathe = 1 + Math.sin(time * 2) * 0.06;
            for (let i = 0; i < positions.length; i += 3) {
                const x = base[i], z = base[i + 2];
                const dist = Math.sqrt(x * x + z * z);
                positions[i] = x * breathe;
                positions[i + 2] = z * breathe;
                positions[i + 1] = base[i + 1] + Math.sin(time * 3 + dist * 2) * 0.12;
            }
        }
    },
    christmastree: {
        name: '圣诞树',
        createPositions: (count) => {
            const positions = new Float32Array(count * 3);
            // 树身占 70%：从顶到底逐渐变粗的锥形螺旋
            const treeCount = Math.floor(count * 0.7);
            for (let i = 0; i < treeCount; i++) {
                const t = i / treeCount;            // 0=顶 1=底
                const angle = t * Math.PI * 14;     // 螺旋缠绕彩灯感
                const radius = t * 1.7 + 0.08;
                const jitter = (Math.random() - 0.5) * 0.25 * t + 0.04;
                positions[i * 3] = Math.cos(angle) * (radius + jitter);
                positions[i * 3 + 1] = 2.6 - t * 5.2;
                positions[i * 3 + 2] = Math.sin(angle) * (radius + jitter);
            }
            // 顶部星形占 10%：五角星轮廓
            const starCount = Math.floor(count * 0.1);
            for (let s = 0; s < starCount; s++) {
                const pointIdx = Math.floor(Math.random() * 5);
                const outer = 0.55;
                const inner = outer * 0.42;
                const aOut = (pointIdx / 5) * Math.PI * 2 - Math.PI / 2;
                const aIn = aOut + Math.PI / 5;
                const f = Math.random(); // 在角点与内点之间插值
                const r = inner + (outer - inner) * f;
                const a = aIn + (aOut - aIn) * (Math.random() < 0.5 ? 0 : 1) + (Math.random() - 0.5) * 0.25;
                positions[(treeCount + s) * 3] = Math.cos(a) * r * (f * 0.6 + 0.4);
                positions[(treeCount + s) * 3 + 1] = 3.3 + Math.sin(a) * r;
                positions[(treeCount + s) * 3 + 2] = Math.sin(a) * r * (f * 0.6 + 0.4) * 0.3;
            }
            // 落雪占 20%：树周围的雪花
            for (let s = 0; s < count - treeCount - starCount; s++) {
                const idx = treeCount + starCount + s;
                const angle = Math.random() * Math.PI * 2;
                const radius = 2 + Math.random() * 3;
                positions[idx * 3] = Math.cos(angle) * radius;
                positions[idx * 3 + 1] = (Math.random() - 0.5) * 8;
                positions[idx * 3 + 2] = Math.sin(angle) * radius;
            }
            return positions;
        },
        animation: (particles, time, handData) => {
            const positions = particles.geometry.attributes.position.array;
            const count = positions.length / 3;
            const treeCount = Math.floor(count * 0.7);
            const starCount = Math.floor(count * 0.1);
            const snowCount = count - treeCount - starCount;
            // 记录树与星星的初始位置（雪花单独处理）
            if (!particles.userData.snowBase) {
                particles.userData.snowBase = true;
            }
            // 星星闪烁：顶部星微幅缩放
            let starBase = particles.userData.starBase;
            if (!starBase) starBase = particles.userData.starBase = positions.slice(treeCount * 3, (treeCount + starCount) * 3);
            const twinkle = 1 + Math.sin(time * 3) * 0.12;
            for (let s = 0; s < starCount; s++) {
                positions[(treeCount + s) * 3] = starBase[s * 3] * twinkle;
                positions[(treeCount + s) * 3 + 1] = starBase[s * 3 + 1] + (starBase[s * 3 + 1] - 3.3) * (twinkle - 1);
                positions[(treeCount + s) * 3 + 2] = starBase[s * 3 + 2] * twinkle;
            }
            // 雪花缓慢飘落 + 水平摆动，落到底部回到顶部
            let snowXZ = particles.userData.snowXZ;
            if (!snowXZ) snowXZ = particles.userData.snowXZ = [];
            for (let s = 0; s < snowCount; s++) {
                if (!snowXZ[s]) {
                    snowXZ[s] = { x: positions[(treeCount + starCount + s) * 3], z: positions[(treeCount + starCount + s) * 3 + 2] };
                }
                const idx = treeCount + starCount + s;
                let y = positions[idx * 3 + 1] - 0.012 - (s % 3) * 0.004; // 不同的雪花速度不同
                if (y < -4.5) y = 4.5;
                positions[idx * 3 + 1] = y;
                positions[idx * 3] = snowXZ[s].x + Math.sin(time * 1.2 + s) * 0.25;
                positions[idx * 3 + 2] = snowXZ[s].z + Math.cos(time + s * 0.7) * 0.2;
            }
        }
    },
    galaxy: {
        name: '星系',
        createPositions: (count) => {
            const positions = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                const arm = Math.floor(Math.random() * 3);
                // 半径偏向中心，角度随半径弯曲形成旋臂
                const radius = Math.pow(Math.random(), 0.65) * 3.9 + 0.25;
                const angle = arm * (Math.PI * 2 / 3) + radius * 0.62 + (Math.random() - 0.5) * 0.35;
                const spread = 0.08 + radius * 0.07;
                positions[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * spread;
                positions[i * 3 + 1] = (Math.random() - 0.5) * (0.55 - radius * 0.08);
                positions[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * spread;
            }
            return positions;
        },
        animation: (particles, time, handData) => {
            const positions = particles.geometry.attributes.position.array;
            const count = positions.length / 3;
            let base = particles.userData.basePositions;
            if (!base) base = particles.userData.basePositions = positions.slice();
            const rot = time * 0.18;
            const cos = Math.cos(rot), sin = Math.sin(rot);
            for (let i = 0; i < count; i++) {
                const x = base[i * 3], z = base[i * 3 + 2];
                positions[i * 3] = x * cos - z * sin;
                positions[i * 3 + 1] = base[i * 3 + 1];
                positions[i * 3 + 2] = x * sin + z * cos;
            }
        }
    },
    text: {
        name: '文字',
        createPositions: () => textParticleData.positions.slice(),
        animation: gentleWaveAnimation
    },
    image: {
        name: '图片',
        createPositions: () => imageParticleData.positions.slice(),
        animation: gentleWaveAnimation
    }
};

// ============== 全局变量 ==============
let scene, camera, renderer, composer;
let mainParticles, backgroundParticles;
let currentModel = 'nebula';
let particleColor = new THREE.Color(0x00ffff);
let particleDensity = 5000;
let glowIntensity = 1.5;
let rotationSpeed = 1;
let targetExpansion = 1;
let currentExpansion = 1;
let handData = { detected: false, palmOpen: 1, position: { x: 0, y: 0 } };
// 自定义文字 / 图片粒子数据（positions 必有，colors 仅图片模式保留原色）
let textParticleData, imageParticleData;
let customText = '你好世界';
let customImageElement = null;
// 无摄像头时的鼠标 / 触摸控制
let pointerControl = { active: false, targetX: 0, targetY: 0 };

// 模型顺序（✌ 手势按此顺序循环切换）
const MODEL_ORDER = ['nebula', 'fireworks', 'heart', 'flower', 'christmastree', 'galaxy'];
const VICTORY_HOLD_FRAMES = 15; // ✌ 手势需保持的帧数（约 0.5~1 秒）
let victoryHoldFrames = 0;       // ✌ 手势已连续保持的帧数
let victoryLock = false;         // 触发切换后的锁，手势松开后解除

// MediaPipe
let hands, videoElement;
let cameraRunning = false;

// ============== 初始化 ==============
async function init() {
    try {
        applyUrlParams();
        setupScene();
        setupBackgroundParticles();
        if (currentModel === 'text' && !buildTextParticles(customText)) currentModel = 'nebula';
        createMainParticles(currentModel);
        syncPresetButtons();
        setupPostProcessing();
        setupEventListeners();

        // Start animation immediately so particles render
        animate();

        // Try to setup MediaPipe, but don't block on failure
        setupMediaPipe().catch(err => {
            console.warn('MediaPipe initialization failed:', err);
        });
    } catch (err) {
        console.error('Initialization error:', err);
    } finally {
        // Always hide loading screen after a timeout
        setTimeout(hideLoadingScreen, 3000);
    }
}

function setupScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050510);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 8;

    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // 光源
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x00ffff, 1, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0xff00ff, 0.8, 100);
    pointLight2.position.set(-10, -10, 10);
    scene.add(pointLight2);
}

function setupBackgroundParticles() {
    const bgCount = 3000;
    const bgGeometry = new THREE.BufferGeometry();
    const bgPositions = new Float32Array(bgCount * 3);
    const bgColors = new Float32Array(bgCount * 3);

    for (let i = 0; i < bgCount; i++) {
        bgPositions[i * 3] = (Math.random() - 0.5) * 100;
        bgPositions[i * 3 + 1] = (Math.random() - 0.5) * 100;
        bgPositions[i * 3 + 2] = (Math.random() - 0.5) * 100 - 30;

        const color = new THREE.Color();
        color.setHSL(Math.random(), 0.8, 0.6);
        bgColors[i * 3] = color.r;
        bgColors[i * 3 + 1] = color.g;
        bgColors[i * 3 + 2] = color.b;
    }

    bgGeometry.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
    bgGeometry.setAttribute('color', new THREE.BufferAttribute(bgColors, 3));

    const bgMaterial = new THREE.PointsMaterial({
        size: 0.15,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    backgroundParticles = new THREE.Points(bgGeometry, bgMaterial);
    scene.add(backgroundParticles);
}

function createMainParticles(modelName) {
    if (mainParticles) {
        scene.remove(mainParticles);
        mainParticles.geometry.dispose();
        mainParticles.material.dispose();
    }

    const config = PARTICLE_CONFIG[modelName];
    const positions = config.createPositions(particleDensity);
    const count = positions.length / 3;

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const isCustomImage = modelName === 'image' && imageParticleData.colors
        && imageParticleData.colors.length === count * 3;
    let colors;
    if (isCustomImage) {
        colors = imageParticleData.colors.slice();
    } else {
        colors = new Float32Array(count * 3);
        const baseHSL = {};
        particleColor.getHSL(baseHSL);
        const tmp = new THREE.Color();
        for (let i = 0; i < count; i++) {
            tmp.setHSL((baseHSL.h + Math.random() * 0.3) % 1, 1, 0.6);
            colors[i * 3] = tmp.r;
            colors[i * 3 + 1] = tmp.g;
            colors[i * 3 + 2] = tmp.b;
        }
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: (modelName === 'text' || modelName === 'image') ? 0.055 : 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });

    mainParticles = new THREE.Points(geometry, material);
    mainParticles.userData.velocities = [];
    mainParticles.userData.config = config;
    mainParticles.userData.keepColors = isCustomImage;
    // 每颗粒子固定的色相偏移，避免每帧随机闪烁
    const hueOffsets = new Float32Array(count);
    for (let i = 0; i < count; i++) hueOffsets[i] = Math.random() * 0.25;
    mainParticles.userData.hueOffsets = hueOffsets;
    const baseTiltX = modelName === 'galaxy' ? 0.55 : modelName === 'flower' ? 0.35 : 0;
    mainParticles.userData.baseTiltX = baseTiltX;
    mainParticles.rotation.set(baseTiltX, 0, 0);
    scene.add(mainParticles);
}

function setupPostProcessing() {
    composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        glowIntensity,
        0.4,
        0.85
    );
    composer.addPass(bloomPass);

    // Store bloomPass for later updates
    window.bloomPass = bloomPass;
}

// ============== MediaPipe ==============

// 移动端检测
const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    || window.matchMedia('(max-width: 768px)').matches;

// 移动端优化参数
const CAMERA_WIDTH = isMobileDevice ? 320 : 640;
const CAMERA_HEIGHT = isMobileDevice ? 240 : 480;
const HAND_MODEL_COMPLEXITY = isMobileDevice ? 0 : 1; // 0=lite模型快 1=完整模型准
const HAND_MIN_DETECTION = isMobileDevice ? 0.5 : 0.7;
const HAND_MIN_TRACKING = isMobileDevice ? 0.4 : 0.5;

// MediaPipe 文件路径：全部本地托管，加载快且不依赖外部 CDN
const MP_CDN = 'libs/mediapipe';

// 每次启动都有独立编号，关闭后忽略迟到的权限响应、识别结果和定时器。
let cameraSession = 0;
let frameTimer;

function stopCamera() {
    cameraSession++;
    clearTimeout(frameTimer);
    document.removeEventListener('click', startOnTap);
    cameraRunning = false;
    const stream = videoElement.srcObject;
    if (stream) stream.getTracks().forEach(track => track.stop());
    videoElement.srcObject = null;
    const tracker = hands;
    hands = null;
    if (tracker) {
        Promise.resolve().then(() => tracker.close?.()).catch(err => console.warn('Hands close failed:', err));
    }
    handData.detected = false;
    victoryHoldFrames = 0;
    victoryLock = false;
    targetExpansion = 1;
    document.getElementById('hand-status').classList.remove('active');
}

function startOnTap(event) {
    if (!event.target.closest('#camera-close-btn, #camera-open-btn')) startCamera();
}

async function setupMediaPipe() {
    videoElement = document.getElementById('camera-video');
    if (isMobileDevice && /iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        document.getElementById('hand-status').textContent = '点击页面任意位置启用手势';
        document.addEventListener('click', startOnTap, { once: true });
        return;
    }
    await startCamera();
}

async function startCamera() {
    if (cameraRunning) return;
    const session = ++cameraSession;
    const statusEl = document.getElementById('hand-status');
    statusEl.textContent = '正在连接摄像头...';

    if (typeof window.Hands === 'undefined') {
        console.warn('MediaPipe scripts not loaded yet, waiting...');
        statusEl.textContent = '正在加载手势追踪...';

        // 等待脚本加载，移动端给更长时间
        let waited = 0;
        const maxWait = isMobileDevice ? 15000 : 10000;
        while (typeof window.Hands === 'undefined' && waited < maxWait) {
            await new Promise(r => setTimeout(r, 500));
            if (session !== cameraSession) return;
            waited += 500;
        }

        if (typeof window.Hands === 'undefined') {
            console.error('MediaPipe scripts failed to load');
            statusEl.textContent = '手势追踪脚本加载失败，请刷新重试';
            return;
        }
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: CAMERA_WIDTH },
                height: { ideal: CAMERA_HEIGHT },
                facingMode: 'user'
            }
        });
        if (session !== cameraSession) {
            stream.getTracks().forEach(track => track.stop());
            return;
        }
        videoElement.srcObject = stream;
        stream.getVideoTracks()[0]?.addEventListener('ended', () => {
            if (session !== cameraSession) return;
            stopCamera();
            statusEl.textContent = '摄像头已断开，请关闭后重新打开';
        }, { once: true });
        videoElement.muted = true; // 静音，避免移动端自动播放被拦截
        videoElement.playsInline = true;
        await videoElement.play();
        if (session !== cameraSession) return;
        cameraRunning = true;
        statusEl.textContent = '摄像头就绪，正在初始化手势追踪...';
    } catch (err) {
        if (session !== cameraSession) return;
        stopCamera();
        console.warn('Camera access failed:', err);
        let reason = '摄像头不可用，手势追踪已停用';
        if (err.name === 'NotAllowedError') {
            reason = '摄像头权限被拒绝，请在浏览器设置中允许后刷新';
        } else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') {
            reason = '未检测到可用摄像头设备';
        } else if (err.name === 'NotReadableError') {
            reason = '摄像头被其他程序占用，请关闭后刷新';
        } else if (err.name === 'NotSupportedError') {
            reason = '请使用 HTTPS 访问或 Safari/Chrome 浏览器';
        }
        statusEl.textContent = reason;
        return;
    }

    try {
        statusEl.textContent = '正在加载手势识别模型（首次需下载）...';

        hands = new window.Hands({
            locateFile: (file) => `${MP_CDN}/${file}`
        });

        hands.setOptions({
            maxNumHands: 1,
            modelComplexity: HAND_MODEL_COMPLEXITY,
            minDetectionConfidence: HAND_MIN_DETECTION,
            minTrackingConfidence: HAND_MIN_TRACKING,
            selfieMode: false
        });

        hands.onResults(results => {
            if (session === cameraSession) onHandResults(results);
        });

        // 上一帧处理完才安排下一帧，关闭后不再启动识别。
        const processFrame = async () => {
            if (session !== cameraSession) return;
            if (videoElement.readyState >= 2) {
                try {
                    await hands.send({ image: videoElement });
                } catch (err) {
                    if (session !== cameraSession) return;
                    console.warn('Hand frame error:', err);
                    stopCamera();
                    statusEl.textContent = '手势追踪不可用，请关闭后重新打开';
                    return;
                }
            }
            if (session === cameraSession) {
                frameTimer = setTimeout(processFrame, isMobileDevice ? 66 : 33);
            }
        };
        processFrame();

        statusEl.textContent = '等待手势...';
    } catch (err) {
        stopCamera();
        console.error('MediaPipe Hands loading failed:', err);
        statusEl.textContent = '手势追踪不可用';
    }
}

function onHandResults(results) {
    const statusEl = document.getElementById('hand-status');

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        handData.detected = true;
        statusEl.textContent = '已检测到手势';
        statusEl.classList.add('active');

        // 计算手掌开合程度
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];

        const palmCenter = landmarks[9];
        const fingerTips = [indexTip, middleTip, ringTip, pinkyTip];

        let openCount = 0;
        fingerTips.forEach(tip => {
            const dist = Math.sqrt(
                Math.pow(tip.x - palmCenter.x, 2) +
                Math.pow(tip.y - palmCenter.y, 2)
            );
            if (dist > 0.15) openCount++;
        });

        handData.palmOpen = openCount / 4;
        targetExpansion = 0.5 + handData.palmOpen * 1.5;

        // 手部位置
        handData.position.x = (palmCenter.x - 0.5) * 10;
        handData.position.y = (palmCenter.y - 0.5) * 10;

        // ============== ✌ 手势：切换粒子模型 ==============
        // 手指伸直判定：指尖到手腕的距离 > 对应指根到手腕的距离 * 1.15
        const wrist = landmarks[0];
        const distTo = (a) => Math.hypot(a.x - wrist.x, a.y - wrist.y, (a.z - wrist.z) || 0);
        // 食指：根关节6、近端8  中指：根关节12、近端12... 标准索引：
        const fingerExtended = (tipIdx, pipIdx) =>
            distTo(landmarks[tipIdx]) > distTo(landmarks[pipIdx]) * 1.15;

        const indexExt  = fingerExtended(8, 6);    // 食指伸直
        const middleExt = fingerExtended(12, 10);   // 中指伸直
        const ringExt   = fingerExtended(16, 14);   // 无名指伸直
        const pinkyExt  = fingerExtended(20, 18);   // 小指伸直

        const isVictory = indexExt && middleExt && !ringExt && !pinkyExt;

        if (isVictory && !victoryLock) {
            victoryHoldFrames++;
            if (victoryHoldFrames >= VICTORY_HOLD_FRAMES) {
                switchToNextModel();
                victoryLock = true;
            }
        } else if (!isVictory) {
            victoryHoldFrames = 0;
            victoryLock = false;
        }
    } else {
        handData.detected = false;
        statusEl.textContent = '等待手势...';
        statusEl.classList.remove('active');
        targetExpansion = 1;
    }
}

// ============== 动画循环 ==============
function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    // 平滑过渡
    currentExpansion += (targetExpansion - currentExpansion) * 0.05;

    // 旋转：手势优先，其次鼠标/触摸，最后自动旋转
    if (mainParticles) {
        if (handData.detected) {
            mainParticles.rotation.x += (handData.position.y * 0.3 - mainParticles.rotation.x) * 0.12;
            mainParticles.rotation.y += (handData.position.x * 0.3 - mainParticles.rotation.y) * 0.12;
        } else if (pointerControl.active) {
            mainParticles.rotation.x += (pointerControl.targetX - mainParticles.rotation.x) * 0.06;
            mainParticles.rotation.y += (pointerControl.targetY - mainParticles.rotation.y) * 0.06;
        } else if (currentModel === 'text' || currentModel === 'image') {
            // 文字/图片保持大致正对观众，只做轻微摆动，保证可读
            mainParticles.rotation.y = Math.sin(time * 0.35) * 0.22;
            mainParticles.rotation.x = Math.sin(time * 0.27) * 0.08;
        } else {
            mainParticles.rotation.y += 0.002 * rotationSpeed;
            const baseTiltX = mainParticles.userData.baseTiltX || 0;
            mainParticles.rotation.x = baseTiltX + Math.sin(time * 0.2) * 0.08;
        }

        // 缩放
        mainParticles.scale.setScalar(currentExpansion);

        // 应用预设动画
        const config = mainParticles.userData.config;
        if (config && config.animation) {
            config.animation(mainParticles, time, handData);
        }

        // 更新颜色：色相随旋转缓慢流动，偏移固定不闪烁；图片模式保留原色
        if (!mainParticles.userData.keepColors) {
            const hueShift = ((mainParticles.rotation.y % (Math.PI * 2)) / (Math.PI * 2)) * 0.35;
            const colors = mainParticles.geometry.attributes.color.array;
            const offsets = mainParticles.userData.hueOffsets;
            const baseHSL = {};
            particleColor.getHSL(baseHSL);
            const tmp = animate._tmpColor || (animate._tmpColor = new THREE.Color());
            for (let i = 0; i < colors.length / 3; i++) {
                tmp.setHSL((baseHSL.h + hueShift + offsets[i]) % 1, 1, 0.62);
                colors[i * 3] = tmp.r;
                colors[i * 3 + 1] = tmp.g;
                colors[i * 3 + 2] = tmp.b;
            }
            mainParticles.geometry.attributes.color.needsUpdate = true;
        }
    }

    // 背景粒子缓慢漂移
    if (backgroundParticles) {
        backgroundParticles.rotation.y += 0.0002;
        backgroundParticles.rotation.x += 0.0001;
    }

    // Only render if composer is available
    if (composer) {
        composer.render();
    } else {
        renderer.render(scene, camera);
    }
}

// ✌ 手势触发：按顺序切换到下一个粒子模型，并同步右侧按钮高亮
function switchToNextModel() {
    const idx = MODEL_ORDER.indexOf(currentModel);
    currentModel = MODEL_ORDER[(idx + 1) % MODEL_ORDER.length];
    createMainParticles(currentModel);

    // 同步右侧面板按钮高亮
    document.querySelectorAll('.preset-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.model === currentModel);
    });

    // 在摄像头窗口短暂提示当前模型
    const statusEl = document.getElementById('hand-status');
    const session = cameraSession;
    statusEl.textContent = '✌ 已切换：' + PARTICLE_CONFIG[currentModel].name;
    setTimeout(() => {
        if (session === cameraSession && handData.detected) statusEl.textContent = '已检测到手势';
    }, 1500);
    console.log('✌ 切换模型:', PARTICLE_CONFIG[currentModel].name);
}


// ============== 自定义文字 / 图片粒子 ==============
function samplePoints(points, targetCount) {
    // points: [{x,y,r,g,b}] 世界坐标；洗牌后按目标数量抽样/补齐
    for (let i = points.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [points[i], points[j]] = [points[j], points[i]];
    }
    const positions = new Float32Array(targetCount * 3);
    const hasColor = points.length && points[0].r !== undefined;
    const colors = hasColor ? new Float32Array(targetCount * 3) : null;
    for (let i = 0; i < targetCount; i++) {
        const pt = points[i % points.length];
        const jitter = i < points.length ? 0.012 : 0.05;
        positions[i * 3] = pt.x + (Math.random() - 0.5) * jitter;
        positions[i * 3 + 1] = pt.y + (Math.random() - 0.5) * jitter;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
        if (colors) {
            colors[i * 3] = pt.r; colors[i * 3 + 1] = pt.g; colors[i * 3 + 2] = pt.b;
        }
    }
    return { positions, colors };
}

function buildTextParticles(text) {
    const label = (text || '').trim() || '你好世界';
    const canvas = document.createElement('canvas');
    canvas.width = 1400; canvas.height = 420;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let fontSize = 300;
    const fontOf = (size) => `700 ${size}px "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`;
    ctx.font = fontOf(fontSize);
    while (ctx.measureText(label).width > canvas.width - 60 && fontSize > 40) {
        fontSize -= 10; ctx.font = fontOf(fontSize);
    }
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const points = [];
    const step = 4;
    const scale = 11 / canvas.width;
    for (let y = 0; y < canvas.height; y += step) {
        for (let x = 0; x < canvas.width; x += step) {
            if (data[(y * canvas.width + x) * 4 + 3] > 128) {
                points.push({ x: (x - canvas.width / 2) * scale, y: (canvas.height / 2 - y) * scale });
            }
        }
    }
    if (!points.length) return false;
    textParticleData = samplePoints(points, Math.max(particleDensity, 6000));
    customText = label;
    return true;
}

function buildImageParticles(img) {
    const maxSide = 260;
    const ratio = Math.min(maxSide / img.naturalWidth, maxSide / img.naturalHeight, 1);
    const w = Math.max(1, Math.round(img.naturalWidth * ratio));
    const h = Math.max(1, Math.round(img.naturalHeight * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const points = [];
    const scale = 8.5 / Math.max(w, h);
    for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
            const idx = (y * w + x) * 4;
            const r = data[idx] / 255, g = data[idx + 1] / 255, b = data[idx + 2] / 255, a = data[idx + 3] / 255;
            const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            if (a > 0.4 && brightness > 0.06) {
                const boost = 1.25;
                points.push({
                    x: (x - w / 2) * scale, y: (h / 2 - y) * scale,
                    r: Math.min(1, r * boost + 0.08), g: Math.min(1, g * boost + 0.08), b: Math.min(1, b * boost + 0.08)
                });
            }
        }
    }
    if (!points.length) return false;
    imageParticleData = samplePoints(points, Math.max(particleDensity, 8000));
    customImageElement = img;
    return true;
}

function setModel(modelName) {
    if (modelName === 'text' && !buildTextParticles(document.getElementById('custom-text').value)) {
        showStatus('请输入可见文字');
        return;
    }
    if (modelName === 'image') {
        if (!customImageElement) return;
        if (imageParticleData.positions.length !== Math.max(particleDensity, 8000) * 3) {
            buildImageParticles(customImageElement);
        }
    }
    currentModel = modelName;
    createMainParticles(modelName);
    syncPresetButtons();
}

function syncPresetButtons() {
    document.querySelectorAll('.preset-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.model === currentModel);
    });
}

function showStatus(msg) {
    const el = document.getElementById('share-status');
    if (!el) return;
    clearTimeout(showStatus.timer);
    el.textContent = msg;
    showStatus.timer = setTimeout(() => { el.textContent = ''; }, 4000);
}

// URL 参数：?model=heart / ?model=text&text=生日快乐&color=ff00aa&density=8000
function applyUrlParams() {
    const params = new URLSearchParams(location.search);
    const model = params.get('model');
    if (MODEL_ORDER.includes(model) || model === 'text') currentModel = model;
    if (params.get('text')) customText = params.get('text').slice(0, 24);
    const color = params.get('color');
    if (color && /^[0-9a-fA-F]{6}$/.test(color)) particleColor.set('#' + color);
    const density = Number(params.get('density'));
    if (density >= 1000 && density <= 20000) particleDensity = Math.round(density / 500) * 500;
    document.addEventListener('DOMContentLoaded', () => {
        const textInput = document.getElementById('custom-text');
        if (textInput) textInput.value = customText;
        const colorInput = document.getElementById('particle-color');
        if (colorInput) colorInput.value = '#' + particleColor.getHexString();
        const densityInput = document.getElementById('particle-density');
        if (densityInput) {
            densityInput.value = particleDensity;
            document.getElementById('density-value').textContent = particleDensity;
        }
    });
}

function buildShareUrl() {
    const params = new URLSearchParams();
    params.set('model', currentModel === 'image' ? 'nebula' : currentModel);
    if (currentModel === 'text') params.set('text', customText);
    params.set('color', particleColor.getHexString());
    params.set('density', String(particleDensity));
    return `${location.origin}${location.pathname}?${params.toString()}`;
}

// Grok Imagine 生图 -> 粒子（用户自备 xAI API Key，仅保存在本机浏览器）
async function generateWithGrok() {
    const prompt = document.getElementById('grok-prompt').value.trim();
    const keyInput = document.getElementById('grok-key');
    const apiKey = keyInput.value.trim();
    if (!prompt) { showStatus('先输入画面描述'); return; }
    if (!apiKey) { showStatus('需要填你的 xAI API Key'); keyInput.focus(); return; }
    try { sessionStorage.setItem('grokApiKey', apiKey); } catch { /* 允许禁用存储 */ }
    showStatus('Grok 正在生成图片…');
    try {
        const resp = await fetch('https://api.x.ai/v1/images/generations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
                model: 'grok-imagine-image',
                prompt: `${prompt}, glowing subject on pure black background, high contrast, centered`,
                n: 1,
                response_format: 'b64_json'
            })
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const json = await resp.json();
        const item = json.data && json.data[0];
        if (!item) throw new Error('无返回图片');
        const src = item.b64_json ? `data:image/jpeg;base64,${item.b64_json}` : item.url;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            if (buildImageParticles(img)) { setModel('image'); showStatus('Grok 图片已变成粒子'); }
            else showStatus('图片太暗，换个描述试试');
        };
        img.onerror = () => showStatus('图片加载失败，请重试');
        img.src = src;
    } catch (err) {
        console.warn('Grok generation failed:', err);
        showStatus('Grok 生成失败：检查 Key 或网络');
    }
}

// ============== 事件监听 ==============
function setupEventListeners() {
    // 窗口调整大小
    window.addEventListener('resize', onWindowResize);

    // 模型选择按钮
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.dataset.model === 'image' && !customImageElement) {
                document.getElementById('image-upload').click();
                return;
            }
            setModel(btn.dataset.model);
        });
    });

    // 自定义文字
    document.getElementById('apply-text-btn').addEventListener('click', () => setModel('text'));
    document.getElementById('custom-text').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') setModel('text');
    });

    // 上传图片变粒子
    document.getElementById('image-upload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        e.target.value = '';
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            try {
                if (buildImageParticles(img)) { setModel('image'); showStatus('图片已变成粒子'); }
                else showStatus('图片太暗或全透明，换一张试试');
            } catch {
                showStatus('图片读取失败，请换一张试试');
            } finally {
                URL.revokeObjectURL(url);
            }
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            showStatus('图片加载失败，请换一张试试');
        };
        img.src = url;
    });

    // Grok 生成
    document.getElementById('grok-btn').addEventListener('click', generateWithGrok);
    try {
        const savedKey = sessionStorage.getItem('grokApiKey');
        if (savedKey) document.getElementById('grok-key').value = savedKey;
    } catch { /* 存储不可用时仍可手动输入 */ }

    // 保存截图
    document.getElementById('screenshot-btn').addEventListener('click', () => {
        if (composer) composer.render();
        const a = document.createElement('a');
        a.download = `particle-${currentModel}-${Date.now()}.png`;
        a.href = renderer.domElement.toDataURL('image/png');
        a.click();
        showStatus('截图已保存');
    });

    // 本地图片不能通过 URL 还原，提示用户导出截图。
    document.getElementById('share-btn').addEventListener('click', async () => {
        if (currentModel === 'image') {
            showStatus('图片模式请使用“保存截图”分享');
            return;
        }
        const url = buildShareUrl();
        try {
            await navigator.clipboard.writeText(url);
            showStatus('分享链接已复制');
        } catch {
            prompt('复制这个链接分享：', url);
        }
    });

    // 无摄像头控制：鼠标移动旋转、滚轮扩散、触摸拖动
    window.addEventListener('pointermove', (e) => {
        if (handData.detected || e.target.closest('.control-panel, .guide-panel, .camera-window, button, input')) return;
        pointerControl.active = true;
        pointerControl.targetY = (e.clientX / window.innerWidth - 0.5) * 2.4;
        pointerControl.targetX = (e.clientY / window.innerHeight - 0.5) * 1.6;
    });
    window.addEventListener('wheel', (e) => {
        if (e.target.closest('.control-panel, .guide-panel')) return;
        targetExpansion = Math.min(2.5, Math.max(0.4, targetExpansion - Math.sign(e.deltaY) * 0.15));
    }, { passive: true });

    // 键盘：1-8 切换模型
    const KEY_MODELS = ['nebula', 'fireworks', 'heart', 'flower', 'christmastree', 'galaxy', 'text', 'image'];
    window.addEventListener('keydown', (e) => {
        if (e.target.closest('input, textarea')) return;
        const idx = parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < KEY_MODELS.length) {
            const model = KEY_MODELS[idx];
            if (model === 'image' && !customImageElement) document.getElementById('image-upload').click();
            else setModel(model);
        }
    });

    // 颜色选择器
    document.getElementById('particle-color').addEventListener('input', (e) => {
        particleColor.set(e.target.value);
    });

    // 粒子密度
    document.getElementById('particle-density').addEventListener('input', (e) => {
        particleDensity = parseInt(e.target.value);
        document.getElementById('density-value').textContent = particleDensity;
        if (currentModel === 'text') buildTextParticles(customText);
        if (currentModel === 'image' && customImageElement) buildImageParticles(customImageElement);
        createMainParticles(currentModel);
    });

    // 辉光强度
    document.getElementById('glow-intensity').addEventListener('input', (e) => {
        glowIntensity = parseFloat(e.target.value);
        document.getElementById('glow-value').textContent = glowIntensity.toFixed(1);
        if (window.bloomPass) {
            window.bloomPass.strength = glowIntensity;
        }
    });

    // 旋转速度
    document.getElementById('rotation-speed').addEventListener('input', (e) => {
        rotationSpeed = parseFloat(e.target.value);
        document.getElementById('speed-value').textContent = rotationSpeed.toFixed(1);
    });

    // 全屏按钮
    document.getElementById('fullscreen-btn').addEventListener('click', toggleFullscreen);

    // 摄像头窗口大小调整
    let cameraSizeIndex = 0;
    const cameraSizes = ['', 'small', 'mini'];
    document.getElementById('camera-resize-btn').addEventListener('click', () => {
        const cameraWindow = document.getElementById('camera-window');
        cameraSizeIndex = (cameraSizeIndex + 1) % cameraSizes.length;
        cameraWindow.className = 'camera-window ' + cameraSizes[cameraSizeIndex];
    });

    const cameraWindow = document.getElementById('camera-window');
    const openCamera = document.getElementById('camera-open-btn');
    document.getElementById('camera-close-btn').addEventListener('click', () => {
        stopCamera();
        cameraWindow.classList.add('hidden');
        openCamera.hidden = false;
    });

    openCamera.addEventListener('click', () => {
        openCamera.hidden = true;
        cameraWindow.classList.remove('hidden');
        startCamera();
    });

    // 手势指南侧边栏：收起与展开
    const guidePanel = document.getElementById('guide-panel');
    const guideToggleBtn = document.getElementById('guide-toggle-btn');

    document.getElementById('guide-close-btn').addEventListener('click', () => {
        guidePanel.classList.add('hidden');
        guideToggleBtn.classList.add('visible');
    });

    guideToggleBtn.addEventListener('click', () => {
        if (window.matchMedia('(max-width: 768px)').matches) controlPanel.classList.remove('expanded');
        guidePanel.classList.remove('hidden');
        guideToggleBtn.classList.remove('visible');
    });

    // 手机端控制面板：点击标题栏展开/收起（点按钮和滑块本身不触发）
    const controlPanel = document.querySelector('.control-panel');
    controlPanel.addEventListener('click', (e) => {
        if (window.matchMedia('(max-width: 768px)').matches) {
            // 点击的是控件（按钮/滑块/颜色选择）时不折叠，避免误触
            if (e.target.closest('.preset-btn, input, button, label')) return;
            if (controlPanel.classList.toggle('expanded')) {
                guidePanel.classList.add('hidden');
                guideToggleBtn.classList.add('visible');
            }
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.warn('全屏模式不可用:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen && !loadingScreen.classList.contains('hidden')) {
        loadingScreen.classList.add('hidden');
    }
}

// 启动
init();
