const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const controls = document.getElementById('controls');

let width, height;
let particles = [];
let hue = 220;
let mouseX = 0;
let mouseY = 0;
let mode = 0; // 0: Flow, 1: Orbits, 2: Pulse

// Particle configuration
const PARTICLE_COUNT = 80;

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.angle = Math.random() * Math.PI * 2;
        this.velocity = Math.random() * 0.02 + 0.01;
        this.life = Math.random() * 0.5 + 0.5;
    }

    update() {
        if (mode === 0) {
            // Flow mode
            const noise = Math.sin(this.x * 0.01) * Math.cos(this.y * 0.01);
            this.x += this.speedX + Math.cos(this.angle + noise);
            this.y += this.speedY + Math.sin(this.angle + noise);
        } else if (mode === 1) {
            // Orbit mode
            const dx = this.x - mouseX;
            const dy = this.y - mouseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const force = Math.max(0, (200 - dist) / 200);

            this.angle += this.velocity + (force * 0.05);
            this.x = mouseX + Math.cos(this.angle) * (dist + this.speedX);
            this.y = mouseY + Math.sin(this.angle) * (dist + this.speedY);
        } else {
            // Pulse mode
            const time = Date.now() * 0.001;
            this.x += Math.cos(time + this.angle) * 0.5;
            this.y += Math.sin(time + this.angle) * 0.5;
        }

        // Wrap around screen
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    draw() {
        const distToMouse = Math.sqrt((this.x - mouseX) ** 2 + (this.y - mouseY) ** 2);
        const opacity = Math.max(0.1, 1 - distToMouse / 400);

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue}, 70%, 70%, ${opacity * this.life})`;
        ctx.fill();

        // Connect nearby particles
        for (let other of particles) {
            const d = Math.sqrt((this.x - other.x) ** 2 + (this.y - other.y) ** 2);
            if (d < 100) {
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(other.x, other.y);
                ctx.strokeStyle = `hsla(${hue}, 70%, 70%, ${(1 - d / 100) * 0.1})`;
                ctx.stroke();
            }
        }
    }
}

function init() {
    resize();
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }

    // Auto-hide UI after a few seconds
    setTimeout(() => {
        overlay.classList.add('fade-out');
        controls.classList.add('fade-out');
    }, 4000);
}

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    mouseX = width / 2;
    mouseY = height / 2;
}

function animate() {
    // Motion blur effect
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.fillRect(0, 0, width, height);

    hue = (hue + 0.1) % 360;

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

window.addEventListener('resize', resize);

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Show UI on movement
    overlay.classList.remove('fade-out');
    controls.classList.remove('fade-out');
});

window.addEventListener('click', () => {
    mode = (mode + 1) % 3;
    // Pulse effect on click
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(0, 0, width, height);
});

// Touch support
window.addEventListener('touchmove', (e) => {
    mouseX = e.touches[0].clientX;
    mouseY = e.touches[0].clientY;
});

window.onload = () => {
    init();
    animate();
};