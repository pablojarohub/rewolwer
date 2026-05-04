// UI Management module
const UI = (function() {
    'use strict';

    const screens = {
        characterSelect: Utils.getElement('character-select-screen'),
        gameScreen: Utils.getElement('game-screen'),
        endScreen: Utils.getElement('end-screen')
    };

    let selectedCharacter = null;

    function init() {
        populateCharacterSelection();
        setupEventListeners();
    }

    function populateCharacterSelection() {
        const characterList = Utils.getElement('character-list');
        characterList.innerHTML = '';

        Object.values(Characters).forEach(character => {
            const card = createCharacterCard(character);
            characterList.appendChild(card);
        });
    }

    function createCharacterCard(character) {
        const card = document.createElement('div');
        card.className = 'character-card';
        card.dataset.characterId = character.id;

        const avatar = document.createElement('div');
        avatar.className = 'character-avatar';
        avatar.style.background = character.color;

        const avatar_name = document.createElement('div');
        avatar_name.style.display = 'flex';
        avatar_name.style.alignItems = 'center';
        avatar_name.style.justifyContent = 'center';
        avatar_name.style.width = '100%';
        avatar_name.style.height = '100%';
        avatar_name.style.fontSize = '10px';
        avatar_name.style.fontWeight = 'bold';
        avatar_name.style.textAlign = 'center';
        avatar_name.innerHTML = character.name.split(' ')[0];
        avatar.appendChild(avatar_name);

        const name = document.createElement('div');
        name.className = 'character-name';
        name.textContent = character.name;

        card.appendChild(avatar);
        card.appendChild(name);

        card.addEventListener('click', () => {
            selectCharacter(character, card);
        });

        return card;
    }

    function selectCharacter(character, cardElement) {
        // Remove selection from all cards
        document.querySelectorAll('.character-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Add selection to clicked card
        cardElement.classList.add('selected');
        selectedCharacter = character;

        // Enable start button
        Utils.getElement('start-game-btn').disabled = false;
    }

    function setupEventListeners() {
        Utils.getElement('start-game-btn').addEventListener('click', () => {
            if (selectedCharacter) {
                Game.start(selectedCharacter);
            }
        });

        Utils.getElement('restart-btn').addEventListener('click', () => {
            showScreen('characterSelect');
            selectedCharacter = null;
            Utils.getElement('start-game-btn').disabled = true;
            populateCharacterSelection();
        });
    }

    function showScreen(screenName) {
        Object.values(screens).forEach(screen => {
            screen.classList.add('hidden');
        });

        if (screens[screenName]) {
            screens[screenName].classList.remove('hidden');
        }
    }

    function updateHealthBar(elementId, current, max) {
        const healthFill = Utils.getElement(elementId);
        if (healthFill) {
            const percent = (current / max) * 100;
            healthFill.style.width = Utils.formatPercent(percent);

            // Color change based on health
            if (percent > 60) {
                healthFill.style.background = 'linear-gradient(90deg, #2ecc71 0%, #27ae60 100%)';
            } else if (percent > 30) {
                healthFill.style.background = 'linear-gradient(90deg, #f39c12 0%, #e67e22 100%)';
            } else {
                healthFill.style.background = 'linear-gradient(90deg, #e74c3c 0%, #c0392b 100%)';
            }
        }
    }

    function setGameStatus(message) {
        const statusElement = Utils.getElement('game-status');
        if (statusElement) {
            statusElement.textContent = message;
        }
    }

    function showEndScreen(winner, loser) {
        showScreen('endScreen');
        const resultText = Utils.getElement('result-text');
        const resultMessage = Utils.getElement('result-message');

        if (winner === 'player') {
            resultText.textContent = '🎉 VICTORY!';
            resultMessage.textContent = `You defeated ${loser.name}!`;
            resultText.style.color = '#2ecc71';
        } else {
            resultText.textContent = '💀 GAME OVER';
            resultMessage.textContent = `Defeated by ${loser.name}`;
            resultText.style.color = '#e74c3c';
        }
    }

    function setPlayerName(name) {
        Utils.getElement('player-name').textContent = name;
    }

    function setEnemyName(name) {
        Utils.getElement('enemy-name').textContent = name;
    }

    return {
        init,
        showScreen,
        updateHealthBar,
        setGameStatus,
        showEndScreen,
        setPlayerName,
        setEnemyName,
        getSelectedCharacter: () => selectedCharacter
    };
})();
