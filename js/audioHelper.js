let audioContext = null;
let musicOscillators = [];

function getAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
}

export function playShootSound() {
    try {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } catch (e) {
        // Ignore audio failure
    }
}

export function playHitSound() {
    try {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'square';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
    } catch (e) {
        // Ignore audio failure
    }
}

export function startRetroMusic() {
    try {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const melody = [440, 520, 620, 520, 440, 380, 330, 380];
        const interval = 0.18;
        melody.forEach((freq, index) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, now + interval * index);
            gain.gain.setValueAtTime(0.08, now + interval * index);
            gain.gain.exponentialRampToValueAtTime(0.001, now + interval * index + interval * 0.9);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + interval * index);
            osc.stop(now + interval * index + interval);
            musicOscillators.push(osc);
        });
    } catch (e) {
        // Ignore audio failure
    }
}
