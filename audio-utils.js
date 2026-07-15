/**
 * AudioUtils — Funções utilitárias para processamento de áudio
 */

class AudioUtils {
    // ===== ANÁLISE ESPECTRAL =====
    static getFrequencyData(analyser) {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        return dataArray;
    }

    static getWaveformData(analyser) {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteTimeDomainData(dataArray);
        return dataArray;
    }

    // ===== FFT =====
    static fft(real, imag) {
        const n = real.length;
        if (n <= 1) return;

        const half = n / 2;
        const evenReal = new Float32Array(half);
        const evenImag = new Float32Array(half);
        const oddReal = new Float32Array(half);
        const oddImag = new Float32Array(half);

        for (let i = 0; i < half; i++) {
            evenReal[i] = real[i * 2];
            evenImag[i] = imag[i * 2];
            oddReal[i] = real[i * 2 + 1];
            oddImag[i] = imag[i * 2 + 1];
        }

        this.fft(evenReal, evenImag);
        this.fft(oddReal, oddImag);

        for (let k = 0; k < half; k++) {
            const angle = -2 * Math.PI * k / n;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            const tReal = cos * oddReal[k] - sin * oddImag[k];
            const tImag = sin * oddReal[k] + cos * oddImag[k];

            real[k] = evenReal[k] + tReal;
            imag[k] = evenImag[k] + tImag;
            real[k + half] = evenReal[k] - tReal;
            imag[k + half] = evenImag[k] - tImag;
        }
    }

    // ===== DETEÇÃO DE PITCH (YIN simplificado) =====
    static detectPitchYIN(buffer, sampleRate) {
        const threshold = 0.1;
        const bufferSize = buffer.length;
        const yinBuffer = new Float32Array(bufferSize / 2);

        // Diferença
        for (let tau = 1; tau < bufferSize / 2; tau++) {
            let sum = 0;
            for (let i = 0; i < bufferSize / 2; i++) {
                const diff = buffer[i] - buffer[i + tau];
                sum += diff * diff;
            }
            yinBuffer[tau] = sum;
        }

        // Normalização cumulativa
        let runningSum = 0;
        yinBuffer[0] = 1;
        for (let tau = 1; tau < bufferSize / 2; tau++) {
            runningSum += yinBuffer[tau];
            yinBuffer[tau] *= tau / runningSum;
        }

        // Encontrar mínimo abaixo do threshold
        let tauEstimate = -1;
        for (let tau = 2; tau < bufferSize / 2; tau++) {
            if (yinBuffer[tau] < threshold) {
                while (tau + 1 < bufferSize / 2 && yinBuffer[tau + 1] < yinBuffer[tau]) {
                    tau++;
                }
                tauEstimate = tau;
                break;
            }
        }

        if (tauEstimate === -1) return -1;

        // Interpolação parabólica
        const betterTau = this.parabolicInterpolation(yinBuffer, tauEstimate);
        return sampleRate / betterTau;
    }

    static parabolicInterpolation(buffer, tau) {
        const alpha = buffer[tau - 1];
        const beta = buffer[tau];
        const gamma = buffer[tau + 1];
        const p = 0.5 * (alpha - gamma) / (alpha - 2 * beta + gamma);
        return tau + p;
    }

    // ===== CONVERSÃO DE FORMATOS =====
    static async blobToAudioBuffer(blob, audioContext) {
        const arrayBuffer = await blob.arrayBuffer();
        return await audioContext.decodeAudioData(arrayBuffer);
    }

    static audioBufferToWav(buffer) {
        const numChannels = buffer.numberOfChannels;
        const sampleRate = buffer.sampleRate;
        const format = 1;
        const bitDepth = 16;
        const bytesPerSample = bitDepth / 8;
        const blockAlign = numChannels * bytesPerSample;
        const dataLength = buffer.length * blockAlign;
        const headerLength = 44;
        const totalLength = headerLength + dataLength;

        const arrayBuffer = new ArrayBuffer(totalLength);
        const view = new DataView(arrayBuffer);

        // Header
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

        // Data
        const channels = [];
        for (let i = 0; i < numChannels; i++) {
            channels.push(buffer.getChannelData(i));
        }

        let index = 0;
        for (let i = 0; i < buffer.length; i++) {
            for (let c = 0; c < numChannels; c++) {
                const sample = Math.max(-1, Math.min(1, channels[c][i]));
                view.setInt16(44 + index, sample * 0x7FFF, true);
                index += 2;
            }
        }

        return new Blob([arrayBuffer], { type: 'audio/wav' });
    }

    static writeString(view, offset, string) {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    }

    // ===== MANIPULAÇÃO DE BUFFER =====
    static trimSilence(buffer, threshold = 0.01) {
        const data = buffer.getChannelData(0);
        let start = 0;
        let end = data.length;

        // Encontrar início
        for (let i = 0; i < data.length; i++) {
            if (Math.abs(data[i]) > threshold) {
                start = i;
                break;
            }
        }

        // Encontrar fim
        for (let i = data.length - 1; i >= 0; i--) {
            if (Math.abs(data[i]) > threshold) {
                end = i;
                break;
            }
        }

        return this.sliceBuffer(buffer, start, end);
    }

    static sliceBuffer(buffer, start, end) {
        const newLength = end - start;
        const newBuffer = new AudioBuffer({
            numberOfChannels: buffer.numberOfChannels,
            length: newLength,
            sampleRate: buffer.sampleRate
        });

        for (let c = 0; c < buffer.numberOfChannels; c++) {
            const oldData = buffer.getChannelData(c);
            const newData = newBuffer.getChannelData(c);
            for (let i = 0; i < newLength; i++) {
                newData[i] = oldData[start + i];
            }
        }

        return newBuffer;
    }

    static normalize(buffer) {
        const newBuffer = new AudioBuffer({
            numberOfChannels: buffer.numberOfChannels,
            length: buffer.length,
            sampleRate: buffer.sampleRate
        });

        for (let c = 0; c < buffer.numberOfChannels; c++) {
            const data = buffer.getChannelData(c);
            let max = 0;

            // Encontrar pico
            for (let i = 0; i < data.length; i++) {
                max = Math.max(max, Math.abs(data[i]));
            }

            // Normalizar
            const newData = newBuffer.getChannelData(c);
            const gain = max > 0 ? 0.95 / max : 1;
            for (let i = 0; i < data.length; i++) {
                newData[i] = data[i] * gain;
            }
        }

        return newBuffer;
    }

    // ===== ESCALAS E ACORDES =====
    static getScaleNotes(root, scaleType = 'major') {
        const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const intervals = {
            major: [0, 2, 4, 5, 7, 9, 11],
            minor: [0, 2, 3, 5, 7, 8, 10],
            pentatonic: [0, 2, 4, 7, 9],
            blues: [0, 3, 5, 6, 7, 10]
        };

        const rootIndex = notes.indexOf(root);
        const scale = intervals[scaleType] || intervals.major;

        return scale.map(interval => notes[(rootIndex + interval) % 12]);
    }

    static getChordNotes(root, type = 'major') {
        const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const intervals = {
            major: [0, 4, 7],
            minor: [0, 3, 7],
            diminished: [0, 3, 6],
            augmented: [0, 4, 8],
            major7: [0, 4, 7, 11],
            minor7: [0, 3, 7, 10],
            dominant7: [0, 4, 7, 10]
        };

        const rootIndex = notes.indexOf(root);
        const chord = intervals[type] || intervals.major;

        return chord.map(interval => notes[(rootIndex + interval) % 12]);
    }

    static noteToMidi(note) {
        const notes = { 'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11 };
        const match = note.match(/^([A-G]#?)(\d)$/);
        if (!match) return 60;
        return notes[match[1]] + (parseInt(match[2]) + 1) * 12;
    }

    static midiToFrequency(midi) {
        return 440 * Math.pow(2, (midi - 69) / 12);
    }

    // ===== EFEITOS =====
    static applyFade(buffer, fadeIn = 0.01, fadeOut = 0.01) {
        const newBuffer = new AudioBuffer({
            numberOfChannels: buffer.numberOfChannels,
            length: buffer.length,
            sampleRate: buffer.sampleRate
        });

        const sampleRate = buffer.sampleRate;
        const fadeInSamples = Math.floor(fadeIn * sampleRate);
        const fadeOutSamples = Math.floor(fadeOut * sampleRate);

        for (let c = 0; c < buffer.numberOfChannels; c++) {
            const data = buffer.getChannelData(c);
            const newData = newBuffer.getChannelData(c);

            for (let i = 0; i < data.length; i++) {
                let gain = 1;

                if (i < fadeInSamples) {
                    gain = i / fadeInSamples;
                } else if (i > data.length - fadeOutSamples) {
                    gain = (data.length - i) / fadeOutSamples;
                }

                newData[i] = data[i] * gain;
            }
        }

        return newBuffer;
    }
}
