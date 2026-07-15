/**
 * TimbreTransfer — Transforma voz em instrumentos musicais
 */

class TimbreTransfer {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
    }

    async process(audioBuffer, instrument) {
        const sampleRate = audioBuffer.sampleRate;
        const data = audioBuffer.getChannelData(0);
        const numSamples = data.length;

        const newBuffer = new AudioBuffer({
            numberOfChannels: 1,
            length: numSamples,
            sampleRate: sampleRate
        });

        const output = newBuffer.getChannelData(0);

        const configs = {
            guitar: { harmonics: [1, 2, 3, 4, 5], filterFreq: 800, filterQ: 5, attack: 0.01, decay: 0.3 },
            piano: { harmonics: [1, 2, 3, 4, 5, 6], filterFreq: 2000, filterQ: 2, attack: 0.005, decay: 0.5 },
            synth: { harmonics: [1, 2, 4, 8], filterFreq: 1200, filterQ: 8, attack: 0.05, decay: 0.4 },
            violin: { harmonics: [1, 2, 3, 4], filterFreq: 1500, filterQ: 3, attack: 0.1, decay: 0.6 },
            flute: { harmonics: [1, 2, 3], filterFreq: 2500, filterQ: 4, attack: 0.08, decay: 0.3 }
        };

        const config = configs[instrument] || configs.guitar;
        const frameSize = 2048;
        const hopSize = 512;
        const numFrames = Math.floor((numSamples - frameSize) / hopSize);

        for (let f = 0; f < numFrames; f++) {
            const start = f * hopSize;
            const frame = data.slice(start, start + frameSize);
            const pitch = AudioUtils.detectPitchYIN(frame, sampleRate);

            if (pitch > 0) {
                for (let i = 0; i < hopSize && start + i < numSamples; i++) {
                    const t = i / sampleRate;
                    let sample = 0;
                    for (let h = 0; h < config.harmonics.length; h++) {
                        const freq = pitch * config.harmonics[h];
                        const amp = Math.pow(0.7, h);
                        sample += Math.sin(2 * Math.PI * freq * t) * amp;
                    }
                    const env = Math.exp(-t / config.decay);
                    sample *= env;
                    const fadeIn = i < 64 ? i / 64 : 1;
                    const fadeOut = i > hopSize - 64 ? (hopSize - i) / 64 : 1;
                    output[start + i] += sample * fadeIn * fadeOut * 0.3;
                }
            }
        }

        return newBuffer;
    }
}
