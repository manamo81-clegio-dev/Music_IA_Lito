/**
 * AudioEngine — Motor de áudio baseado em Web Audio API
 * Processamento de áudio em tempo real com efeitos
 */

class AudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.analyser = null;
        this.compressor = null;
        this.reverb = null;
        this.delay = null;
        this.convolver = null;
    }

    async init() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext({
            sampleRate: 48000,
            latencyHint: 'interactive'
        });

        // Master chain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.8;

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -24;
        this.compressor.knee.value = 30;
        this.compressor.ratio.value = 12;
        this.compressor.attack.value = 0.003;
        this.compressor.release.value = 0.25;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.analyser.smoothingTimeConstant = 0.8;

        // Efeitos
        this.reverb = this.ctx.createConvolver();
        this.delay = this.ctx.createDelay(5.0);
        this.delay.delayTime.value = 0.3;

        // Criar impulse response para reverb
        await this.createReverbIR();

        // Chain: source -> effects -> compressor -> analyser -> master -> destination
        this.compressor.connect(this.analyser);
        this.analyser.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        console.log('🔊 AudioEngine inicializado');
    }

    async createReverbIR() {
        // Criar impulse response sintética para reverb
        const sampleRate = this.ctx.sampleRate;
        const length = sampleRate * 2; // 2 segundos
        const impulse = this.ctx.createBuffer(2, length, sampleRate);

        for (let channel = 0; channel < 2; channel++) {
            const data = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                const decay = Math.pow(1 - i / length, 2);
                data[i] = (Math.random() * 2 - 1) * decay * 0.5;
            }
        }

        this.reverb.buffer = impulse;
    }

    getContext() {
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return this.ctx;
    }

    createSource(buffer) {
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        return source;
    }

    playBuffer(buffer, when = 0) {
        const ctx = this.getContext();
        const source = this.createSource(buffer);
        source.connect(this.compressor);
        source.start(ctx.currentTime + when);
        return source;
    }

    async decodeAudioData(blob) {
        const arrayBuffer = await blob.arrayBuffer();
        return await this.ctx.decodeAudioData(arrayBuffer);
    }

    // ===== EFEITOS =====
    createReverbNode(amount = 0.3) {
        const ctx = this.getContext();
        const input = ctx.createGain();
        const dry = ctx.createGain();
        const wet = ctx.createGain();
        const output = ctx.createGain();

        dry.gain.value = 1 - amount;
        wet.gain.value = amount;

        input.connect(dry);
        input.connect(wet);
        wet.connect(this.reverb);
        this.reverb.connect(output);
        dry.connect(output);

        return { input, output };
    }

    createDelayNode(delayTime = 0.3, feedback = 0.4) {
        const ctx = this.getContext();
        const input = ctx.createGain();
        const feedbackGain = ctx.createGain();
        const output = ctx.createGain();
        const delay = ctx.createDelay(5.0);

        delay.delayTime.value = delayTime;
        feedbackGain.gain.value = feedback;

        input.connect(delay);
        input.connect(output);
        delay.connect(feedbackGain);
        feedbackGain.connect(delay);
        delay.connect(output);

        return { input, output, delay, feedbackGain };
    }

    createPitchShifter(semitones = 0) {
        // Pitch shift simples usando playbackRate (afeta duração)
        // Para pitch shift sem afetar duração, seria necessário Phase Vocoder
        const ctx = this.getContext();
        const ratio = Math.pow(2, semitones / 12);

        return { pitchRatio: ratio };
    }

    // ===== SÍNTESE =====
    createOscillator(type = 'sine', frequency = 440) {
        const ctx = this.getContext();
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = frequency;
        return osc;
    }

    playTone(frequency, duration, type = 'sine', when = 0) {
        const ctx = this.getContext();
        const osc = this.createOscillator(type, frequency);
        const gain = ctx.createGain();

        gain.gain.setValueAtTime(0.3, ctx.currentTime + when);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + duration);

        osc.connect(gain);
        gain.connect(this.compressor);

        osc.start(ctx.currentTime + when);
        osc.stop(ctx.currentTime + when + duration);

        return osc;
    }

    // ===== DRUMS =====
    playKick(when = 0) {
        const ctx = this.getContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.frequency.setValueAtTime(150, ctx.currentTime + when);
        osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + when + 0.5);

        gain.gain.setValueAtTime(1, ctx.currentTime + when);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + 0.5);

        osc.connect(gain);
        gain.connect(this.compressor);

        osc.start(ctx.currentTime + when);
        osc.stop(ctx.currentTime + when + 0.5);
    }

    playSnare(when = 0) {
        const ctx = this.getContext();

        // Noise
        const bufferSize = ctx.sampleRate * 0.2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'highpass';
        noiseFilter.frequency.value = 1000;

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.7, ctx.currentTime + when);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + 0.2);

        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.compressor);

        // Tone
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = 180;

        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(0.5, ctx.currentTime + when);
        oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + 0.1);

        osc.connect(oscGain);
        oscGain.connect(this.compressor);

        noise.start(ctx.currentTime + when);
        osc.start(ctx.currentTime + when);
        noise.stop(ctx.currentTime + when + 0.2);
        osc.stop(ctx.currentTime + when + 0.1);
    }

    playHiHat(when = 0, open = false) {
        const ctx = this.getContext();
        const bufferSize = ctx.sampleRate * (open ? 0.3 : 0.05);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 7000;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4, ctx.currentTime + when);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + (open ? 0.3 : 0.05));

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.compressor);

        noise.start(ctx.currentTime + when);
        noise.stop(ctx.currentTime + when + (open ? 0.3 : 0.05));
    }

    playClap(when = 0) {
        const ctx = this.getContext();
        const bufferSize = ctx.sampleRate * 0.2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1500;
        filter.Q.value = 1;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, ctx.currentTime + when);
        gain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + when + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + 0.15);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.compressor);

        noise.start(ctx.currentTime + when);
        noise.stop(ctx.currentTime + when + 0.15);
    }

    // ===== MASTER =====
    setMasterVolume(value) {
        this.masterGain.gain.value = value;
    }

    getAnalyser() {
        return this.analyser;
    }

    getCurrentTime() {
        return this.ctx.currentTime;
    }

    // ===== EXPORT =====
    async renderToBuffer(duration, callback) {
        // Renderiza para OfflineAudioContext
        const sampleRate = this.ctx.sampleRate;
        const offlineCtx = new OfflineAudioContext(2, sampleRate * duration, sampleRate);

        // Aqui seria necessário recriar toda a cadeia no offline context
        // Simplificado para demonstração

        // Executar callback que adiciona sons ao offline context
        await callback(offlineCtx);

        return await offlineCtx.startRendering();
    }
}
