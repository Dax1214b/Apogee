// Starfield Animation (Background)
const canvas = document.getElementById('starfield');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let stars = [];
    const numStars = 200;

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    class Star {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.z = Math.random() * width; // Depth
            this.size = Math.random() * 2;
            this.speed = Math.random() * 0.5 + 0.1;
        }

        update() {
            this.z -= this.speed;
            if (this.z <= 0) {
                this.reset();
                this.z = width;
            }
        }

        draw() {
            const x = (this.x - width / 2) * (width / this.z) + width / 2;
            const y = (this.y - height / 2) * (width / this.z) + height / 2;
            const s = this.size * (width / this.z);
            const opacity = 1 - (this.z / width);

            ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.beginPath();
            ctx.arc(x, y, s, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function init() {
        resize();
        for (let i = 0; i < numStars; i++) {
            stars.push(new Star());
        }
        animate();
    }

    function animate() {
        ctx.fillStyle = '#050507';
        ctx.fillRect(0, 0, width, height);
        stars.forEach(star => {
            star.update();
            star.draw();
        });
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    init();
}

// Interactive Simulator Logic (2D)
const simCanvas = document.getElementById('sim-canvas');
if (simCanvas) {
    const simCtx = simCanvas.getContext('2d');
    let simObjects = [];
    const objCountEl = document.getElementById('obj-count');
    const boxCountEl = document.getElementById('box-count');
    const clearBtn = document.getElementById('clear-sim');
    const typeSelect = document.getElementById('obj-type');

    function resizeSim() {
        const container = simCanvas.parentElement;
        simCanvas.width = container.clientWidth;
        simCanvas.height = 400;
    }

    class SimObject {
        constructor(x, y, type) {
            this.x = x;
            this.y = y;
            this.type = type;
            this.size = type === 'planet' ? Math.random() * 20 + 10 :
                type === 'star' ? Math.random() * 5 + 2 :
                    Math.random() * 3 + 1;
            this.color = type === 'planet' ? `hsl(${Math.random() * 360}, 70%, 50%)` :
                type === 'star' ? '#fff' : '#888';

            this.bbox = {
                x: this.x - this.size - 5,
                y: this.y - this.size - 5,
                w: (this.size * 2) + 10,
                h: (this.size * 2) + 10
            };
        }

        draw() {
            simCtx.fillStyle = this.color;
            simCtx.beginPath();
            simCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            simCtx.fill();

            if (this.type === 'star') {
                simCtx.shadowBlur = 10;
                simCtx.shadowColor = '#fff';
                simCtx.fill();
                simCtx.shadowBlur = 0;
            }

            simCtx.strokeStyle = '#00f2fe';
            simCtx.lineWidth = 1;
            simCtx.strokeRect(this.bbox.x, this.bbox.y, this.bbox.w, this.bbox.h);

            simCtx.fillStyle = '#00f2fe';
            simCtx.font = '10px monospace';
            simCtx.fillText(`${this.type} ${(Math.random()).toFixed(2)}`, this.bbox.x, this.bbox.y - 5);
        }
    }

    function drawSim() {
        simCtx.fillStyle = '#000';
        simCtx.fillRect(0, 0, simCanvas.width, simCanvas.height);
        simObjects.forEach(obj => obj.draw());
    }

    simCanvas.addEventListener('click', (e) => {
        const rect = simCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const type = typeSelect.value;

        simObjects.push(new SimObject(x, y, type));
        updateStats();
        drawSim();
    });

    clearBtn.addEventListener('click', () => {
        simObjects = [];
        updateStats();
        drawSim();
    });

    function updateStats() {
        objCountEl.textContent = simObjects.length;
        boxCountEl.textContent = simObjects.length;
    }

    window.addEventListener('resize', () => {
        resizeSim();
        drawSim();
    });

    resizeSim();
    drawSim();
}

// Three.js 3D Planet Viewer
const threeContainer = document.getElementById('three-container');
if (threeContainer && typeof THREE !== 'undefined') {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, threeContainer.clientWidth / threeContainer.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(threeContainer.clientWidth, threeContainer.clientHeight);
    threeContainer.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    // Planet
    let planet;
    function createPlanet() {
        if (planet) scene.remove(planet);

        const geometry = new THREE.SphereGeometry(2, 64, 64);

        // Procedural-ish texture using canvas
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Base color
        const hue = Math.random() * 360;
        ctx.fillStyle = `hsl(${hue}, 50%, 30%)`;
        ctx.fillRect(0, 0, 512, 512);

        // Noise
        for (let i = 0; i < 500; i++) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
            ctx.beginPath();
            ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 50, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.7,
            metalness: 0.1
        });

        planet = new THREE.Mesh(geometry, material);
        scene.add(planet);
    }

    createPlanet();
    camera.position.z = 5;

    function animateThree() {
        requestAnimationFrame(animateThree);
        if (planet) {
            planet.rotation.y += 0.002;
        }
        renderer.render(scene, camera);
    }
    animateThree();

    // Randomize Button
    const randBtn = document.getElementById('randomize-planet');
    if (randBtn) {
        randBtn.addEventListener('click', createPlanet);
    }

    // Resize
    window.addEventListener('resize', () => {
        camera.aspect = threeContainer.clientWidth / threeContainer.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(threeContainer.clientWidth, threeContainer.clientHeight);
    });
}

// Comparison Slider
const slider = document.querySelector('.comparison-slider');
if (slider) {
    const handle = slider.querySelector('.handle');
    const modified = slider.querySelector('.img-wrapper.modified');
    let isDragging = false;

    slider.addEventListener('mousedown', () => isDragging = true);
    window.addEventListener('mouseup', () => isDragging = false);

    slider.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const rect = slider.getBoundingClientRect();
        let x = e.clientX - rect.left;

        // Clamp
        if (x < 0) x = 0;
        if (x > rect.width) x = rect.width;

        const percentage = (x / rect.width) * 100;

        handle.style.left = `${percentage}%`;
        modified.style.width = `${percentage}%`;
    });

    // Touch support
    slider.addEventListener('touchstart', () => isDragging = true);
    window.addEventListener('touchend', () => isDragging = false);
    slider.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const rect = slider.getBoundingClientRect();
        let x = e.touches[0].clientX - rect.left;
        if (x < 0) x = 0;
        if (x > rect.width) x = rect.width;
        const percentage = (x / rect.width) * 100;
        handle.style.left = `${percentage}%`;
        modified.style.width = `${percentage}%`;
    });
}

// Inference Demo
const inferenceCanvas = document.getElementById('inference-canvas');
if (inferenceCanvas) {
    const ctx = inferenceCanvas.getContext('2d');
    const spinner = document.getElementById('loading-spinner');
    const placeholder = document.querySelector('.placeholder-text');
    const testImages = document.querySelectorAll('.test-img');

    testImages.forEach(img => {
        img.addEventListener('click', () => {
            // Reset
            testImages.forEach(i => i.classList.remove('active'));
            img.classList.add('active');
            placeholder.classList.add('hidden');
            spinner.classList.remove('hidden');
            ctx.clearRect(0, 0, inferenceCanvas.width, inferenceCanvas.height);

            // Simulate Network Delay
            setTimeout(() => {
                spinner.classList.add('hidden');
                runInference(img);
            }, 1500);
        });
    });

    function runInference(imgElement) {
        // Set canvas size to match image aspect ratio
        inferenceCanvas.width = 600;
        inferenceCanvas.height = 400;

        // Draw Image
        ctx.drawImage(imgElement, 0, 0, 600, 400);

        // Mock Detections based on image ID
        const id = imgElement.getAttribute('data-id');
        const detections = getMockDetections(id);

        // Draw Boxes
        detections.forEach(det => {
            ctx.strokeStyle = '#00f2fe';
            ctx.lineWidth = 2;
            ctx.strokeRect(det.x, det.y, det.w, det.h);

            ctx.fillStyle = '#00f2fe';
            ctx.font = '12px sans-serif';
            ctx.fillText(`${det.label} ${det.conf}`, det.x, det.y - 5);
        });
    }

    function getMockDetections(id) {
        // Random-ish boxes for demo
        if (id === '1') return [
            { x: 100, y: 50, w: 50, h: 50, label: 'Star', conf: '0.99' },
            { x: 300, y: 200, w: 100, h: 100, label: 'Galaxy', conf: '0.95' }
        ];
        if (id === '2') return [
            { x: 50, y: 300, w: 30, h: 30, label: 'Debris', conf: '0.88' },
            { x: 400, y: 100, w: 80, h: 80, label: 'Planet', conf: '0.92' }
        ];
        return [
            { x: 200, y: 150, w: 200, h: 150, label: 'Nebula', conf: '0.97' }
        ];
    }
}

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Scroll Glow Effect
const glowOverlay = document.createElement('div');
glowOverlay.classList.add('scroll-glow-overlay');
document.body.appendChild(glowOverlay);

let scrollTimeout;
window.addEventListener('scroll', () => {
    glowOverlay.classList.add('active');

    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        glowOverlay.classList.remove('active');
    }, 300); // Fade out after 300ms of no scrolling
});
