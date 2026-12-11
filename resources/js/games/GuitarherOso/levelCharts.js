import { noteTravelDuration, notesByKey, rhythmTypes } from './gameConfig.js';

// Cada atMs és el moment, en mil·lisegons des de l'inici, en què cal encertar la nota.
// songUrl és una ruta pública opcional, per exemple '/audio/la-meva-canco.mp3'.
export const levelCharts = {
    7: {
        name: 'Nivell 7 - Melodia tranquil·la',
        songUrl: null,
        loopAudio: false,
        notes: [
            { atMs: 3500, note: 'C', rhythm: 'negra' },
            { atMs: 4000, note: 'D', rhythm: 'negra' },
            { atMs: 4500, note: 'E', rhythm: 'blanca' },
            { atMs: 5500, note: 'C', rhythm: 'blanca' },
            { atMs: 6500, note: 'E', rhythm: 'negra' },
            { atMs: 7000, note: 'F', rhythm: 'negra' },
            { atMs: 7500, note: 'G', rhythm: 'blanca' },
            { atMs: 8500, note: 'E', rhythm: 'negra' },
            { atMs: 9000, note: 'D', rhythm: 'negra' },
            { atMs: 9500, note: 'C', rhythm: 'redonda' }
        ]
    },
    8: {
        name: 'Nivell 8 - Passeig lluminós',
        songUrl: null,
        loopAudio: false,
        notes: [
            { atMs: 3500, note: 'C', rhythm: 'negra' },
            { atMs: 4000, note: 'D', rhythm: 'corchea' },
            { atMs: 4250, note: 'E', rhythm: 'corchea' },
            { atMs: 4750, note: 'G', rhythm: 'negra' },
            { atMs: 5250, note: 'A', rhythm: 'corchea' },
            { atMs: 5500, note: 'G', rhythm: 'corchea' },
            { atMs: 6000, note: 'F', rhythm: 'negra' },
            { atMs: 6500, note: 'E', rhythm: 'corchea' },
            { atMs: 6750, note: 'D', rhythm: 'corchea' },
            { atMs: 7000, note: 'C', rhythm: 'corchea' },
            { atMs: 7500, note: 'D', rhythm: 'negra' },
            { atMs: 8000, note: 'E', rhythm: 'negra' },
            { atMs: 8500, note: 'C', rhythm: 'redonda' }
        ]
    },
    9: {
        name: 'Nivell 9 - Roda de dansa',
        songUrl: null,
        loopAudio: false,
        notes: [
            { atMs: 3500, note: 'A', rhythm: 'negra' },
            { atMs: 4000, note: 'C', rhythm: 'corchea' },
            { atMs: 4250, note: 'E', rhythm: 'corchea' },
            { atMs: 4500, note: 'G', rhythm: 'corchea' },
            { atMs: 5000, note: 'F', rhythm: 'negra' },
            { atMs: 5500, note: 'E', rhythm: 'corchea' },
            { atMs: 5750, note: 'D', rhythm: 'corchea' },
            { atMs: 6250, note: 'C', rhythm: 'negra' },
            { atMs: 6750, note: 'B', rhythm: 'corchea' },
            { atMs: 7000, note: 'C', rhythm: 'corchea' },
            { atMs: 7250, note: 'D', rhythm: 'corchea' },
            { atMs: 7750, note: 'E', rhythm: 'negra' },
            { atMs: 8250, note: 'G', rhythm: 'corchea' },
            { atMs: 8500, note: 'F', rhythm: 'corchea' },
            { atMs: 9000, note: 'E', rhythm: 'negra' },
            { atMs: 9500, note: 'C', rhythm: 'redonda' }
        ]
    }
};

export function getSelectedLevel(levelId) {
    const level = levelCharts[levelId];

    if (!level) {
        throw new Error(`No existeix cap mapa per al nivell "${levelId}".`);
    }

    if (!Array.isArray(level.notes) || level.notes.length === 0) {
        throw new Error(`El mapa "${level.name}" ha de tenir almenys una nota.`);
    }

    const availableNotes = Object.values(notesByKey);
    let previousTime = noteTravelDuration - 1;

    const notes = level.notes.map((chartNote, index) => {
        const note = availableNotes.find((availableNote) => availableNote.note === chartNote.note);
        const rhythm = rhythmTypes.find((availableRhythm) => availableRhythm.name === chartNote.rhythm);

        if (!Number.isFinite(chartNote.atMs) || chartNote.atMs <= previousTime) {
            throw new Error(`La nota ${index + 1} del mapa "${level.name}" necessita un atMs creixent i superior a ${noteTravelDuration - 1}.`);
        }

        if (!note) {
            throw new Error(`La nota ${index + 1} del mapa "${level.name}" ha d'utilitzar una lletra entre A i G.`);
        }

        if (!rhythm) {
            throw new Error(`El ritme de la nota ${index + 1} del mapa "${level.name}" no és vàlid.`);
        }

        previousTime = chartNote.atMs;

        return { atMs: chartNote.atMs, note, rhythm };
    });

    return { ...level, notes };
}

