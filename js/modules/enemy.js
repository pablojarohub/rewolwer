// Enemy AI module
const Enemy = (function() {
    'use strict';

    let character = null;
    let x = 1100;
    let y = 0;
    let width = 60;
    let height = 100;
    let health = 100;
    let maxHealth = 100;
    let vx = 0;
    let vy = 0;
    let jumping = false;
    let shootCooldown = 0;
    let actionCooldown = 0;
    let currentAction = 'idle';
    let difficulty = 'easy'; // easy, medium, hard

    // AI decision making
    const decisionIntervals = {
        easy: 1.5,
        medium: 1,
        hard: 0.7
    };

    const reactionTimes = {
        easy: 0.8,
        medium: 0.4,
        hard: 0.1
    };

    function init(selectedCharacter, startX, startY, gameState) {
        character = selectedCharacter;
        x = startX;
        y = startY;
        health = character.maxHealth;
        maxHealth = character.maxHealth;
        vx = 0;
        vy = 0;
        jumping = false;
        shootCooldown = 0;
        actionCooldown = 0;
        currentAction = 'idle';
        difficulty = gameState?.difficulty || 'easy';
    }

    function update(deltaTime, playerState, groundLevel) {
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

        // Update cooldowns
        if (shootCooldown > 0) {
            shootCooldown -= deltaTime;
        }
        if (actionCooldown > 0) {
            actionCooldown -= deltaTime;
        } else {
            // Make decision
            makeDecision(playerState);
            actionCooldown = decisionIntervals[difficulty];
        }

        // Friction
        if (vx > 0) {
            vx = Math.max(0, vx - 0.2);
        } else if (vx < 0) {
            vx = Math.min(0, vx + 0.2);
        }
    }

    function makeDecision(playerState) {
        const distanceToPlayer = playerState.x - x;
        const absDistance = Math.abs(distanceToPlayer);
        const healthPercent = health / maxHealth;
        const playerHealthPercent = playerState.health / playerState.maxHealth;

        // Decide action based on game state
        if (absDistance < 200) {
            // Close range - shoot or dodge
            if (healthPercent > 0.5 || playerHealthPercent < 0.3) {
                currentAction = 'shoot';
            } else {
                currentAction = 'dodge';
            }
        } else if (absDistance < 500) {
            // Medium range - move closer or maintain distance
            if (Utils.random(0, 10) > 5 || healthPercent < 0.4) {
                currentAction = 'approach';
            } else {
                currentAction = 'maintain';
            }
        } else {
            // Far range - approach
            currentAction = 'approach';
        }

        executeAction(distanceToPlayer);
    }

    function executeAction(distanceToPlayer) {
        switch (currentAction) {
            case 'shoot':
                if (shootCooldown <= 0 && Math.random() > 0.2) {
                    shoot();
                }
                break;

            case 'approach':
                if (distanceToPlayer > 0) {
                    vx = -character.speed;
                } else {
                    vx = character.speed;
                }
                if (Math.random() > 0.7 && !jumping) {
                    vy = -12;
                    jumping = true;
                }
                break;

            case 'maintain':
                vx = 0;
                if (Math.random() > 0.8 && !jumping) {
                    vy = -12;
                    jumping = true;
                }
                break;

            case 'dodge':
                if (distanceToPlayer > 0) {
                    vx = character.speed;
                } else {
                    vx = -character.speed;
                }
                if (Math.random() > 0.6 && !jumping) {
                    vy = -12;
                    jumping = true;
                }
                break;

            case 'idle':
            default:
                vx = 0;
                break;
        }
    }

    function shoot() {
        if (shootCooldown <= 0) {
            shootCooldown = Utils.randomFloat(0.6, 1.2) * (difficulty === 'hard' ? 0.6 : 1);
            return {
                x: x - width - 10,
                y: y + height * 0.4,
                vx: -8,
                vy: Utils.randomFloat(-1.5, 1.5)
            };
        }
        return null;
    }

    function takeDamage(amount) {
        health = Math.max(0, health - amount);
    }

    function render(ctx) {
        if (!character) return;
        Player.drawCharacter(ctx, x, y, character, true);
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
            currentAction
        };
    }

    return {
        init,
        update,
        shoot,
        takeDamage,
        render,
        getState
    };
})();
