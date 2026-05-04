# ⚔️ Revolver Duel - Comic 2D Fighting Game

A lightweight, humorous arcade-style 2D fighting game built with HTML5 Canvas and vanilla JavaScript. Features stylized cartoon characters, simple mechanics, and smooth performance.

## 🎮 Features

- **Character Selection**: Choose between 4 historically-inspired comic characters
  - 👑 **King Mieszko** - Royal warrior with golden crown
  - 🌟 **Kalina Jędrusik** - Elegant 60s style star
  - 🎩 **Władysław Gomułka** - Serious political figure
  - ⛰️ **Janosik** - Mountain outlaw rogue

- **Gameplay**
  - 1v1 duel mechanics with side-view arena
  - Simple AI opponent with difficulty-aware behavior
  - Health bars and visual feedback
  - Screen shake and particle effects
  - Smooth animations and clean graphics

- **Controls**
  - `Arrow Keys` or `A/D` - Move left/right
  - `Space` or `Up Arrow` - Jump
  - `Enter` - Shoot

## 📁 Project Structure

```
rewolwer/
├── index.html              # Main HTML file
├── css/
│   └── style.css          # Responsive styling
├── js/
│   ├── main.js            # Entry point
│   ├── utils.js           # Utility functions
│   ├── audioHelper.js     # Audio generation (Web Audio API)
│   └── modules/
│       ├── game.js        # Core game engine
│       ├── player.js      # Player character & input
│       ├── enemy.js       # Enemy AI
│       ├── ui.js          # UI management
│       └── effects.js     # Particle effects
├── img/                   # (Ready for assets)
│   ├── characters/
│   ├── effects/
│   └── backgrounds/
└── audio/                 # (Ready for audio assets)
```

## 🏗️ Architecture Overview

### Modular Design (Revealing Module Pattern)

Each major system is encapsulated in its own module with a clear public API:

```javascript
const ModuleName = (function() {
    // Private variables and functions
    
    function publicFunction() { }
    
    return {
        publicFunction  // Public API
    };
})();
```

### Module Responsibilities

| Module | Role |
|--------|------|
| **game.js** | Core game loop, collision detection, state management |
| **player.js** | Player character, input handling, rendering |
| **enemy.js** | Enemy AI with difficulty-based decision making |
| **ui.js** | Screen management, UI updates, character selection |
| **effects.js** | Particle system for visual feedback |
| **utils.js** | Shared utilities (math, collision, DOM helpers) |
| **audioHelper.js** | Web Audio API sound generation |

### Data Flow

```
main.js (entry point)
    ↓
Game.init()
    ↓
Game.start(character)
    ├── Player.init()
    ├── Enemy.init()
    ├── Effects.clear()
    └── gameLoop()
        ├── update(deltaTime)
        │   ├── Player.update()
        │   ├── Enemy.update()
        │   ├── Effects.update()
        │   └── Collision detection
        └── render()
            ├── Player.render()
            ├── Enemy.render()
            └── Effects.render()
```

## 🎯 Key Design Decisions

### 1. **Separation of Concerns**
- Logic is separated from rendering
- Game state is managed independently
- UI is decoupled from game mechanics

### 2. **Performance Optimization**
- Canvas-based rendering (not DOM)
- Efficient particle system with object reuse
- Delta time-based updates for frame-rate independence
- Minimal DOM manipulation

### 3. **Extensibility**
- Easy to add new characters (extend `Characters` object)
- Difficulty levels support (`easy`, `medium`, `hard`)
- Simple particle system for custom effects
- Modular input handling

### 4. **Code Quality**
- Strict mode enabled in all modules
- No global variables (all modules are IIFEs)
- Clear naming conventions
- Self-documenting function names

## 🚀 Getting Started

1. **Open in Browser**
   ```
   open index.html
   ```
   Or use a local server:
   ```
   python -m http.server 8000
   # Visit http://localhost:8000
   ```

2. **Select Character**
   - Click on any character card to select
   - Click "Start Game" button

3. **Play**
   - Use arrow keys or WASD to move
   - Press Space to jump
   - Press Enter to shoot
   - Defeat the opponent to win!

## 🎨 Visual Style

- **Comic/Cartoon aesthetic** with strong outlines
- **Vibrant but balanced colors** (not neon-heavy)
- **Clean shapes** and simple geometry
- **Smooth animations** and transitions
- **Responsive design** that works on mobile

## 🔧 Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Rendering**: Canvas 2D Context
- **Audio**: Web Audio API (programmatic sound generation)
- **Architecture**: Revealing Module Pattern
- **Performance**: Delta-time based updates, efficient particle system

## 🎮 Gameplay Mechanics

### Shooting System
- Each shot has a 500ms cooldown
- Bullets travel horizontally with slight vertical variance
- Collision detection on contact with opponent
- 15 damage per hit
- Visual feedback with muzzle flash and smoke

### AI Behavior
- **Easy Mode**: Slower reactions, predictable patterns
- **Medium Mode**: Balanced challenge
- **Hard Mode**: Aggressive, quick reactions
- Difficulty affects decision-making and shot accuracy

### Health & Damage
- Characters start with 100-120 health
- Damage scales with hit count
- Health bars update in real-time
- Screen shake on impact for feedback

## 🌟 Optional Enhancements

Ready for future implementation:
- Additional characters
- Power-ups and special abilities
- Multiple difficulty levels with selection screen
- Background music (MIDI playback)
- Sound effects library
- Combo system
- Animations for character idle/hit states
- Mobile touch controls

## 📝 Code Example - Adding a New Character

```javascript
// 1. Add to Characters object
Characters.NEW_CHARACTER = {
    id: 'new_char',
    name: 'New Character',
    maxHealth: 100,
    speed: 5,
    color: '#FF0000',
    description: 'Description'
};

// 2. Add rendering function to Player module
function drawNewCharacter(ctx, x, y, scale, facingRight) {
    // Draw character here
}

// 3. Add case to drawCharacter() switch statement
case Characters.NEW_CHARACTER.id:
    drawNewCharacter(ctx, centerX, centerY, scale, !isEnemy);
    break;
```

## 🐛 Debugging

Open browser console to see:
- Initialization messages
- Game instructions
- Error logs

Press `F12` to open DevTools.

## 📄 License

Free to use and modify for personal/educational projects.

## 🎉 Enjoy!

Have fun playing Revolver Duel! 🎮

---

**Made with ❤️ | HTML5 Canvas | Vanilla JavaScript | Comic Style**
