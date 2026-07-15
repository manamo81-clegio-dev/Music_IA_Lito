/**
 * Sequencer — Drum Machine e Piano Roll
 * Sequenciador de 16 passos com síntese de áudio
 */

class Sequencer {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
        this.isPlaying = false;
        this.currentStep = 0;
        this.bpm = 120;
        this.intervalId = null;

        // Drum patterns: 6 instruments x 16 steps
        this.drumPattern = Array(6).fill(null).map(() => Array(16).fill(false));

        // Melody: array de notas {note, start, duration, velocity}
        this.melody = [];

        // Drum instrument map
        this.drumSounds = ['kick', 'snare', 'hihat', 'clap', 'tom', 'crash'];
    }

    toggleStep(instrument, step) {
        this.drumPattern[instrument][step] = !this.drumPattern[instrument][step];
    }

    play(bpm) {
        if (this.isPlaying) return;

        this.bpm = bpm || 120;
        this.isPlaying = true;
        this.currentStep = 0;

        const stepTime = (60 / this.bpm) / 4; // 16th notes

        this.intervalId = setInterval(() => {
            this.playStep(this.currentStep);
            this.highlightStep(this.currentStep);
            this.currentStep = (this.currentStep + 1) % 16;
        }, stepTime * 1000);

        console.log(`▶️ Sequenciador a tocar a ${this.bpm} BPM`);
    }

    stop() {
        this.isPlaying = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.currentStep = 0;
        this.clearHighlights();
        console.log('⏹️ Sequenciador parado');
    }

    playStep(step) {
        const engine = this.audioEngine;
        const when = engine.getCurrentTime();

        // Play drum sounds
        this.drumPattern.forEach((pattern, instrument) => {
            if (pattern[step]) {
                const sound = this.drumSounds[instrument];
                switch(sound) {
                    case 'kick': engine.playKick(when); break;
                    case 'snare': engine.playSnare(when); break;
                    case 'hihat': engine.playHiHat(when); break;
                    case 'clap': engine.playClap(when); break;
                    case 'tom': engine.playTone(100, 0.3, 'sine', when); break;
                    case 'crash': engine.playHiHat(when, true); break;
                }
            }
        });

        // Play melody notes that start at this step
        const stepStart = step / 4; // In beats
        this.melody.forEach(note => {
            if (Math.abs(note.start - stepStart) < 0.1) {
                const freq = this.noteToFrequency(note.note);
                engine.playTone(freq, note.duration, 'sine', when);
            }
        });
    }

    highlightStep(step) {
        // Remove previous highlights
        document.querySelectorAll('.seq-cell.playing').forEach(c => c.classList.remove('playing'));

        // Highlight current step
        document.querySelectorAll(`.seq-cell[data-col="${step}"]`).forEach(c => c.classList.add('playing'));
    }

    clearHighlights() {
        document.querySelectorAll('.seq-cell.playing').forEach(c => c.classList.remove('playing'));
    }

    // ===== MELODY =====
    noteToFrequency(note) {
        const notes = {
            'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
            'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
            'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88
        };

        // Parse note like "C4" or "A#3"
        const match = note.match(/^([A-G]#?)(\d)$/);
        if (!match) return 440;

        const noteName = match[1];
        const octave = parseInt(match[2]);
        const baseFreq = notes[noteName] || 440;

        return baseFreq * Math.pow(2, octave - 4);
    }

    loadMelody(melody) {
        this.melody = melody.notes || melody;
        console.log('🎹 Melodia carregada:', this.melody.length, 'notas');
    }

    clearMelody() {
        this.melody = [];
        this.drumPattern = Array(6).fill(null).map(() => Array(16).fill(false));

        // Clear UI
        document.querySelectorAll('.seq-cell.active').forEach(c => c.classList.remove('active'));
        console.log('🗑️ Sequenciador limpo');
    }

    loadFullTrack(track) {
        if (track.drums) {
            this.drumPattern = track.drums;
            // Update UI
            this.drumPattern.forEach((row, r) => {
                row.forEach((active, c) => {
                    const cell = document.querySelector(`.seq-cell[data-row="${r}"][data-col="${c}"]`);
                    if (cell) {
                        if (active) cell.classList.add('active');
                        else cell.classList.remove('active');
                    }
                });
            });
        }
        if (track.melody) {
            this.melody = track.melody;
        }
    }

    // ===== STATE =====
    getState() {
        return {
            drumPattern: this.drumPattern,
            melody: this.melody,
            bpm: this.bpm
        };
    }

    setState(state) {
        if (state.drumPattern) this.drumPattern = state.drumPattern;
        if (state.melody) this.melody = state.melody;
        if (state.bpm) this.bpm = state.bpm;

        // Update UI
        this.drumPattern.forEach((row, r) => {
            row.forEach((active, c) => {
                const cell = document.querySelector(`.seq-cell[data-row="${r}"][data-col="${c}"]`);
                if (cell) {
                    if (active) cell.classList.add('active');
                    else cell.classList.remove('active');
                }
            });
        });
    }

    // ===== EXPORT =====
    exportMidi() {
        // Geração simples de ficheiro MIDI (formato binário)
        // Nota: Implementação simplificada — numa versão completa usaria uma biblioteca como Tone.js

        const midiData = this.generateMidiData();
        const blob = new Blob([midiData], { type: 'audio/midi' });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `melodia_${Date.now()}.mid`;
        a.click();
        URL.revokeObjectURL(url);

        console.log('📥 MIDI exportado');
    }

    generateMidiData() {
        // Header chunk
        const header = new Uint8Array([
            0x4D, 0x54, 0x68, 0x64, // MThd
            0x00, 0x00, 0x00, 0x06, // Length
            0x00, 0x01, // Format 1
            0x00, 0x02, // 2 tracks
            0x00, 0x60  // 96 ticks per quarter
        ]);

        // Simplified — retorna header como placeholder
        // Num app real, usaríamos uma biblioteca MIDI completa
        return header;
    }

    async renderToWav() {
        // Renderiza o sequenciador para um buffer de áudio
        const duration = 30; // 30 segundos
        const sampleRate = 48000;
        const offlineCtx = new OfflineAudioContext(2, sampleRate * duration, sampleRate);

        // Criar uma cadeia simples no offline context
        const masterGain = offlineCtx.createGain();
        masterGain.gain.value = 0.5;
        masterGain.connect(offlineCtx.destination);

        // Reproduzir a sequência
        const stepTime = (60 / this.bpm) / 4;
        const totalSteps = Math.min(16 * 4, Math.floor(duration / stepTime)); // 4 bars

        for (let step = 0; step < totalSteps; step++) {
            const when = step * stepTime;

            // Drums
            this.drumPattern.forEach((pattern, instrument) => {
                if (pattern[step % 16]) {
                    const sound = this.drumSounds[instrument];
                    this.playDrumOffline(offlineCtx, sound, when, masterGain);
                }
            });

            // Melody
            const stepStart = (step % 16) / 4;
            this.melody.forEach(note => {
                if (Math.abs(note.start - stepStart) < 0.1) {
                    this.playNoteOffline(offlineCtx, note, when, masterGain);
                }
            });
        }

        const renderedBuffer = await offlineCtx.startRendering();
        return this.bufferToWav(renderedBuffer);
    }

    playDrumOffline(ctx, sound, when, destination) {
        // Simplified offline drum synthesis
        if (sound === 'kick') {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.setValueAtTime(150, when);
            osc.frequency.exponentialRampToValueAtTime(0.01, when + 0.5);
            gain.gain.setValueAtTime(1, when);
            gain.gain.exponentialRampToValueAtTime(0.001, when + 0.5);
            osc.connect(gain);
            gain.connect(destination);
            osc.start(when);
            osc.stop(when + 0.5);
        }
        // Outros sons simplificados...
    }

    playNoteOffline(ctx, note, when, destination) {
        const freq = this.noteToFrequency(note.note);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(0.3, when);
        gain.gain.exponentialRampToValueAtTime(0.001, when + note.duration);

        osc.connect(gain);
        gain.connect(destination);

        osc.start(when);
        osc.stop(when + note.duration);
    }

    bufferToWav(buffer) {
        const numChannels = buffer.numberOfChannels;
        const sampleRate = buffer.sampleRate;
        const format = 1; // PCM
        const bitDepth = 16;

        const bytesPerSample = bitDepth / 8;
        const blockAlign = numChannels * bytesPerSample;

        const dataLength = buffer.length * blockAlign;
        const headerLength = 44;
        const totalLength = headerLength + dataLength;

        const arrayBuffer = new ArrayBuffer(totalLength);
        const view = new DataView(arrayBuffer);

        // WAV Header
        this.writeString(view, 0, 'RIFF');
        view.setUint32(4, totalLength - 8, true);
        this.writeString(view, 8, 'WAVE');
        this.writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, format, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * blockAlign, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitDepth, true);
        this.writeString(view, 36, 'data');
        view.setUint32(40, dataLength, true);

        // Write interleaved data
        const offset = 44;
        const channels = [];
        for (let i = 0; i < numChannels; i++) {
            channels.push(buffer.getChannelData(i));
        }

        let index = 0;
        for (let i = 0; i < buffer.length; i++) {
            for (let channel = 0; channel < numChannels; channel++) {
                const sample = Math.max(-1, Math.min(1, channels[channel][i]));
                view.setInt16(offset + index, sample * 0x7FFF, true);
                index += 2;
            }
        }

        return new Blob([arrayBuffer], { type: 'audio/wav' });
    }

    writeString(view, offset, string) {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    }
}
