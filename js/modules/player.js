// Character definitions
const Characters = {
    KING_MIESZKO: {
        id: 'king_mieszko',
        name: 'King Mieszko',
        maxHealth: 120,
        speed: 4,
        color: '#FF6B35',
        description: 'Royal warrior with pride'
    },
    KALINA_JEDRUSIK: {
        id: 'kalina_jedrusik',
        name: 'Kalina Jędrusik',
        maxHealth: 100,
        speed: 5,
        color: '#EE964B',
        description: 'Elegant 60s style star'
    },
    WLADYSLAW_GOMULKA: {
        id: 'wladyslaw_gomulka',
        name: 'Władysław Gomułka',
        maxHealth: 110,
        speed: 4,
        color: '#4A90E2',
        description: 'Serious political figure'
    },
    JANOSIK: {
        id: 'janosik',
        name: 'Janosik',
        maxHealth: 100,
        speed: 6,
        color: '#50C878',
        description: 'Mountain outlaw rogue'
    }
};

// Player module
const Player = (function() {
    'use strict';

    let character = null;
    let x = 100;
    let y = 0;
    let width = 60;
    let height = 100;
    let health = 100;
    let maxHealth = 100;
    let vx = 0;
    let vy = 0;
    let jumping = false;
    let canShoot = true;
    let shootCooldown = 0;
    let isMovingLeft = false;
    let isMovingRight = false;
    let lastShotTime = 0;

    // Input state
    const keys = {};

    function init(selectedCharacter, startX, startY) {
        character = selectedCharacter;
        x = startX;
        y = startY;
        health = character.maxHealth;
        maxHealth = character.maxHealth;
        vx = 0;
        vy = 0;
        jumping = false;
        canShoot = true;
        shootCooldown = 0;
        lastShotTime = 0;
        isMovingLeft = false;
        isMovingRight = false;
        setupKeyListeners();
    }

    function setupKeyListeners() {
        if (!window.playerKeyListenerSetup) {
            document.addEventListener('keydown', (e) => {
                keys[e.key] = true;
                if (e.key === ' ') e.preventDefault();
            });

            document.addEventListener('keyup', (e) => {
                keys[e.key] = false;
            });

            window.playerKeyListenerSetup = true;
        }
    }

    function handleInput() {
        isMovingLeft = false;
        isMovingRight = false;

        if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
            vx = -character.speed;
            isMovingLeft = true;
        }
        if (keys['ArrowRight'] || keys['d'] || keys['D']) {
            vx = character.speed;
            isMovingRight = true;
        }
        if (!keys['ArrowLeft'] && !keys['ArrowRight'] && keys['a'] !== true && keys['A'] !== true && keys['d'] !== true && keys['D'] !== true) {
            vx = 0;
        }

        if ((keys[' '] || keys['ArrowUp'] || keys['w'] || keys['W']) && !jumping) {
            vy = -12;
            jumping = true;
        }
    }

    function update(deltaTime, groundLevel) {
        handleInput();

        // Gravity
        vy += 0.5;

        // Apply velocity
        x += vx;
        y += vy;

        // Ground collision
        if (y + height >= groundLevel) {
            y = groundLevel - height;
            vy = 0;
            jumping = false;
        }

        // Boundary collision
        x = Utils.clamp(x, 0, 1200 - width);

        // Update cooldown
        if (shootCooldown > 0) {
            shootCooldown -= deltaTime;
        }
    }

    function shoot() {
        const currentTime = Date.now();
        if (canShoot && shootCooldown <= 0) {
            shootCooldown = 0.5; // 500ms cooldown
            
            // Trigger sound if available
            playShootSound();
            
            return {
                x: x + width + 10,
                y: y + height * 0.4,
                vx: 8,
                vy: Utils.randomFloat(-1, 1)
            };
        }
        return null;
    }

    function playShootSound() {
        // Try to play shot sound if available
        const audio = document.getElementById('shoot-sound');
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(() => {});
        }
    }

    function takeDamage(amount) {
        health = Math.max(0, health - amount);
    }

    function heal(amount) {
        health = Math.min(maxHealth, health + amount);
    }

    function render(ctx) {
        if (!character) return;

        // Draw character
        drawCharacter(ctx, x, y, character, false);

        // Draw facing direction indicator
        const dirFacing = vx < 0 ? -1 : 1;
    }

    function drawCharacter(ctx, cx, cy, char, isEnemy = false) {
        const scale = 1;
        const centerX = cx + (isEnemy ? -30 : 30);
        const centerY = cy + 50;

        if (char.id === Characters.KING_MIESZKO.id) {
            drawKingMieszko(ctx, centerX, centerY, scale, !isEnemy);
        } else if (char.id === Characters.KALINA_JEDRUSIK.id) {
            drawKalinaJedrusik(ctx, centerX, centerY, scale, !isEnemy);
        } else if (char.id === Characters.WLADYSLAW_GOMULKA.id) {
            drawGomulka(ctx, centerX, centerY, scale, !isEnemy);
        } else if (char.id === Characters.JANOSIK.id) {
            drawJanosik(ctx, centerX, centerY, scale, !isEnemy);
        }
    }

    function drawKingMieszko(ctx, x, y, scale, facingRight) {
        ctx.save();
        ctx.translate(x, y);
        if (!facingRight) ctx.scale(-1, 1);

        // Body (royal cape)
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(15, 0);
        ctx.lineTo(20, 25);
        ctx.lineTo(-20, 25);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.fillStyle = '#F4A460';
        ctx.beginPath();
        ctx.arc(0, -20, 12, 0, Math.PI * 2);
        ctx.fill();

        // Crown
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(-12, -30);
        ctx.lineTo(-8, -38);
        ctx.lineTo(-2, -35);
        ctx.lineTo(2, -40);
        ctx.lineTo(8, -35);
        ctx.lineTo(12, -38);
        ctx.lineTo(12, -30);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Face - proud expression
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-5, -22, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(5, -22, 2, 0, Math.PI * 2);
        ctx.fill();

        // Goofy smile
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -16, 4, 0, Math.PI);
        ctx.stroke();

        ctx.restore();
    }

    function drawKalinaJedrusik(ctx, x, y, scale, facingRight) {
        ctx.save();
        ctx.translate(x, y);
        if (!facingRight) ctx.scale(-1, 1);

        // Body (elegant dress)
        ctx.fillStyle = '#E91E63';
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(12, 0);
        ctx.lineTo(15, 30);
        ctx.lineTo(-15, 30);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.fillStyle = '#FFD7B5';
        ctx.beginPath();
        ctx.arc(0, -18, 11, 0, Math.PI * 2);
        ctx.fill();

        // Hair (60s style)
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(0, -22, 13, 0, Math.PI, true);
        ctx.fill();

        // Face - confident and elegant
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-5, -20, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(5, -20, 2, 0, Math.PI * 2);
        ctx.fill();

        // Confident lips
        ctx.fillStyle = '#C41E3A';
        ctx.beginPath();
        ctx.ellipse(0, -14, 4, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Earrings
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(-11, -16, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(11, -16, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function drawGomulka(ctx, x, y, scale, facingRight) {
        ctx.save();
        ctx.translate(x, y);
        if (!facingRight) ctx.scale(-1, 1);

        // Body
        ctx.fillStyle = '#2C3E50';
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.lineTo(16, 28);
        ctx.lineTo(-16, 28);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.fillStyle = '#D2B48C';
        ctx.beginPath();
        ctx.arc(0, -20, 12, 0, Math.PI * 2);
        ctx.fill();

        // Hair
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.arc(0, -25, 13, Math.PI * 0.8, Math.PI * 0.2, true);
        ctx.fill();

        // Serious face - distinctive features
        ctx.fillStyle = '#000';
        
        // Bushy eyebrows
        ctx.beginPath();
        ctx.moveTo(-8, -22);
        ctx.lineTo(-2, -23);
        ctx.lineTo(-1, -20);
        ctx.lineTo(-8, -20);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(2, -23);
        ctx.lineTo(8, -22);
        ctx.lineTo(8, -20);
        ctx.lineTo(1, -20);
        ctx.fill();

        // Eyes
        ctx.beginPath();
        ctx.arc(-5, -19, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(5, -19, 2, 0, Math.PI * 2);
        ctx.fill();

        // Serious mouth
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-4, -13);
        ctx.lineTo(4, -13);
        ctx.stroke();

        ctx.restore();
    }

    function drawJanosik(ctx, x, y, scale, facingRight) {
        ctx.save();
        ctx.translate(x, y);
        if (!facingRight) ctx.scale(-1, 1);

        // Mountain outfit
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.moveTo(-13, 0);
        ctx.lineTo(13, 0);
        ctx.lineTo(18, 32);
        ctx.lineTo(-18, 32);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.fillStyle = '#E8A87C';
        ctx.beginPath();
        ctx.arc(0, -20, 11, 0, Math.PI * 2);
        ctx.fill();

        // Mountain hat with feather
        ctx.fillStyle = '#4A235A';
        ctx.beginPath();
        ctx.moveTo(-13, -30);
        ctx.lineTo(-8, -32);
        ctx.lineTo(0, -35);
        ctx.lineTo(8, -32);
        ctx.lineTo(13, -30);
        ctx.lineTo(10, -22);
        ctx.lineTo(-10, -22);
        ctx.closePath();
        ctx.fill();

        // Feather
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(5, -35);
        ctx.quadraticCurveTo(10, -40, 8, -45);
        ctx.stroke();

        // Playful face
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-5, -21, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(5, -21, 2, 0, Math.PI * 2);
        ctx.fill();

        // Playful grin
        ctx.beginPath();
        ctx.arc(0, -15, 4, 0, Math.PI);
        ctx.fill();

        ctx.restore();
    }

    function getState() {
        return {
            x,
            y,
            width,
            height,
            health,
            maxHealth,
            character,
            vx,
            vy,
            jumping,
            isMovingLeft,
            isMovingRight
        };
    }

    return {
        init,
        update,
        shoot,
        takeDamage,
        heal,
        render,
        drawCharacter,
        getState
    };
})();
