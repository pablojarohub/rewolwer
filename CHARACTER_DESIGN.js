// Character Design System
// This file documents how to design and add characters to the game

/*
═══════════════════════════════════════════════════════════════════════════════
CHARACTER ARCHITECTURE
═══════════════════════════════════════════════════════════════════════════════

Each character consists of:
1. Data definition (Characters object)
2. Rendering function (drawCharacter switch case)
3. Unique visual style and animations
*/

/*
═══════════════════════════════════════════════════════════════════════════════
STEP 1: DEFINE CHARACTER DATA
═══════════════════════════════════════════════════════════════════════════════

Add to Characters object in player.js:

Characters.TEMPLATE = {
    id: 'unique_lowercase_id',           // Unique identifier
    name: 'Character Full Name',         // Displayed name
    maxHealth: 100,                      // 90-130 range recommended
    speed: 5,                            // 4-6 range (4=slow, 6=fast)
    color: '#HEX_COLOR',                 // Primary color for selection card
    description: 'Brief description'     // Tooltip
};

DESIGN CONSIDERATIONS:
- maxHealth: Affects game balance and damage taken
  • 90-100: Glass cannon (fast, fragile)
  • 100-120: Balanced
  • 110-130: Tank (slow, durable)

- speed: Movement speed on ground
  • 4: Slow, defensive playstyle
  • 5: Balanced
  • 6: Fast, agile playstyle

- color: Should be vibrant and distinct
  • #FF6B35: Orange/red (warrior)
  • #EE964B: Gold/tan (elegant)
  • #4A90E2: Blue (serious)
  • #50C878: Green (nature/outlaw)
*/

/*
═══════════════════════════════════════════════════════════════════════════════
STEP 2: CREATE RENDERING FUNCTION
═══════════════════════════════════════════════════════════════════════════════

Template structure in player.js:

function drawYourCharacter(ctx, x, y, scale, facingRight) {
    ctx.save();
    ctx.translate(x, y);
    if (!facingRight) ctx.scale(-1, 1);

    // Draw your character here
    // Canvas coordinate system:
    // (0, 0) is the pivot point (usually feet)
    // x: -20 to +20 (width)
    // y: -40 to +30 (head to feet)

    ctx.restore();
}

RENDERING GUIDELINES:
1. All drawing relative to (0, 0) as pivot
2. Positive Y is downward
3. Character width: ~30-40px
4. Character height: ~40-50px (head to feet)
5. Head usually at y = -20 to -25

LAYERING ORDER (front to back):
1. Body/cape/outfit
2. Arms/accessories
3. Head
4. Facial features
5. Hair/crown/hat

COLOR PALETTE:
- Base skin: #F4A460 (light), #FFD7B5 (very light), #E8A87C (tan)
- Hair: #654321 (dark brown), #8B4513 (brown), #8B0000 (dark red)
- Fabric: Use vibrant, comic-style colors
- Outlines: #000 or dark shade of main color
- Accents: Gold (#FFD700), silver (#C0C0C0)

TECHNIQUE TIPS:
- Use filled paths for solid shapes (no strokes unless outline)
- Strong outlines = comic feel (use ctx.strokeStyle with lineWidth 2-3)
- Bold colors work better than subtle gradients
- Simple geometric shapes > complex curves
- Exaggerate features for personality
*/

/*
═══════════════════════════════════════════════════════════════════════════════
STEP 3: INTEGRATE INTO GAME
═══════════════════════════════════════════════════════════════════════════════

In player.js drawCharacter() function, add:

} else if (char.id === Characters.YOUR_CHARACTER.id) {
    drawYourCharacter(ctx, centerX, centerY, scale, !isEnemy);
}

That's it! The character is now playable.
*/

/*
═══════════════════════════════════════════════════════════════════════════════
EXAMPLE: King Mieszko BREAKDOWN
═══════════════════════════════════════════════════════════════════════════════

1. DATA
Characters.KING_MIESZKO = {
    id: 'king_mieszko',
    name: 'King Mieszko',
    maxHealth: 120,          // Slightly tanky
    speed: 4,                // Slower, royal dignity
    color: '#FF6B35',        // Orange-red (royal)
    description: 'Royal warrior with pride'
};

2. VISUAL IDENTITY
- Crown: Golden, with points (royalty symbol)
- Cape: Dark red/maroon (regal)
- Expression: Goofy but proud (humor element)
- Posture: Confident, slightly exaggerated

3. PERSONALITY
- Majestic but silly
- Tank-like (more health)
- Slower movement
- Perfect for defensive playstyle

4. IMPLEMENTATION NOTES
- Crown drawn with triangular points
- Cape is simple colored shape
- Facial features are exaggerated (big smile)
- Total drawing code: ~80 lines
*/

/*
═══════════════════════════════════════════════════════════════════════════════
BALANCED CHARACTER ARCHETYPES
═══════════════════════════════════════════════════════════════════════════════

When designing new characters, consider these archetypes:

TANK (Defensive)
- Health: 120+
- Speed: 3-4
- Style: Heavy armor, large frame
- Playstyle: Tank damage, counterattack
- Example: King Mieszko

BALANCED (All-rounder)
- Health: 100
- Speed: 5
- Style: Standard outfit
- Playstyle: Flexible tactics
- Example: Władysław Gomułka

ASSASSIN (Glass Cannon)
- Health: 90
- Speed: 6
- Style: Sleek, light outfit
- Playstyle: Speed and precision
- Example: Janosik

ELEGANT (Balanced-Fast)
- Health: 100
- Speed: 5
- Style: Stylish, refined
- Playstyle: Agile tactics
- Example: Kalina Jędrusik
*/

/*
═══════════════════════════════════════════════════════════════════════════════
DESIGN PRINCIPLES
═══════════════════════════════════════════════════════════════════════════════

✓ COMIC STYLE
  - Exaggerate features (big eyes, wide smile, bold shapes)
  - Use strong outlines (2-3px)
  - Bold, vibrant colors
  - Asymmetry is okay (adds personality)

✓ READABILITY
  - Clear silhouette at distance
  - High contrast between character and background
  - Distinct colors for each character
  - Facial features clearly visible

✓ PERSONALITY
  - One dominant trait (proud, elegant, serious, playful)
  - Visual elements reinforce trait
  - Animation/pose reflects personality
  - Humor in exaggeration

✓ PERFORMANCE
  - Limit drawing operations (< 100 per character)
  - Avoid complex curves (use line segments)
  - Simple shapes are faster than gradients
  - No shadow/blur effects (expensive)

✓ BALANCE
  - HP ↔ Speed tradeoff
  - Tank: High HP, low speed
  - Scout: Low HP, high speed
  - Mid: Balanced both
  - Extremes: Make gameplay interesting

✓ CREATIVITY
  - Draw from historical/cultural inspiration
  - Exaggerate distinctive features
  - Add humor (goofy expressions, oversized crowns)
  - Make characters memorable and distinct
*/

/*
═══════════════════════════════════════════════════════════════════════════════
ADVANCED: ANIMATION FRAMEWORK
═══════════════════════════════════════════════════════════════════════════════

Ready for future implementation (idle animations, hit reactions, etc.):

// Pseudo-code for animation system
const CharacterAnimations = {
    KING_MIESZKO: {
        idle: {
            frames: [/* frame 0 */, /* frame 1 */, /* frame 2 */],
            duration: 1.0,
            loop: true
        },
        hurt: {
            frames: [/* frame 0 */, /* frame 1 */],
            duration: 0.3,
            loop: false
        }
    }
};

// In rendering:
const animation = currentAnimation;
const frameIndex = Math.floor(animationTime / animation.duration * animation.frames.length);
const frame = animation.frames[frameIndex];
// Apply frame transformations to character
*/

/*
═══════════════════════════════════════════════════════════════════════════════
TESTING YOUR CHARACTER
═══════════════════════════════════════════════════════════════════════════════

Checklist:
□ Character appears in selection screen
□ Character stats match design intent
□ Rendering function draws correctly
□ Character displays on both sides of arena
□ No console errors
□ Health bar works correctly
□ Damage is visible
□ Character moves smoothly
□ Can shoot and hit opponent
□ Visual style matches comic aesthetic

Testing steps:
1. Select your character
2. Play a full round
3. Win and lose intentionally
4. Check appearance vs. opponent
5. Verify balance (too strong/weak?)
6. Test with different screen sizes
*/

/*
═══════════════════════════════════════════════════════════════════════════════
QUICK REFERENCE: Drawing Functions
═══════════════════════════════════════════════════════════════════════════════

Common shapes (from origin 0,0):

// Circle (head)
ctx.fillStyle = '#F4A460';
ctx.beginPath();
ctx.arc(0, -20, 12, 0, Math.PI * 2);
ctx.fill();

// Rectangle (body)
ctx.fillStyle = '#8B0000';
ctx.fillRect(-15, 0, 30, 25);

// Triangle/Path (crown)
ctx.beginPath();
ctx.moveTo(-10, -30);
ctx.lineTo(0, -40);
ctx.lineTo(10, -30);
ctx.closePath();
ctx.fill();

// Polygon/Complex shape (cape)
ctx.beginPath();
ctx.moveTo(-20, 0);
ctx.lineTo(20, 0);
ctx.lineTo(25, 30);
ctx.lineTo(-25, 30);
ctx.closePath();
ctx.fill();

// Eyes (filled circles)
ctx.fillStyle = '#000';
ctx.beginPath();
ctx.arc(-5, -20, 2, 0, Math.PI * 2);
ctx.fill();

// Mouth (curved line)
ctx.strokeStyle = '#000';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(0, -15, 4, 0, Math.PI);
ctx.stroke();
*/

// This file is for documentation only - no executable code
console.log('📚 Character Design System loaded (documentation only)');
