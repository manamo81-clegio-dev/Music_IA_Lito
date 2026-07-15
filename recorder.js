/**
 * VoiceRecorder — Gravação de voz com Web Audio API + MediaRecorder
 */

class VoiceRecorder {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
        this.mediaRecorder = null;
        this.stream = null;
        this.chunks = [];
        this.analyser = null;
        this.source = null;
    }

    async start() {
        const ctx = this.audioEngine.getContext();

        // Obter stream do microfone
        this.stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                sampleRate: 48000,
                channelCount: 1,
                echoCancellation: false,
                noiseSuppression: false,
                autoGainControl: false
            }
        });

        // Analyser para visualização
        this.source = ctx.createMediaStreamSource(this.stream);
        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.source.connect(this.analyser);

        // MediaRecorder para capturar áudio
        this.mediaRecorder = new MediaRecorder(this.stream, {
            mimeType: this.getSupportedMimeType()
        });

        this.chunks = [];

        this.mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                this.chunks.push(e.data);
            }
        };

        this.mediaRecorder.start(100); // Collect every 100ms

        console.log('🎤 Gravação iniciada');
    }

    async stop() {
        return new Promise((resolve) => {
            this.mediaRecorder.onstop = () => {
                const blob = new Blob(this.chunks, { type: 'audio/webm' });

                // Parar stream
                this.stream.getTracks().forEach(track => track.stop());

                // Desconectar analyser
                if (this.source) {
                    this.source.disconnect();
                }

                console.log('🎤 Gravação parada');
                resolve(blob);
            };

            this.mediaRecorder.stop();
        });
    }

    getAnalyser() {
        return this.analyser;
    }

    getSupportedMimeType() {
        const types = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/ogg;codecs=opus',
            'audio/mp4',
            'audio/wav'
        ];

        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }

        return '';
    }
}
