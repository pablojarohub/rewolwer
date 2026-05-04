// Effects system for particles and visual feedback
const Effects = (function() {
    'use strict';

    const particles = [];

    // Particle constructor
    function Particle(x, y, vx, vy, life, color, size) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = life;
        this.maxLife = life;
        this.color = color;
        this.size = size;
        this.gravity = 0.2;
    }

    // Update particle
    function updateParticle(particle, deltaTime) {
        particle.x += particle.vx * deltaTime;
        particle.y += particle.vy * deltaTime;
        particle.vy += particle.gravity;
        particle.life -= deltaTime;
    }

    // Draw particle
    function drawParticle(ctx, particle) {
        const alpha = particle.life / particle.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    // Create smoke particles
    function createSmoke(x, y, count = 8) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = Utils.randomFloat(2, 4);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 1;
            const particle = new Particle(
                x,
                y,
                vx,
                vy,
                Utils.randomFloat(0.5, 1.2),
                'rgba(100, 100, 100, 0.6)',
                Utils.random(3, 8)
            );
            particles.push(particle);
        }
    }

    // Create impact particles
    function createImpact(x, y, count = 6, color = '#ff6b6b') {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i + Utils.randomFloat(-0.3, 0.3);
            const speed = Utils.randomFloat(3, 6);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const particle = new Particle(
                x,
                y,
                vx,
                vy,
                Utils.randomFloat(0.3, 0.8),
                color,
                Utils.random(2, 5)
            );
            particles.push(particle);
        }
    }

    // Create muzzle flash effect (brief visual)
    function createMuzzleFlash(x, y) {
        createSmoke(x, y, 5);
        // Add one bright particle for flash
        const particle = new Particle(
            x,
            y,
            0,
            0,
            0.2,
            '#ffaa00',
            Utils.random(5, 12)
        );
        particles.push(particle);
    }

    // Update all particles
    function update(deltaTime) {
        for (let i = particles.length - 1; i >= 0; i--) {
            updateParticle(particles[i], deltaTime);
            if (particles[i].life <= 0) {
                particles.splice(i, 1);
            }
        }
    }

    // Draw all particles
    function render(ctx) {
        for (let particle of particles) {
            drawParticle(ctx, particle);
        }
    }

    // Clear all particles
    function clear() {
        particles.length = 0;
    }

    return {
        createSmoke,
        createImpact,
        createMuzzleFlash,
        update,
        render,
        clear
    };
})();
