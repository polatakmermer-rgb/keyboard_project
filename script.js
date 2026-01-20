const keyDisplay = document.getElementById('keyDisplay');
const visualizer = document.getElementById('visualizer');

// Audio Context Setup
let audioCtx;
let noiseBuffer;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    if (!noiseBuffer) {
        noiseBuffer = createNoiseBuffer();
    }
}

function createNoiseBuffer() {
    const bufferSize = audioCtx.sampleRate * 1.0;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    return buffer;
}

// Sound Parameters for Graywood V4 Linear
// Linear switches: Deep thock on bottom out, lighter clack on return.

function playDownstroke(t) {
    // 1. Bottom Out Thud (The "Thock")
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();

    osc.type = 'triangle';
    // Deep base freq for that solid plastic hit
    const baseFreq = 100 + Math.random() * 20;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.08); // Pitch drop

    oscGain.gain.setValueAtTime(0, t);
    oscGain.gain.linearRampToValueAtTime(0.8, t + 0.004); // Fast attack
    oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.1); // Short decay

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.15);

    // 2. Slider Friction/Stem Sound (The "Cream")
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseFilter = audioCtx.createBiquadFilter();
    const noiseGain = audioCtx.createGain();

    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(800 + Math.random() * 200, t); // Muffled high end
    noiseFilter.Q.value = 0.6;

    noiseGain.gain.setValueAtTime(0.3, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noise.start(t);
    noise.stop(t + 0.1);
}

function playUpstroke(t) {
    // Upstroke is lighter, higher pitched (plastic keycap hitting top housing)

    // 1. Top Clack
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();

    osc.type = 'sine'; // Sine for a more hollow plastic sound
    const baseFreq = 300 + Math.random() * 50; // Higher pitch than bottom out
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.05);

    oscGain.gain.setValueAtTime(0, t);
    oscGain.gain.linearRampToValueAtTime(0.3, t + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.1);

    // 2. Leaf/Spring Ping (Subtle metallic resonance)
    const ping = audioCtx.createOscillator();
    const pingGain = audioCtx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(2000 + Math.random() * 500, t); // High ping

    pingGain.gain.setValueAtTime(0.05, t); // Very quiet
    pingGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15); // Longer tail

    ping.connect(pingGain);
    pingGain.connect(audioCtx.destination);
    ping.start(t);
    ping.stop(t + 0.2);
}

function createRipple() {
    const ripple = document.createElement('div');
    ripple.classList.add('pulse-ring', 'ripple-effect');

    const size = Math.random() * 50 + 100;
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;

    if (Math.random() > 0.7) {
        ripple.style.borderColor = 'var(--accent-color)';
    }

    visualizer.appendChild(ripple);

    ripple.addEventListener('animationend', () => {
        ripple.remove();
    });
}

// Track pressed keys to avoid repeating downstroke on held keys (if desired)
const pressedKeys = new Set();

document.addEventListener('keydown', (event) => {
    if (event.repeat) return; // Optional: ignore auto-repeat

    initAudio();
    const t = audioCtx.currentTime;

    // Play Downstroke
    playDownstroke(t);

    pressedKeys.add(event.code);

    // Update UI
    keyDisplay.textContent = event.key === ' ' ? 'SPACE' : event.key;
    keyDisplay.classList.add('active');

    // FX
    createRipple();
});

document.addEventListener('keyup', (event) => {
    if (pressedKeys.has(event.code)) {
        pressedKeys.delete(event.code);

        // Play Upstroke (slightly delayed for realism? No, instant is better for response)
        // Add tiny random delay to simulate human finger lifting variance
        const delay = Math.random() * 0.01;
        playUpstroke(audioCtx.currentTime + delay);

        keyDisplay.classList.remove('active');
    }
});
