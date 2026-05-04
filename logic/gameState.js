// Lightweight finite-state-machine for game phase

export const GameState = {
    phase: 'select',       // 'select' | 'playing' | 'ended'
    difficulty: 'medium',  // 'easy' | 'medium' | 'hard'
    round: 1,

    reset() {
        this.phase = 'select';
        this.round = 1;
        this.difficulty = 'medium';
    },

    start() {
        this.phase = 'playing';
    },

    end() {
        this.phase = 'ended';
    },

    isPlaying() {
        return this.phase === 'playing';
    }
};
