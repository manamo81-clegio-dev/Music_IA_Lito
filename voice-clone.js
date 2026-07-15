/**
 * VoiceClone — Clonagem de voz usando técnicas de processamento de áudio
 * Implementação leve para browser (sem dependência de modelos pesados)
 * 
 * NOTA: Para voice clone real com qualidade profissional, seria necessário:
 * 1. Carregar modelo RVC/SoVITS via ONNX Runtime Web
 * 2. Ou usar API de serviço cloud (não compatível com offline)
 * 
 * Esta implementação usa técnicas de processamento de áudio + placeholder
 * para estrutura que pode ser expandida com modelos reais.
 */

class VoiceClone {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
        this.voiceFeatures = null;
        this.isModelLoaded = false;
    }

    /**
     * Extrai features da voz (pitch, timbre, formantes)
     * Usa análise espectral simples como base
     */
    async extractFeatures(audioBuffer) {
        const sampleRate = audioBuffer.sampleRate;
        const data = audioBuffer.getChannelData(0);

        // Análise de pitch médio
        const pitch = AudioUtils.detectPitchYIN(data.slice(0, Math.min(data.length, 4096)), sampleRate);

        // Espectro médio (timbre)
        const fftSize = 2048;
        const hopSize = 512;
        const numFrames = Math.floor((data.length - fftSize) / hopSize);
        const spectrum = new Float32Array(fftSize / 2);

        for (let f = 0; f < numFrames; f++) {
            const frame = data.slice(f * hopSize, f * hopSize + fftSize);
            const windowed = this.applyHannWindow(frame);
            const real = new Float32Array(fftSize);
            const imag = new Float32Array(fftSize);

            for (let i = 0; i < fftSize; i++) {
                real[i] = windowed[i];
            }

            // FFT
            this.fft(real, imag);

            // Magnitude
            for (let i = 0; i < fftSize / 2; i++) {
                spectrum[i] += Math.sqrt(real[i] * real[i] + imag[i] * imag[i]);
            }
        }

        // Normalizar espectro
        for (let i = 0; i < spectrum.length; i++) {
            spectrum[i] /= numFrames;
        }

        return {
            pitch: pitch,
            spectrum: spectrum,
            sampleRate: sampleRate,
            duration: audioBuffer.duration
        };
    }

    /**
     * Treina o modelo de voz com amostras
     * Na implementação real, isto treinaria um modelo neural
     * Aqui fazemos análise estatística das features
     */
    async train(samples, onProgress) {
        onProgress && onProgress(10, 'A carregar amostras...');

        const features = [];

        for (let i = 0; i < samples.length; i++) {
            const sample = samples[i];
            const buffer = await this.audioEngine.decodeAudioData(sample.blob);

            // Normalizar e trim silence
            const normalized = AudioUtils.normalize(buffer);
            const trimmed = AudioUtils.trimSilence(normalized, 0.02);

            onProgress && onProgress(20 + (i / samples.length) * 40, `A analisar amostra ${i + 1}/${samples.length}...`);

            const feature = await this.extractFeatures(trimmed);
            features.push(feature);
        }

        onProgress && onProgress(70, 'A calcular médias...');

        // Calcular features médias
        const avgPitch = features.reduce((sum, f) => sum + f.pitch, 0) / features.length;
        const avgSpectrum = new Float32Array(features[0].spectrum.length);

        for (let i = 0; i < avgSpectrum.length; i++) {
            avgSpectrum[i] = features.reduce((sum, f) => sum + f.spectrum[i], 0) / features.length;
        }

        onProgress && onProgress(90, 'A finalizar modelo...');

        this.voiceFeatures = {
            pitch: avgPitch,
            spectrum: avgSpectrum,
            sampleRate: features[0].sampleRate,
            numSamples: samples.length
        };

        this.isModelLoaded = true;

        onProgress && onProgress(100, 'Modelo treinado com sucesso!');

        return this.voiceFeatures;
    }

    /**
     * Síntese de voz com o modelo treinado
     * Placeholder — numa implementação real usaria:
     * - Tacotron2/FastSpeech para geração de mel-spectrogram
     * - HiFi-GAN/Parallel WaveGAN para vocoder
     * - RVC para transferência de timbre
     */
    async synthesize(text, voiceModel) {
        if (!voiceModel) {
            throw new Error('Modelo de voz não treinado');
        }

        // NOTA: Síntese de voz real requer modelos pesados (TTS)
        // Para uma demo funcional no browser, vamos criar uma melodia
        // que reflete as características da voz treinada

        const ctx = this.audioEngine.getContext();
        const duration = Math.max(2, text.length * 0.15); // ~150ms por caractere
        const sampleRate = ctx.sampleRate;
        const numSamples = Math.floor(duration * sampleRate);

        const buffer = new AudioBuffer({
            numberOfChannels: 1,
            length: numSamples,
            sampleRate: sampleRate
        });

        const data = buffer.getChannelData(0);
        const baseFreq = voiceModel.pitch > 0 ? voiceModel.pitch : 200;

        // Gerar som que simula voz sintetizada
        // Usa pitch da voz + ruído filtrado pelo espectro
        for (let i = 0; i < numSamples; i++) {
            const t = i / sampleRate;

            // Fundamental + harmónicos
            let sample = 0;
            for (let h = 1; h <= 8; h++) {
                const freq = baseFreq * h;
                const amp = 1 / h * (1 + 0.3 * Math.sin(2 * Math.PI * 5 * t)); // Vibrato
                sample += Math.sin(2 * Math.PI * freq * t) * amp;
            }

            // Ruído para simular sibilantes
            const noise = (Math.random() * 2 - 1) * 0.1;

            // Envelope ADSR simples
            const env = this.getEnvelope(t, duration);

            data[i] = (sample * 0.3 + noise) * env;
        }

        // Aplicar fade e normalizar
        const faded = AudioUtils.applyFade(buffer, 0.05, 0.1);
        return AudioUtils.normalize(faded);
    }

    getEnvelope(t, duration) {
        const attack = 0.05;
        const decay = 0.1;
        const sustain = 0.7;
        const release = 0.2;

        if (t < attack) {
            return t / attack;
        } else if (t < attack + decay) {
            return 1 - (1 - sustain) * ((t - attack) / decay);
        } else if (t < duration - release) {
            return sustain;
        } else {
            return sustain * ((duration - t) / release);
        }
    }

    // ===== UTILITÁRIOS FFT =====
    applyHannWindow(frame) {
        const windowed = new Float32Array(frame.length);
        for (let i = 0; i < frame.length; i++) {
            const w = 0.5 * (1 - Math.cos(2 * Math.PI * i / (frame.length - 1)));
            windowed[i] = frame[i] * w;
        }
        return windowed;
    }

    fft(real, imag) {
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
}
