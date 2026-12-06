/* ============================================================
   three-bg.js  — Fixed & improved
   Three.js animated particle background
   Fixes: resize bug, animation frame leak, color banding
   ============================================================ */

(function initThreeBackground() {
    const canvas = document.getElementById('three-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 16;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // ── Particle System ──
    const COUNT = 1400;
    const pos   = new Float32Array(COUNT * 3);
    const col   = new Float32Array(COUNT * 3);
    const vel   = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
        pos[i*3]   = (Math.random() - 0.5) * 70;
        pos[i*3+1] = (Math.random() - 0.5) * 70;
        pos[i*3+2] = (Math.random() - 0.5) * 70;

        vel[i*3]   = (Math.random() - 0.5) * 0.014;
        vel[i*3+1] = (Math.random() - 0.5) * 0.014;
        vel[i*3+2] = (Math.random() - 0.5) * 0.014;

        setParticleColor(i, false, col);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
        size: 0.10,
        vertexColors: true,
        transparent: true,
        opacity: 0.80,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // ── Mouse Interaction ──
    let mx = 0, my = 0, tX = 0, tY = 0;
    document.addEventListener('mousemove', e => {
        mx = (e.clientX / window.innerWidth  - 0.5) * 0.0008;
        my = (e.clientY / window.innerHeight - 0.5) * 0.0008;
    });

    // ── Animation Loop — single RAF, no duplicates ──
    let animId = null;
    function tick() {
        animId = requestAnimationFrame(tick);

        tX += (mx - tX) * 0.05;
        tY += (my - tY) * 0.05;
        points.rotation.y += 0.00028 + tX;
        points.rotation.x += 0.00020 + tY;

        const pa = geo.getAttribute('position').array;
        for (let i = 0; i < COUNT; i++) {
            pa[i*3]   += vel[i*3];
            pa[i*3+1] += vel[i*3+1];
            pa[i*3+2] += vel[i*3+2];
            // Bounce off bounds
            if (Math.abs(pa[i*3])   > 35) vel[i*3]   *= -1;
            if (Math.abs(pa[i*3+1]) > 35) vel[i*3+1] *= -1;
            if (Math.abs(pa[i*3+2]) > 35) vel[i*3+2] *= -1;
        }
        geo.getAttribute('position').needsUpdate = true;

        renderer.render(scene, camera);
    }
    tick();

    // ── Resize Handler — debounced, fixes canvas size bug ──
    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        }, 100);
    });

    // ── Theme Change: Update Colors & Opacity ──
    const themeObs = new MutationObserver(() => {
        const isLight = document.body.classList.contains('light-mode');
        mat.opacity    = isLight ? 0.75 : 0.80;
        mat.size       = isLight ? 0.12 : 0.10;
        mat.needsUpdate = true;
        for (let i = 0; i < COUNT; i++) {
            setParticleColor(i, isLight, col);
        }
        geo.getAttribute('color').needsUpdate = true;
    });
    themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();

/**
 * Assign particle color for dark or light mode.
 * Light mode uses warm terracotta/amber tones to match the new palette.
 */
function setParticleColor(i, isLight, colorArray) {
    const r = Math.random();
    let color;

    if (isLight) {
        // Warm amber / orange / violet — matches the new warm light-mode palette
        let hue, sat, lit;
        if (r < 0.35) {
            hue = 20  + r * 40;  sat = 72; lit = 50;   // amber-orange
        } else if (r < 0.65) {
            hue = 270 + r * 40;  sat = 65; lit = 52;   // violet-purple
        } else if (r < 0.85) {
            hue = 340 + r * 30;  sat = 68; lit = 54;   // rose-pink
        } else {
            hue = 150 + r * 30;  sat = 60; lit = 44;   // teal-green accent
        }
        color = new THREE.Color(`hsl(${hue}, ${sat}%, ${lit}%)`);
    } else {
        // Dark mode: vivid cyan-blue-violet spectrum
        const hue = 180 + r * 100;
        color = new THREE.Color(`hsl(${hue}, 85%, 64%)`);
    }

    colorArray[i*3]   = color.r;
    colorArray[i*3+1] = color.g;
    colorArray[i*3+2] = color.b;
}
