/**
 * MelodyGenerator — Gera melodias e acordes
 */

class MelodyGenerator {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
    }

    async generate(options) {
        const { style, mood, key, bars = 8 } = options;
        const scaleType = this.getScaleForMood(mood);
        const scaleNotes = AudioUtils.getScaleNotes(key, scaleType);

        const notes = [];
        const beatsPerBar = 4;
        const totalBeats = bars * beatsPerBar;
        const rhythmPattern = this.getRhythmPattern(style, totalBeats);

        let currentNote = 0;
        for (let beat = 0; beat < totalBeats; beat++) {
            if (rhythmPattern[beat]) {
                const noteIndex = this.chooseNoteIndex(currentNote, style, mood);
                const noteName = scaleNotes[noteIndex % scaleNotes.length];
                const octave = 4 + Math.floor(noteIndex / scaleNotes.length);
                notes.push({
                    note: `${noteName}${octave}`,
                    start: beat,
                    duration: this.getNoteDuration(style, beat),
                    velocity: this.getVelocity(mood, beat)
                });
                currentNote = noteIndex;
            }
        }
        return { notes, style, key, mood };
    }

    getScaleForMood(mood) {
        const scales = { happy: 'major', sad: 'minor', energetic: 'pentatonic', calm: 'major', mysterious: 'minor' };
        return scales[mood] || 'major';
    }

    getRhythmPattern(style, totalBeats) {
        const patterns = {
            pop: [1,0,1,0, 1,1,0,1, 1,0,1,0, 1,1,1,1],
            jazz: [1,0,0,1, 0,1,0,0, 1,0,1,0, 0,1,0,1],
            electronic: [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
            classical: [1,0,0,0, 1,0,1,0, 1,0,0,1, 0,1,0,1],
            lofi: [1,0,1,0, 0,1,0,0, 1,0,0,1, 0,0,1,0],
            rock: [1,0,1,1, 0,1,0,1, 1,0,1,0, 1,1,0,1]
        };
        const basePattern = patterns[style] || patterns.pop;
        const pattern = [];
        for (let i = 0; i < totalBeats; i++) {
            pattern.push(basePattern[i % basePattern.length]);
        }
        return pattern;
    }

    chooseNoteIndex(prevIndex, style, mood) {
        const jumps = {
            pop: [-2, -1, 0, 1, 2],
            jazz: [-3, -2, -1, 0, 1, 2, 3],
            electronic: [-1, 0, 1],
            classical: [-2, -1, 1, 2],
            lofi: [-1, 0, 1],
            rock: [-2, -1, 0, 1, 2, 3]
        };
        const possibleJumps = jumps[style] || jumps.pop;
        const jump = possibleJumps[Math.floor(Math.random() * possibleJumps.length)];
        return Math.max(0, prevIndex + jump);
    }

    getNoteDuration(style, beat) {
        const durations = { pop: 0.5, jazz: 0.75, electronic: 0.25, classical: 1.0, lofi: 1.0, rock: 0.5 };
        return durations[style] || 0.5;
    }

    getVelocity(mood, beat) {
        const base = { happy: 0.8, sad: 0.5, energetic: 0.9, calm: 0.4, mysterious: 0.6 };
        const variation = (Math.random() - 0.5) * 0.2;
        return Math.max(0.1, Math.min(1, (base[mood] || 0.7) + variation));
    }

    async generateFullTrack(options) {
        const melody = await this.generate(options);
        const drumPattern = this.generateDrumPattern(options.style, 4);
        return { ...options, duration: 16, melody: melody.notes, drums: drumPattern };
    }

    generateDrumPattern(style, bars) {
        const patterns = {
            pop: [
                [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0],
                [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
                [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
                [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
                [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
                [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]
            ],
            electronic: [
                [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
                [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
                [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
                [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
                [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
                [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]
            ],
            rock: [
                [1,0,1,0, 0,0,1,0, 1,0,1,0, 0,0,1,0],
                [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
                [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
                [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
                [0,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0],
                [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0]
            ]
        };
        return patterns[style] || patterns.pop;
    }
}
