import '../../../assets/osoDancer/barra.svg';
import {
    gameSpeed,
    konamiCode,
    levelStep,
    noteHitWindowMs,
    notesByKey,
    noteTravelDuration,
    quarterNoteDuration,
    setNoteTravelDuration,
    setQuarterNoteDuration
} from './gameConfig.js';
import { getAccuracyPercentage, getTimingFeedback, isNoteInHitWindow } from './noteTiming.js';
import { guardarMetricas } from '../../metricas.js';
import {
    cancelComboAnimation,
    shakeCombo,
    showHackMessage,
    showPrecisionFeedback,
    showSuperPerfectCombo,
    updateCombo
} from './noteVisuals.js';
import {
    createNoteImage,
    createRandomNoteData,
    getNoteHitTime,
    renderGhostNotes
} from './noteElements.js';
import { getSelectedLevel } from './levelCharts.js';
import { playPianoNote, resumePianoAudio } from './pianoAudio.js';

const activeNotes = new Set();
const ghostImages = [];
const noteMetrics = [];
const gameScreen = document.getElementById('Pantalla_principal');
const gameLevel = Number(gameScreen.dataset.nivel);
const isInfiniteMode = new URLSearchParams(window.location.search).get('modo') === 'infinito';
const activeChart = isInfiniteMode ? null : getSelectedLevel(gameLevel);
const gameMusic = document.getElementById('musica-joc');
const levelMarker = document.getElementById('marcador-nivel');
const gameMessage = document.getElementById('mensaje-juego');
const comboElement = document.getElementById('combo');
const pentagram = document.getElementById('Pentagrama');
const noteTravelDurationInput = document.getElementById('note-travel-duration');
const noteTravelDurationValue = document.getElementById('note-travel-duration-value');
const quarterNoteDurationInput = document.getElementById('quarter-note-duration');
const quarterNoteDurationValue = document.getElementById('quarter-note-duration-value');
let nextNoteTimeout = null;
let level = 50;
let combo = 0;
let konamiProgress = 0;
let autoHitEnabled = false;
let gameStarted = false;
let chartStartedAt = 0;
let chartNoteIndex = 0;
let metricSaveInProgress = false;
const gameStatistics = {
    totalAccuracy: 0,
    totalNotes: 0,
    lifeLost: 0,
    maxCombo: 0,
    attempts: 0,
    startedAt: null
};
const missTimeouts = new Map();
const autoHitTimeouts = new Map();

window.noteMetrics = noteMetrics;

pentagram.style.setProperty('--quarter-note-duration', `${quarterNoteDuration}ms`);
noteTravelDurationInput.value = String(noteTravelDuration);
noteTravelDurationValue.textContent = `${noteTravelDuration} ms`;
quarterNoteDurationInput.value = String(quarterNoteDuration);
quarterNoteDurationValue.textContent = `${quarterNoteDuration} ms`;
levelMarker.style.setProperty('--nivel', '50%');

noteTravelDurationInput.addEventListener('input', () => {
    const duration = Number(noteTravelDurationInput.value);
    setNoteTravelDuration(duration);
    noteTravelDurationValue.textContent = `${duration} ms`;
});

quarterNoteDurationInput.addEventListener('input', () => {
    const duration = Number(quarterNoteDurationInput.value);
    setQuarterNoteDuration(duration);
    quarterNoteDurationValue.textContent = `${duration} ms`;
    pentagram.style.setProperty('--quarter-note-duration', `${duration}ms`);
});

if (activeChart?.songUrl) {
    gameMusic.src = activeChart.songUrl;
    gameMusic.loop = activeChart.loopAudio;
}

function startGameMusic() {
    if (!gameMusic.src) {
        return;
    }

    gameMusic.play().catch(() => {
        document.addEventListener('keydown', () => {
            gameMusic.play();
        }, { once: true });
    });
}

function updateLevel(change) {
    const previousLevel = level;
    level = Math.max(0, Math.min(100, level + change));

    if (level < previousLevel) {
        gameStatistics.lifeLost += previousLevel - level;
    }

    levelMarker.style.setProperty('--nivel', `${100 - level}%`);
    levelMarker.setAttribute('aria-valuenow', level);

    if (level === 0) {
        resetGame();
    }
}

function resetGame() {
    clearTimeout(nextNoteTimeout);
    gameStarted = false;
    autoHitEnabled = false;
    konamiProgress = 0;
    chartStartedAt = 0;
    chartNoteIndex = 0;
    gameMusic.pause();

    if (gameMusic.readyState > 0) {
        gameMusic.currentTime = 0;
    }

    cancelComboAnimation();
    missTimeouts.forEach((timeout) => clearTimeout(timeout));
    missTimeouts.clear();
    autoHitTimeouts.forEach((timeout) => clearTimeout(timeout));
    autoHitTimeouts.clear();
    activeNotes.forEach((noteImage) => {
        registerMissedNoteMetric(noteImage);
        noteImage.remove();
    });
    activeNotes.clear();
    renderGhostNotes(activeNotes, ghostImages, pentagram);
    combo = 0;
    updateCombo(comboElement, combo);
    level = 50;
    levelMarker.style.setProperty('--nivel', '50%');
    levelMarker.setAttribute('aria-valuenow', level);
    gameMessage.textContent = '';
    gameMessage.classList.remove('mensaje-juego-visible');
    window.abrirHoja?.('reiniciar', { title: '¡Has perdido!' });
}

function resetGameStatistics() {
    gameStatistics.totalAccuracy = 0;
    gameStatistics.totalNotes = 0;
    gameStatistics.lifeLost = 0;
    gameStatistics.maxCombo = 0;
    gameStatistics.attempts = 0;
    gameStatistics.startedAt = null;
    metricSaveInProgress = false;
}

function saveGameStatistics() {
    if (metricSaveInProgress || gameStatistics.attempts === 0) {
        return;
    }

    metricSaveInProgress = true;
    const totalNotes = gameStatistics.totalNotes + activeNotes.size;
    const statistics = {
        nom_joc: 'GitarherOso',
        numero_nivell: gameLevel,
        precisio: Number((totalNotes === 0 ? 0 : gameStatistics.totalAccuracy / totalNotes).toFixed(2)),
        vidas: gameStatistics.lifeLost,
        combo: gameStatistics.maxCombo,
        intents: gameStatistics.attempts,
        data_hora_inici: gameStatistics.startedAt
    };

    guardarMetricas(statistics, { keepalive: true })
        .then((response) => {
            if (!response.ok) {
                throw new Error(`La petició per desar les mètriques ha fallat (${response.status}).`);
            }

            resetGameStatistics();
        })
        .catch((error) => {
            metricSaveInProgress = false;
            console.error('No s’han pogut desar les mètriques de GuitarherOso.', error);
            gameMessage.textContent = 'No s’han pogut desar les estadístiques de la partida.';
            gameMessage.classList.add('mensaje-juego-visible');
        });
}

function finishChartIfComplete() {
    if (!activeChart || !gameStarted || chartNoteIndex < activeChart.notes.length || activeNotes.size > 0) {
        return;
    }

    clearTimeout(nextNoteTimeout);
    gameStarted = false;
    autoHitEnabled = false;
    gameMusic.pause();

    if (gameMusic.readyState > 0) {
        gameMusic.currentTime = 0;
    }

    gameMessage.textContent = '';
    gameMessage.classList.remove('mensaje-juego-visible');
    saveGameStatistics();

    if (gameLevel === 9) {
        const infiniteModeUrl = new URL(window.location.href);
        infiniteModeUrl.searchParams.set('modo', 'infinito');
        window.abrirHoja?.('reiniciar', {
            title: '¡Has completado el nivel 9!',
            message: 'Prueba el modo infinito con notas aleatorias.',
            buttons: [
                { label: 'Volver a intentar', action: 'restart', variant: 'cancel' },
                { label: 'Modo infinito', action: 'href', href: infiniteModeUrl.toString(), variant: 'confirm' },
                { label: 'Salir', action: 'href', variant: 'confirm' }
            ]
        });

        return;
    }

    window.abrirHoja?.('reiniciar');
}

function hojaAbierta() {
    return Boolean(document.querySelector('dialog.hoja-dialog[open]'));
}

function scheduleChartNote() {
    const chartNote = activeChart.notes[chartNoteIndex];

    if (!chartNote) {
        return;
    }

    //calculs per saber cuan ha d'apareixer la seguent nota (cuan hi hau un mapa)
    const noteSpawnTime = chartNote.atMs - getNoteHitTime(pentagram);
    const elapsedTime = performance.now() - chartStartedAt;
    const remainingTime = Math.max(0, noteSpawnTime - elapsedTime);

    nextNoteTimeout = setTimeout(() => {
        chartNoteIndex += 1;
        createNote(chartNote);
    }, remainingTime);
}

function scheduleNextNote(rhythm) {
    clearTimeout(nextNoteTimeout);

    if (activeChart) {
        scheduleChartNote();
        return;
    }
    //calculs per saber cuan ha d'apareixer la seguent nota (cuan NO hi ha un mapa)
    const refreshTime = (rhythm.beats * quarterNoteDuration) / gameSpeed;
    nextNoteTimeout = setTimeout(createNote, refreshTime);
}

function registerNoteMetric(noteImage, timingFeedback) {
    const timingDifference = timingFeedback.timingDifference ?? 0;
    const metric = {
        note: noteImage.dataset.key,
        timing: timingFeedback.type,
        accuracyPercentage: Number(getAccuracyPercentage(timingDifference).toFixed(2)),
        timingDifferenceMs: Math.round(timingDifference),
        registeredAt: new Date().toISOString()
    };

    noteMetrics.push(metric);
    gameStatistics.totalAccuracy += metric.accuracyPercentage;
    gameStatistics.totalNotes += 1;
}

function registerMissedNoteMetric(noteImage) {
    noteMetrics.push({
        note: noteImage.dataset.key,
        timing: 'missed',
        accuracyPercentage: 0,
        timingDifferenceMs: null,
        registeredAt: new Date().toISOString()
    });

    gameStatistics.totalNotes += 1;
}

function scheduleAutoHit(noteImage) {
    if (!autoHitEnabled || !activeNotes.has(noteImage)) {
        return;
    }

    clearTimeout(autoHitTimeouts.get(noteImage));
    const elapsedTime = performance.now() - Number(noteImage.dataset.createdAt);
    const remainingTime = Math.max(0, Number(noteImage.dataset.hitTime) - elapsedTime);
    const timeout = setTimeout(() => {
        autoHitTimeouts.delete(noteImage);

        if (autoHitEnabled && activeNotes.has(noteImage)) {
            registerSuccessfulHit(noteImage, {
                text: 'SUPER PERFECT',
                type: 'super-perfecto',
                timingDifference: 0,
                isPerfect: true
            });
        }
    }, remainingTime);

    autoHitTimeouts.set(noteImage, timeout);
}

function activateAutoHit() {
    autoHitEnabled = true;
    activeNotes.forEach((noteImage) => scheduleAutoHit(noteImage));
    showHackMessage(gameMessage);
}

function handleKonamiInput(key) {
    if (key !== konamiCode[konamiProgress]) {
        konamiProgress = 0;
        return;
    }

    konamiProgress += 1;

    if (konamiProgress === konamiCode.length) {
        konamiProgress = 0;
        activateAutoHit();
    }
}

function renderCurrentGhostNotes() {
    renderGhostNotes(activeNotes, ghostImages, pentagram);
}

function initializeNoteQueue() {
    if (!activeChart) {
        createNote();
        return;
    }

    chartStartedAt = performance.now();
    chartNoteIndex = 0;
    scheduleChartNote();
}

function createNote(chartNote = null) {
    const { note, rhythm } = chartNote ?? createRandomNoteData();
    const noteImage = createNoteImage(note, rhythm, pentagram);
    const hitTime = Number(noteImage.dataset.hitTime);
    const missTimeout = setTimeout(() => {
        if (!activeNotes.has(noteImage)) {
            return;
        }

        registerMissedNoteMetric(noteImage);
        activeNotes.delete(noteImage);
        missTimeouts.delete(noteImage);
        noteImage.remove();
        updateLevel(-levelStep);
        combo = 0;
        updateCombo(comboElement, combo);
        renderCurrentGhostNotes();
        finishChartIfComplete();
    }, hitTime + noteHitWindowMs);

    missTimeouts.set(noteImage, missTimeout);
    activeNotes.add(noteImage);
    pentagram.append(noteImage);
    renderCurrentGhostNotes();
    scheduleAutoHit(noteImage);
    scheduleNextNote(rhythm);
}

function registerSuccessfulHit(noteImage, timingFeedback) {
    clearTimeout(missTimeouts.get(noteImage));
    missTimeouts.delete(noteImage);
    clearTimeout(autoHitTimeouts.get(noteImage));
    autoHitTimeouts.delete(noteImage);
    activeNotes.delete(noteImage);
    registerNoteMetric(noteImage, timingFeedback);
    updateLevel(levelStep);
    combo += 1;
    gameStatistics.maxCombo = Math.max(gameStatistics.maxCombo, combo);
    updateCombo(comboElement, combo);

    if (timingFeedback.isPerfect) {
        shakeCombo(comboElement, combo);
    }

    if (timingFeedback.type === 'super-perfecto') {
        showSuperPerfectCombo(comboElement);
    }

    noteImage.style.animationPlayState = 'paused';
    noteImage.src = timingFeedback.type === 'super-perfecto'
        ? noteImage.dataset.yellowImage
        : timingFeedback.type === 'perfecto'
            ? noteImage.dataset.greenImage
            : noteImage.dataset.redImage;
    showPrecisionFeedback(pentagram, timingFeedback.text, timingFeedback.type, noteImage);
    setTimeout(() => noteImage.remove(), 900);
    renderCurrentGhostNotes();
    finishChartIfComplete();
}

document.addEventListener('keydown', (event) => {
    if (
        event.repeat
        || hojaAbierta()
        || (event.target instanceof HTMLElement && event.target.closest('.game-settings'))
    ) {
        return;
    }

    if (!gameStarted) {
        if (metricSaveInProgress) {
            return;
        }

        gameStarted = true;
        if (gameStatistics.attempts === 0) {
            gameStatistics.startedAt = new Date().toISOString();
        }
        resumePianoAudio().catch((error) => {
            console.error('No se pudo iniciar el audio del piano.', error);
        });
        gameStatistics.attempts += 1;
        gameMessage.textContent = '';
        gameMessage.classList.remove('mensaje-juego-visible');

        if (event.code === 'Space' || event.key.startsWith('Arrow')) {
            event.preventDefault();
        }

        startGameMusic();
        initializeNoteQueue();

        return;
    }

    const konamiKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'b', 'a', 'Enter'];
    if (konamiKeys.includes(event.key)) {
        event.preventDefault();
        handleKonamiInput(event.key);
    } else {
        konamiProgress = 0;
    }

    const note = notesByKey[event.key.toLowerCase()];
    //.values mira tots els valors del set, .next mira el primer i .value el retorna
    const oldestNote = activeNotes.values().next().value;
    const matchingNote = note && oldestNote?.dataset.key === note.note
    //si la nota és la que toca la retorna, si no retorna null
        ? oldestNote
        : null;
    const noteWasHit = Boolean(matchingNote && isNoteInHitWindow(matchingNote));

    if (noteWasHit) {
        const timingFeedback = getTimingFeedback(matchingNote);
        registerSuccessfulHit(matchingNote, timingFeedback);
    } else {
        updateLevel(-levelStep);
        combo = 0;
        updateCombo(comboElement, combo);
    }

    if (note) {
        const control = document.getElementById(note.control);
        control.classList.add('control-actiu');

        setTimeout(() => {
            control.classList.remove('control-actiu');
        }, 180);
    }

    if (noteWasHit) {
        playPianoNote(note.note).catch((error) => {
            console.error('No se pudo reproducir la nota de piano.', error);
        });
    }
});

document.querySelector('#confirmar-salida-guitarher-oso .leave-level-dialog__confirm')
    ?.addEventListener('click', saveGameStatistics);
window.addEventListener('pagehide', saveGameStatistics);
