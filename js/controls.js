// Input handling – reads keyboard state and exposes "consume" actions

export const Controls = {
    /** @type {Set<string>} */
    _keys: new Set(),
    _shootReq: false,
    _dodgeReq: false,
    _meleeReq: false,
    _initialized: false,

    init() {
        if (this._initialized) return;

        window.addEventListener('keydown', (e) => {
            const k = e.key.toLowerCase();
            this._keys.add(k);

            if (e.key === 'Enter')           this._shootReq = true;
            if (e.key === 'Shift')           this._dodgeReq = true;
            if (k === 'e')                   this._meleeReq = true;
            if (e.key === ' ')               e.preventDefault();
        });

        window.addEventListener('keyup', (e) => {
            this._keys.delete(e.key.toLowerCase());
        });

        this._initialized = true;
    },

    // ── directional ──
    left()    { return this._keys.has('arrowleft')  || this._keys.has('a'); },
    right()   { return this._keys.has('arrowright') || this._keys.has('d'); },
    up()      { return this._keys.has('arrowup')    || this._keys.has('w'); },
    down()    { return this._keys.has('arrowdown')  || this._keys.has('s'); },

    // ── actions (consume once per press) ──
    consumeShoot() { const v = this._shootReq; this._shootReq = false; return v; },
    consumeDodge() { const v = this._dodgeReq; this._dodgeReq = false; return v; },
    consumeMelee() { const v = this._meleeReq; this._meleeReq = false; return v; },

    reset() {
        this._keys.clear();
        this._shootReq = false;
        this._dodgeReq = false;
        this._meleeReq = false;
    }
};
