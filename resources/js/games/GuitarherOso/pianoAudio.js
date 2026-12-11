const noteFrequencies = Object.freeze({
    A: 440,
    B: 493.88,
    C: 523.25,
    D: 587.33,
    E: 659.25,
    F: 698.46,
    G: 783.99
});

const pianoHarmonics = [
    { harmonic: 1, amplitude: 0.7 },
    { harmonic: 2, amplitude: 0.25 },
    { harmonic: 3, amplitude: 0.13 },
    { harmonic: 4, amplitude: 0.07 },
    { harmonic: 5, amplitude: 0.04 },
    { harmonic: 6, amplitude: 0.02 }
];

let audioContext = null;

function getAudioContext() {
    if (audioContext?.state === 'closed') {
        audioContext = null;
    }

    if (audioContext) {
        return audioContext;
    }

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextConstructor) {
        throw new Error('Este navegador no es compatible con Web Audio API.');
    }

    audioContext = new AudioContextConstructor();

    return audioContext;
}

async function ensureAudioContextIsRunning(context) {
    if (context.state !== 'running') {
        await context.resume();
    }

    if (context.state !== 'running') {
        throw new Error('El contexto de audio no se ha podido iniciar.');
    }
}

export async function resumePianoAudio() {
    const context = getAudioContext();
    await ensureAudioContextIsRunning(context);
}

export async function playPianoNote(noteName) {
    const frequency = noteFrequencies[noteName];

    if (typeof frequency !== 'number') {
        throw new RangeError(`No hay una frecuencia de piano definida para "${noteName}".`);
    }

    const context = getAudioContext();
    await ensureAudioContextIsRunning(context);

    const startTime = context.currentTime;

    pianoHarmonics.forEach(({ harmonic, amplitude }) => {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const noteDuration = 1.6 / Math.sqrt(harmonic);
        const endTime = startTime + noteDuration;

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency * harmonic, startTime);
        envelope.gain.setValueAtTime(0.0001, startTime);
        envelope.gain.exponentialRampToValueAtTime(amplitude * 0.18, startTime + 0.01);
        envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
        oscillator.connect(envelope);
        envelope.connect(context.destination);
        oscillator.start(startTime);
        oscillator.stop(endTime + 0.02);
    });
}
