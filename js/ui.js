import { Characters } from './player.js';

export const UI = {
    screenElements: {},
    selectedCharacter: null,
    onStart: null,
    onRestart: null,

    init(onStart, onRestart) {
        this.screenElements = {
            characterSelect: document.getElementById('character-select-screen'),
            gameScreen: document.getElementById('game-screen'),
            endScreen: document.getElementById('end-screen')
        };
        this.onStart = onStart;
        this.onRestart = onRestart;
        this.populateCharacterSelection();
        this.setupListeners();
    },

    setupListeners() {
        document.getElementById('start-game-btn').addEventListener('click', () => {
            if (this.selectedCharacter && this.onStart) {
                this.onStart(this.selectedCharacter);
            }
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.showScreen('characterSelect');
            this.selectedCharacter = null;
            document.getElementById('start-game-btn').disabled = true;
            this.populateCharacterSelection();
            if (this.onRestart) {
                this.onRestart();
            }
        });
    },

    populateCharacterSelection() {
        const characterList = document.getElementById('character-list');
        characterList.innerHTML = '';

        Object.values(Characters).forEach(character => {
            const card = document.createElement('div');
            card.className = 'character-card';
            card.dataset.characterId = character.id;
            card.innerHTML = `
                <div class="character-avatar" style="background: ${character.color};">
                    <span>${character.name.split(' ')[0]}</span>
                </div>
                <div class="character-name">${character.name}</div>
            `;

            card.addEventListener('click', () => {
                this.selectCharacter(character, card);
            });

            characterList.appendChild(card);
        });
    },

    selectCharacter(character, cardElement) {
        document.querySelectorAll('.character-card').forEach(card => card.classList.remove('selected'));
        cardElement.classList.add('selected');
        this.selectedCharacter = character;
        document.getElementById('start-game-btn').disabled = false;
    },

    showScreen(screenName) {
        Object.values(this.screenElements).forEach(screen => screen.classList.add('hidden'));
        const screen = this.screenElements[screenName];
        if (screen) {
            screen.classList.remove('hidden');
        }
    },

    setPlayerName(name) {
        document.getElementById('player-name').textContent = name;
    },

    setEnemyName(name) {
        document.getElementById('enemy-name').textContent = name;
    },

    updateHealthBar(id, current, maxHealth) {
        const fill = document.getElementById(id);
        if (!fill) return;
        const percent = Math.max(0, Math.min(100, (current / maxHealth) * 100));
        fill.style.width = `${percent}%`;
        if (percent > 60) {
            fill.style.background = 'linear-gradient(90deg, #2ecc71, #27ae60)';
        } else if (percent > 30) {
            fill.style.background = 'linear-gradient(90deg, #f39c12, #e67e22)';
        } else {
            fill.style.background = 'linear-gradient(90deg, #e74c3c, #c0392b)';
        }
    },

    setStatus(message) {
        const status = document.getElementById('game-status');
        if (status) {
            status.textContent = message;
        }
    },

    showEndScreen(winner, loser) {
        this.showScreen('endScreen');
        const resultText = document.getElementById('result-text');
        const resultMessage = document.getElementById('result-message');

        if (winner === 'player') {
            resultText.textContent = '🎉 VICTORY!';
            resultMessage.textContent = `You outdrew ${loser.name} in a comic brawl.`;
            resultText.style.color = '#2ecc71';
        } else {
            resultText.textContent = '💀 DEFEATED';
            resultMessage.textContent = `${loser.name} got the drop on you.`;
            resultText.style.color = '#e74c3c';
        }
    }
};
