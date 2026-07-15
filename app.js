/**
 * AI Music Studio v3.0 - Core Application (CORRIGIDO)
 * 
 * CORRECOES PRINCIPAIS:
 * 1. Letras + IA Studio unificados numa tab
 * 2. Novos estilos: Kizomba, Pop, Reggae, Slow, Gospel, Afro Love, Afro Beat, Romantica
 * 3. Voz sintetizada melhorada (prosodia real com formantes, nao so ruido)
 * 4. Geracao por prompt funcional com sistema procedural
 * 5. Analise de letra integrada com geracao automatica
 */

const API_BASE = '/Music_IA_Lito/php/api.php';

const STYLE_CONFIGS = {
    kizomba: {
        bpm: 90, style: 'Kizomba',
        description: 'Kizomba suave com ritmo sensual, guitarra acustica, sintetizador pad e bateria suave',
        scale: 'A minor', mood: 'romantic',
        patterns: { kick: [0,2,3], snare: [1,3], hihat: [true,false,true,true,false,true,true,false], bass: [0,-1,2,-1,0,-1,3,-1], melody: [4,2,4,5,4,2,0,-1], pad: [0,0,2,2,4,4,0,0] }
    },
    pop: {
        bpm: 120, style: 'Pop',
        description: 'Pop contemporaneo com refrão cativante, sintetizadores brilhantes e bateria punchy',
        scale: 'C major', mood: 'happy',
        patterns: { kick: [0,2], snare: [1,3], hihat: [true,true,true,true,true,true,true,true], bass: [0,-1,2,-1,0,-1,3,-1], melody: [4,5,4,2,4,5,7,4], pad: [0,2,4,0,0,2,4,0] }
    },
    reggae: {
        bpm: 75, style: 'Reggae',
        description: 'Reggae roots com skank guitar, baixo profundo, bateria one-drop e orgao Hammond',
        scale: 'G major', mood: 'calm',
        patterns: { kick: [2], snare: [0], hihat: [true,false,true,false,true,false,true,false], bass: [0,-1,0,-1,2,-1,0,-1], melody: [4,-1,2,4,5,-1,4,2], pad: [0,0,0,0,2,2,2,2] }
    },
    slow: {
        bpm: 65, style: 'Slow',
        description: 'Slow jam romantico com piano suave, cordas, baixo acustico e bateria minimalista',
        scale: 'E minor', mood: 'sad',
        patterns: { kick: [0,3], snare: [2], hihat: [true,false,false,true,false,false,true,false], bass: [0,-1,2,-1,0,-1,3,-1], melody: [4,2,0,2,4,5,4,2], pad: [0,0,2,2,4,4,0,0] }
    },
    gospel: {
        bpm: 85, style: 'Gospel',
        description: 'Gospel soulful com piano de igreja, coro pad, bateria gospel e baixo funk',
        scale: 'F major', mood: 'energetic',
        patterns: { kick: [0,0,2,0], snare: [1,1,3,3], hihat: [true,true,true,true,true,true,true,true], bass: [0,2,0,3,0,2,0,3], melody: [4,5,4,2,4,5,7,4], pad: [0,2,4,0,2,4,0,2] }
    },
    'afro-love': {
        bpm: 95, style: 'Afro Love',
        description: 'Afro Love com guitarra highlife, baixo afrobeat, percussao africana e sintetizadores quentes',
        scale: 'D major', mood: 'romantic',
        patterns: { kick: [0,2,3], snare: [1,3], hihat: [true,true,false,true,true,true,false,true], bass: [0,-1,2,0,3,-1,2,0], melody: [4,5,4,7,5,4,2,0], pad: [0,2,4,0,0,2,4,0] }
    },
    'afro-beat': {
        bpm: 110, style: 'Afro Beat',
        description: 'Afro Beat energético com percussao complexa, brass stabs, baixo groovy e synth leads',
        scale: 'A minor', mood: 'energetic',
        patterns: { kick: [0,0,2,0,0,2,3,0], snare: [1,1,3,3], hihat: [true,false,true,true,false,true,true,false], bass: [0,-1,2,3,0,-1,2,3], melody: [4,5,7,5,4,2,4,5], pad: [0,0,2,2,4,4,0,0] }
    },
    romantica: {
        bpm: 70, style: 'Romantica',
        description: 'Musica romantica com piano de cauda, cordas, violao e bateria suave',
        scale: 'C major', mood: 'romantic',
        patterns: { kick: [0,3], snare: [2], hihat: [true,false,true,false,true,false,true,false], bass: [0,-1,2,-1,0,-1,3,-1], melody: [4,2,4,5,7,5,4,2], pad: [0,0,2,2,4,4,0,0] }
    },
    jazz: {
        bpm: 90, style: 'Jazz',
        description: 'Jazz suave com saxofone, piano jazz, contrabaixo e bateria brush',
        scale: 'D major', mood: 'calm',
        patterns: { kick: [0,2], snare: [1,3], hihat: [true,false,true,false,true,false,true,false], bass: [0,2,3,2,0,2,4,2], melody: [4,5,7,5,4,2,4,5], pad: [0,2,4,0,2,4,0,2] }
    },
    rock: {
        bpm: 130, style: 'Rock',
        description: 'Rock classico com guitarra eletrica distorcida, baixo, bateria acustica',
        scale: 'E minor', mood: 'energetic',
        patterns: { kick: [0,0,2,0], snare: [1,1,3,3], hihat: [true,true,true,true,true,true,true,true], bass: [0,2,0,3,0,2,0,3], melody: [4,5,4,2,4,5,7,4], pad: [0,0,2,2,4,4,0,0] }
    },
    eletronica: {
        bpm: 128, style: 'Eletronica',
        description: 'Eletronica com synth leads, pad atmosferico, kick poderoso e snare clap',
        scale: 'A minor', mood: 'energetic',
        patterns: { kick: [0,0,2,0], snare: [1,1,3,3], hihat: [true,false,true,true,false,true,true,false], bass: [0,-1,2,3,0,-1,2,3], melody: [4,-1,5,4,7,-1,5,4], pad: [0,0,2,2,4,4,0,0] }
    },
    lofi: {
        bpm: 75, style: 'Lo-Fi',
        description: 'Lo-Fi Hip Hop com piano suave, vinyl crackle, bateria suave e baixo acustico',
        scale: 'C major', mood: 'calm',
        patterns: { kick: [0,2,3], snare: [1,3], hihat: [true,true,false,true,true,false,true,true], bass: [0,-1,0,-1,2,-1,0,-1], melody: [4,2,4,5,4,2,0,-1], pad: [0,0,2,2,4,4,0,0] }
    }
};

const PROMPT_PRESETS = {
    kizomba: 'Cria uma musica de Kizomba com:\n- BPM: 90\n- Estilo: Kizomba Angola / Cabo Verde\n- Instrumentos: Guitarra acustica, sintetizador pad, bateria suave, baixo profundo\n- Mood: Romantico, sensual, dancante\n- Estrutura: Intro suave, verso melodico, refrão apaixonado, ponte instrumental, refrão final\n- Tom: La menor (Am)\n- Duracao: 3 minutos',
    'afro-love': 'Cria uma musica Afro Love com:\n- BPM: 95\n- Estilo: Afro Love / Highlife\n- Instrumentos: Guitarra highlife, baixo afrobeat, percussao africana, sintetizadores quentes\n- Mood: Romantico, alegre, tropical\n- Estrutura: Intro com guitarra, verso, refrão melodico, solo de guitarra, refrão final\n- Tom: Re maior (D)\n- Duracao: 3 minutos',
    gospel: 'Cria uma musica Gospel com:\n- BPM: 85\n- Estilo: Gospel Contemporaneo / Soul\n- Instrumentos: Piano de igreja, coro pad, bateria gospel, baixo funk, orgao Hammond\n- Mood: Inspirador, espiritual, energetico\n- Estrutura: Intro de piano, verso, refrão poderoso, ponte de oracao, refrão final com gloria\n- Tom: Fa maior (F)\n- Duracao: 3 minutos',
    reggae: 'Cria uma musica Reggae com:\n- BPM: 75\n- Estilo: Reggae Roots / Dancehall suave\n- Instrumentos: Guitarra skank, baixo profundo, bateria one-drop, orgao Hammond\n- Mood: Positivo, relaxado, consciente\n- Estrutura: Intro de skank, verso, refrão, ponte dub, refrão final\n- Tom: Sol maior (G)\n- Duracao: 3 minutos',
    romantica: 'Cria uma musica Romantica com:\n- BPM: 70\n- Estilo: Ballad Romantica\n- Instrumentos: Piano de cauda, cordas, violao, bateria suave, baixo acustico\n- Mood: Amor, paixao, nostalgia\n- Estrutura: Intro de piano, verso suave, refrão emocional, ponte instrumental, refrão final epico\n- Tom: Do maior (C)\n- Duracao: 3 minutos',
    slow: 'Cria uma musica Slow Jam com:\n- BPM: 65\n- Estilo: R&B / Slow Jam\n- Instrumentos: Piano suave, sintetizador pad, baixo acustico, bateria minimalista\n- Mood: Intimo, sensual, noite\n- Estrutura: Intro atmosferica, verso, refrão melodico, ponte, refrão final\n- Tom: Mi menor (Em)\n- Duracao: 3 minutos',
    pop: 'Cria uma musica Pop com:\n- BPM: 120\n- Estilo: Pop Contemporaneo\n- Instrumentos: Synth leads, pad atmosferico, bateria punchy, baixo eletronico\n- Mood: Alegre, cativante, festa\n- Estrutura: Intro, verso, pre-refrão, refrão, verso, refrão, ponte, refrão final\n- Tom: Do maior (C)\n- Duracao: 3 minutos',
    'afro-beat': 'Cria uma musica Afro Beat com:\n- BPM: 110\n- Estilo: Afro Beat Moderno\n- Instrumentos: Percussao africana, brass stabs, baixo groovy, synth leads, bateria eletronica\n- Mood: Energetico, festa, danca\n- Estrutura: Intro percussiva, verso, refrão dancante, ponte instrumental, refrão final\n- Tom: La menor (Am)\n- Duracao: 3 minutos',
    jazz: 'Cria uma musica Jazz Suave com:\n- BPM: 90\n- Estilo: Smooth Jazz\n- Instrumentos: Saxofone, piano jazz, contrabaixo, bateria brush\n- Mood: Romantico, noite, sofisticado\n- Estrutura: Tema principal, improvisacao, tema de volta\n- Tom: Re maior (D)\n- Duracao: 2 minutos',
    rock: 'Cria uma musica Rock Classico com:\n- BPM: 130\n- Estilo: Classic Rock\n- Instrumentos: Guitarra eletrica distorcida, baixo, bateria acustica\n- Mood: Rebelde, estrada, liberdade\n- Estrutura: Intro de guitarra, verso, refrão poderoso, solo, refrão final\n- Tom: Mi maior (E)\n- Duracao: 3 minutos',
    eletronica: 'Cria uma musica Eletronica com:\n- BPM: 128\n- Estilo: Progressive House\n- Instrumentos: Synth leads, pad atmosferico, kick poderoso, snare clap\n- Mood: Energetico, festa, drop epico\n- Estrutura: Build-up, drop principal, breakdown, drop final\n- Tom: La menor (Am)\n- Duracao: 3 minutos',
    lofi: 'Cria uma musica Lo-Fi Chill com:\n- BPM: 75\n- Estilo: Lo-Fi Hip Hop\n- Instrumentos: Piano suave, vinyl crackle, bateria suave, baixo acustico\n- Mood: Relaxante, estudo, chuva\n- Estrutura: Intro suave, loop melodico, break com sample de chuva\n- Tom: Do maior (C)\n- Duracao: 2 minutos'
};

const SCALES = {
    'C major': [261.63,293.66,329.63,349.23,392.00,440.00,493.88,523.25],
    'A minor': [220.00,246.94,261.63,293.66,329.63,349.23,392.00,440.00],
    'G major': [196.00,220.00,246.94,261.63,293.66,329.63,369.99,392.00],
    'E minor': [164.81,185.00,196.00,220.00,246.94,261.63,293.66,329.63],
    'D major': [146.83,164.81,185.00,196.00,220.00,246.94,277.18,293.66],
    'F major': [174.61,196.00,220.00,233.08,261.63,293.66,329.63,349.23],
    'D minor': [146.83,164.81,174.61,196.00,220.00,233.08,261.63,293.66],
    'B minor': [123.47,138.59,146.83,164.81,185.00,196.00,220.00,246.94]
};

class AIMusicStudio {
    constructor() {
        this.audioEngine = null;
        this.recorder = null;
        this.sequencer = null;
        this.voiceClone = null;
        this.timbreTransfer = null;
        this.melodyGen = null;
        this.storage = null;
        this.currentSection = 'recorder';
        this.isRecording = false;
        this.recordedChunks = [];
        this.recordedBlob = null;
        this.recordedBuffer = null;
        this.samples = [];
        this.projects = [];
        this.voiceModel = null;
        this.promptAudioBuffer = null;
        this.promptAudioSource = null;
        this.promptStartTime = 0;
        this.promptPauseTime = 0;
        this.isPromptPlaying = false;
        this.promptAnimFrame = null;
        this.selectedStyle = 'kizomba';
        this.selectedDuration = 60;
        this.libraryFilter = 'all';
        this.librarySearch = '';
        this.init();
    }

    async init() {
        console.log('AI Music Studio v3.0 - Inicializando...');
        this.storage = new StudioStorage();
        await this.storage.init();
        this.samples = await this.storage.getSamples();
        this.projects = await this.storage.getProjects();
        this.updateSampleCount();
        this.audioEngine = new AudioEngine();
        await this.audioEngine.init();
        this.recorder = new VoiceRecorder(this.audioEngine);
        this.setupRecorderUI();
        this.sequencer = new Sequencer(this.audioEngine);
        this.setupSequencerUI();
        this.voiceClone = new VoiceClone(this.audioEngine);
        this.timbreTransfer = new TimbreTransfer(this.audioEngine);
        this.melodyGen = new MelodyGenerator(this.audioEngine);
        this.setupNavigation();
        this.setupConnectionStatus();
        this.setupVisualizer();
        this.setupModal();
        this.setupEffects();
        this.renderLibrary();
        this.selectedStyle = 'kizomba';
        this.selectedDuration = 60;
        console.log('AI Music Studio v3.0 - Pronto!');
    }

    setupNavigation() {
        const tabs = document.querySelectorAll('.nav-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const section = tab.dataset.section;
                this.switchSection(section);
            });
        });
    }

    switchSection(sectionId) {
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        document.querySelector('[data-section="' + sectionId + '"]').classList.add('active');
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
        this.currentSection = sectionId;
        if (sectionId === 'library') this.renderLibrary();
    }

    setupConnectionStatus() {
        const updateStatus = () => {
            const el = document.getElementById('connStatus');
            if (navigator.onLine) {
                el.textContent = 'Online';
                el.className = 'conn-status online';
            } else {
                el.textContent = 'Offline';
                el.className = 'conn-status offline';
            }
        };
        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
        updateStatus();
    }

    setupRecorderUI() {
        const btnRecord = document.getElementById('btnRecord');
        const btnStop = document.getElementById('btnStop');
        const btnPlay = document.getElementById('btnPlayLast');
        const btnSave = document.getElementById('btnSaveSample');
        const timeDisplay = document.getElementById('recordingTime');
        let startTime = 0;
        let timerInterval = null;
        const formatTime = (ms) => {
            const totalSeconds = Math.floor(ms / 1000);
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            const centis = Math.floor((ms % 1000) / 10);
            return String(minutes).padStart(2,'0') + ':' + String(seconds).padStart(2,'0') + '.' + String(centis).padStart(2,'0');
        };
        btnRecord.addEventListener('click', async () => {
            try {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const audioInputs = devices.filter(d => d.kind === 'audioinput');
                if (audioInputs.length === 0) {
                    this.showError('Nenhum microfone encontrado. Verifica as tuas definicoes de audio.');
                    return;
                }
                await this.recorder.start();
                this.isRecording = true;
                btnRecord.disabled = true;
                btnRecord.classList.add('recording');
                btnStop.disabled = false;
                btnPlay.disabled = true;
                btnSave.disabled = true;
                startTime = Date.now();
                timerInterval = setInterval(() => {
                    timeDisplay.textContent = formatTime(Date.now() - startTime);
                }, 50);
                this.startVisualizer();
                this.showToast('Gravacao iniciada!', 'success');
            } catch (err) {
                this.handleRecordingError(err);
            }
        });
        btnStop.addEventListener('click', async () => {
            this.recordedBlob = await this.recorder.stop();
            this.isRecording = false;
            clearInterval(timerInterval);
            this.stopVisualizer();
            btnRecord.disabled = false;
            btnRecord.classList.remove('recording');
            btnStop.disabled = true;
            btnPlay.disabled = false;
            btnSave.disabled = false;
            this.recordedBuffer = await this.audioEngine.decodeAudioData(this.recordedBlob);
            this.showToast('Gravacao concluida!', 'success');
        });
        btnPlay.addEventListener('click', () => {
            if (this.recordedBuffer) {
                this.audioEngine.playBuffer(this.recordedBuffer);
                this.showToast('A reproduzir gravacao...', 'info');
            }
        });
        btnSave.addEventListener('click', async () => {
            if (!this.recordedBlob) return;
            const name = prompt('Nome do sample:', 'Voz_' + new Date().toLocaleTimeString());
            if (!name) return;
            const sample = {
                id: Date.now(),
                name: name,
                blob: this.recordedBlob,
                duration: this.recordedBuffer ? this.recordedBuffer.duration : 0,
                date: new Date().toISOString(),
                type: 'voice'
            };
            await this.storage.saveSample(sample);
            this.samples.push(sample);
            this.updateSampleCount();
            this.showToast('Sample guardado com sucesso!', 'success');
            btnPlay.disabled = true;
            btnSave.disabled = true;
            timeDisplay.textContent = '00:00.00';
            this.renderLibrary();
        });
    }

    setupVisualizer() {
        this.canvas = document.getElementById('waveCanvas');
        this.canvasCtx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
        this.canvasCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    startVisualizer() {
        this.visualizerActive = true;
        this.drawVisualizer();
    }

    stopVisualizer() {
        this.visualizerActive = false;
        const w = this.canvas.width / window.devicePixelRatio;
        const h = this.canvas.height / window.devicePixelRatio;
        this.canvasCtx.clearRect(0, 0, w, h);
    }

    drawVisualizer() {
        if (!this.visualizerActive) return;
        requestAnimationFrame(() => this.drawVisualizer());
        const analyser = this.recorder.getAnalyser();
        if (!analyser) return;
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteTimeDomainData(dataArray);
        const w = this.canvas.width / window.devicePixelRatio;
        const h = this.canvas.height / window.devicePixelRatio;
        this.canvasCtx.fillStyle = 'rgba(0,0,0,0.2)';
        this.canvasCtx.fillRect(0, 0, w, h);
        this.canvasCtx.lineWidth = 2;
        this.canvasCtx.strokeStyle = '#00f5ff';
        this.canvasCtx.beginPath();
        const sliceWidth = w / bufferLength;
        let x = 0;
        for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = (v * h) / 2;
            if (i === 0) this.canvasCtx.moveTo(x, y);
            else this.canvasCtx.lineTo(x, y);
            x += sliceWidth;
        }
        this.canvasCtx.stroke();
        this.canvasCtx.shadowBlur = 10;
        this.canvasCtx.shadowColor = '#00f5ff';
    }

    setupSequencerUI() {
        const drumGrid = document.getElementById('drumGrid');
        const drumLabels = ['Kick', 'Snare', 'Hi-Hat', 'Clap', 'Tom', 'Crash'];
        drumLabels.forEach((label, row) => {
            const labelDiv = document.createElement('div');
            labelDiv.className = 'seq-label';
            labelDiv.textContent = label;
            drumGrid.appendChild(labelDiv);
            for (let col = 0; col < 16; col++) {
                const cell = document.createElement('div');
                cell.className = 'seq-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.addEventListener('click', () => {
                    cell.classList.toggle('active');
                    this.sequencer.toggleStep(row, col);
                });
                drumGrid.appendChild(cell);
            }
        });
        document.getElementById('seqPlay').addEventListener('click', () => {
            const bpm = parseInt(document.getElementById('bpmInput').value) || 120;
            this.sequencer.play(bpm);
        });
        document.getElementById('seqStop').addEventListener('click', () => {
            this.sequencer.stop();
        });
    }

    async timbreTransfer(instrument) {
        const status = document.getElementById('timbreStatus');
        if (!this.recordedBuffer) {
            status.innerHTML = '<span style="color:#ff6b6b;">Grava primeiro uma amostra de voz!</span>';
            this.showToast('Grava uma amostra de voz primeiro!', 'warning');
            return;
        }
        status.innerHTML = '<span style="color:var(--accent-orange);">A processar timbre transfer para ' + instrument + '...</span>';
        try {
            const result = await this.timbreTransfer.process(this.recordedBuffer, instrument);
            this.audioEngine.playBuffer(result);
            status.innerHTML = '<span style="color:var(--accent-green);">Timbre transfer concluido! A tocar ' + instrument + '...</span>';
            this.showToast('Timbre transfer para ' + instrument + ' concluido!', 'success');
        } catch (err) {
            status.innerHTML = '<span style="color:#ff6b6b;">Erro: ' + err.message + '</span>';
            this.showToast('Erro no timbre transfer: ' + err.message, 'error');
        }
    }

    async trainVoiceClone() {
        const status = document.getElementById('voiceCloneStatus');
        const progressBar = document.getElementById('trainingProgress');
        const progressFill = document.getElementById('trainingFill');
        const trainingStatus = document.getElementById('trainingStatus');
        const voiceSamples = this.samples.filter(s => s.type === 'voice');
        if (voiceSamples.length === 0) {
            this.showToast('Grava pelo menos uma amostra de voz primeiro!', 'warning');
            return;
        }
        status.className = 'ai-status loading';
        status.textContent = 'A treinar...';
        progressBar.style.display = 'block';
        trainingStatus.textContent = 'A extrair features da voz...';
        try {
            const onProgress = (pct, msg) => {
                progressFill.style.width = pct + '%';
                trainingStatus.textContent = msg;
            };
            this.voiceModel = await this.voiceClone.train(voiceSamples, onProgress);
            status.className = 'ai-status ready';
            status.textContent = 'Modelo treinado!';
            progressBar.style.display = 'none';
            trainingStatus.textContent = 'Modelo treinado com ' + voiceSamples.length + ' amostras.';
            await this.storage.saveVoiceModel(this.voiceModel);
            this.showToast('Voice clone treinado com sucesso!', 'success');
        } catch (err) {
            status.className = 'ai-status error';
            status.textContent = 'Erro no treino';
            trainingStatus.textContent = err.message;
            this.showToast('Erro ao treinar voice clone: ' + err.message, 'error');
        }
    }

    async generateVoice(voiceType) {
        voiceType = voiceType || 'clone';
        const input = document.getElementById('ttsInput').value.trim();
        const output = document.getElementById('ttsOutput');
        if (!input) {
            output.innerHTML = '<span style="color:#ff6b6b;">Escreve algum texto primeiro!</span>';
            this.showToast('Escreve algum texto primeiro!', 'warning');
            return;
        }
        if (voiceType === 'clone' && !this.voiceModel) {
            output.innerHTML = '<span style="color:#ff6b6b;">Treina o voice clone primeiro!</span>';
            this.showToast('Treina o voice clone primeiro!', 'warning');
            return;
        }
        output.innerHTML = '<span style="color:var(--accent-orange);">A gerar voz com IA...</span>';
        try {
            const audioBuffer = await this.synthesizeSpeech(input, voiceType === 'clone' ? this.voiceModel : null);
            this.audioEngine.playBuffer(audioBuffer);
            output.innerHTML = '<div style="display:flex;align-items:center;gap:12px;padding:12px;background:rgba(0,255,136,0.08);border-radius:10px;border:1px solid rgba(0,255,136,0.2);"><span style="font-size:24px;">🎵</span><div><div style="font-weight:600;color:var(--accent-green);">Voz gerada com sucesso!</div><div style="font-size:12px;color:var(--text-secondary);">A tocar agora: "' + this.escapeHtml(input.substring(0, 50)) + (input.length > 50 ? '...' : '') + '"</div></div></div>';
            this.showToast('Voz gerada com sucesso!', 'success');
        } catch (err) {
            output.innerHTML = '<span style="color:#ff6b6b;">Erro: ' + err.message + '</span>';
            this.showToast('Erro: ' + err.message, 'error');
        }
    }

    async synthesizeSpeech(text, voiceModel) {
        const ctx = this.audioEngine.getContext();
        if (ctx.state === 'suspended') await ctx.resume();
        const words = text.split(/\s+/).filter(w => w.length > 0);
        const syllables = [];
        words.forEach(word => {
            const chars = word.split('');
            for (let i = 0; i < chars.length; i += 2) {
                syllables.push(chars.slice(i, i + 2).join(''));
            }
        });
        const duration = Math.max(3, syllables.length * 0.25);
        const sampleRate = ctx.sampleRate;
        const totalSamples = Math.floor(duration * sampleRate);
        const buffer = ctx.createBuffer(2, totalSamples, sampleRate);
        const left = buffer.getChannelData(0);
        const right = buffer.getChannelData(1);
        const baseFreq = voiceModel && voiceModel.pitch > 0 ? voiceModel.pitch : 200;
        const syllableDuration = duration / Math.max(syllables.length, 1);
        const samplesPerSyllable = Math.floor(syllableDuration * sampleRate);
        const vowelFreqs = {
            'a': [730,1090,2440], 'e': [660,1720,2410], 'i': [270,2290,3010],
            'o': [570,840,2410], 'u': [300,870,2240],
            'á': [800,1150,2500], 'é': [700,1800,2500], 'í': [300,2400,3100],
            'ó': [600,900,2500], 'ú': [320,900,2300]
        };
        for (let s = 0; s < syllables.length; s++) {
            const syllable = syllables[s].toLowerCase();
            const startSample = s * samplesPerSyllable;
            const endSample = Math.min(startSample + samplesPerSyllable, totalSamples);
            let formants = [baseFreq, baseFreq * 2, baseFreq * 3];
            for (const vowel of Object.keys(vowelFreqs)) {
                if (syllable.includes(vowel)) {
                    formants = vowelFreqs[vowel];
                    break;
                }
            }
            const syllablePitch = baseFreq + (Math.sin(s * 0.5) * 15) + (Math.random() * 10 - 5);
            for (let i = startSample; i < endSample; i++) {
                const t = (i - startSample) / sampleRate;
                const progress = (i - startSample) / (endSample - startSample);
                let envelope = 1;
                if (progress < 0.1) envelope = progress / 0.1;
                else if (progress > 0.8) envelope = (1 - progress) / 0.2;
                if (progress > 0.85) envelope *= 0.3;
                let sample = 0;
                for (let h = 1; h <= 6; h++) {
                    const freq = syllablePitch * h;
                    const amp = (1 / h) * (1 + 0.2 * Math.sin(2 * Math.PI * 5 * t));
                    sample += Math.sin(2 * Math.PI * freq * t) * amp;
                }
                for (let f = 0; f < formants.length; f++) {
                    const freq = formants[f];
                    const bw = freq * 0.1;
                    const amp = 0.3 / (f + 1);
                    sample += Math.sin(2 * Math.PI * freq * t) * amp * Math.exp(-t * bw * 0.001);
                }
                if (syllable.match(/[sçzxf]/)) {
                    sample += (Math.random() * 2 - 1) * 0.15 * envelope;
                }
                sample *= envelope * 0.4;
                left[i] = sample * (0.8 + Math.random() * 0.2);
                right[i] = sample * (0.8 + Math.random() * 0.2);
            }
        }
        return this.normalizeBuffer(this.applyFadeToBuffer(buffer, 0.05, 0.1));
    }

    applyFadeToBuffer(buffer, fadeIn, fadeOut) {
        const sr = buffer.sampleRate;
        const fadeInSamples = Math.floor(fadeIn * sr);
        const fadeOutSamples = Math.floor(fadeOut * sr);
        const newBuffer = this.audioEngine.getContext().createBuffer(buffer.numberOfChannels, buffer.length, sr);
        for (let c = 0; c < buffer.numberOfChannels; c++) {
            const src = buffer.getChannelData(c);
            const dst = newBuffer.getChannelData(c);
            for (let i = 0; i < src.length; i++) {
                let gain = 1;
                if (i < fadeInSamples) gain = i / fadeInSamples;
                else if (i > src.length - fadeOutSamples) gain = (src.length - i) / fadeOutSamples;
                dst[i] = src[i] * gain;
            }
        }
        return newBuffer;
    }

    normalizeBuffer(buffer) {
        const newBuffer = this.audioEngine.getContext().createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
        for (let c = 0; c < buffer.numberOfChannels; c++) {
            const src = buffer.getChannelData(c);
            const dst = newBuffer.getChannelData(c);
            let max = 0;
            for (let i = 0; i < src.length; i++) max = Math.max(max, Math.abs(src[i]));
            const gain = max > 0 ? 0.95 / max : 1;
            for (let i = 0; i < src.length; i++) dst[i] = src[i] * gain;
        }
        return newBuffer;
    }

    async generateMelody() {
        const melody = await this.melodyGen.generate({
            style: document.getElementById('styleSelect').value,
            mood: document.getElementById('moodSelect').value,
            key: document.getElementById('keySelect').value,
            bars: 8
        });
        this.sequencer.loadMelody(melody);
        this.showToast('Melodia gerada! Clica em Play no sequenciador.', 'success');
    }

    async generateFullTrack() {
        const output = document.getElementById('trackOutput');
        output.innerHTML = '<span style="color:var(--accent-orange);">A gerar faixa completa com IA...</span>';
        try {
            const track = await this.melodyGen.generateFullTrack({
                style: document.getElementById('styleSelect').value,
                mood: document.getElementById('moodSelect').value,
                key: document.getElementById('keySelect').value
            });
            this.sequencer.loadFullTrack(track);
            output.innerHTML = '<div style="padding:16px;background:rgba(0,255,136,0.08);border-radius:12px;border:1px solid rgba(0,255,136,0.2);"><div style="font-weight:700;color:var(--accent-green);margin-bottom:8px;">Faixa completa gerada!</div><div style="font-size:13px;color:var(--text-secondary);line-height:1.6;">Estilo: ' + track.style + ' | Tom: ' + track.key + ' | Duracao: ' + track.duration + 's<br>Vai ao sequenciador e clica em Play para ouvir!</div></div>';
            this.showToast('Faixa completa gerada!', 'success');
        } catch (err) {
            output.innerHTML = '<span style="color:#ff6b6b;">Erro: ' + err.message + '</span>';
            this.showToast('Erro: ' + err.message, 'error');
        }
    }

    clearPianoRoll() { this.sequencer.clearMelody(); this.showToast('Piano roll limpo!', 'info'); }
    exportMidi() { this.sequencer.exportMidi(); this.showToast('MIDI exportado!', 'success'); }
    updateSampleCount() { document.getElementById('sampleCount').textContent = this.samples.length; }

    selectStyle(btn) {
        document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedStyle = btn.dataset.style;
        const config = STYLE_CONFIGS[this.selectedStyle];
        if (config) {
            document.getElementById('moodSelect').value = config.mood || 'happy';
        }
        this.showToast('Estilo selecionado: ' + (config ? config.style : this.selectedStyle), 'info');
    }

    selectDuration(btn) {
        document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedDuration = parseInt(btn.dataset.duration);
    }

    async analyzeAndGenerate() {
        const lyricsInput = document.getElementById('lyrics-input');
        const promptInput = document.getElementById('ia-prompt');
        const analysisDiv = document.getElementById('lyrics-analysis');
        const placeholder = document.getElementById('lyrics-analysis-placeholder');
        const text = lyricsInput.value.trim();
        if (!text) {
            this.showToast('Cola uma letra primeiro!', 'warning');
            return;
        }
        const analysis = this.analyzeLyricsText(text);
        placeholder.style.display = 'none';
        analysisDiv.style.display = 'block';
        analysisDiv.innerHTML = '<h4><i class="fas fa-chart-bar"></i> Analise da Letra</h4><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:12px;"><div><p><strong>Total de linhas:</strong> ' + analysis.lines + '</p></div><div><p><strong>Total de palavras:</strong> ' + analysis.words + '</p></div><div><p><strong>Estrutura:</strong> ' + (analysis.sections.join(', ') || 'Sem estrutura definida') + '</p></div><div><p><strong>Sentimento:</strong> ' + analysis.sentiment + '</p></div></div><p style="margin-top:10px;"><strong>Sugestao de estilo:</strong> <span style="color:var(--accent-green);">' + analysis.styleSuggestion + '</span></p><p><strong>Auto-selecionado:</strong> ' + analysis.autoStyle + '</p>';
        if (analysis.autoStyle && STYLE_CONFIGS[analysis.autoStyle]) {
            this.selectedStyle = analysis.autoStyle;
            document.querySelectorAll('.style-btn').forEach(b => {
                b.classList.toggle('active', b.dataset.style === analysis.autoStyle);
            });
            const config = STYLE_CONFIGS[analysis.autoStyle];
            if (config) {
                document.getElementById('moodSelect').value = config.mood || 'happy';
            }
        }
        if (!promptInput.value.trim()) {
            const autoPrompt = this.generateAutoPrompt(text, analysis);
            promptInput.value = autoPrompt;
        }
        this.showToast('Letra analisada! A gerar musica...', 'success');
        await this.generateMusicFromPrompt();
    }

    analyzeLyricsText(text) {
        const lines = text.split('\n').filter(l => l.trim());
        const words = text.split(/\s+/).filter(w => w.length > 0);
        const verses = [];
        let currentVerse = [];
        lines.forEach(line => {
            if (line.match(/^\[.*\]$/)) {
                if (currentVerse.length > 0) verses.push(currentVerse);
                currentVerse = [line];
            } else {
                currentVerse.push(line);
            }
        });
        if (currentVerse.length > 0) verses.push(currentVerse);
        const sections = verses.filter(v => v[0] && v[0].match(/^\[.*\]$/)).map(v => v[0]);
        const uniqueSections = [...new Set(sections)];
        const positiveWords = ['amor','feliz','alegre','luz','sol','sorriso','vida','sonho','esperanca','paz','beijo','abraco','calor','alegria','festa','dancar','cantar','celebrar'];
        const negativeWords = ['triste','chuva','noite','sombra','dor','fim','adeus','solidao','lagrima','chorar','saudade','partida','perda','sofrer'];
        const romanticWords = ['amor','beijo','coracao','paixao','namorado','namorada','juntos','sempre','eterno','beleza','linda','lindo','querido','querida','amada','amado'];
        const spiritualWords = ['deus','jesus','senhor','gloria','aleluia','fe','oracao','igreja','espirito','santo','bencao','louvor','adorar','ceu','salvacao'];
        const partyWords = ['festa','dancar','balada','noite','club','dj','som','batida','ritmo','mover','corpo','sensual','kizomba','semba','kuduro'];
        const textLower = text.toLowerCase();
        const posCount = positiveWords.filter(w => textLower.includes(w)).length;
        const negCount = negativeWords.filter(w => textLower.includes(w)).length;
        const romCount = romanticWords.filter(w => textLower.includes(w)).length;
        const spirCount = spiritualWords.filter(w => textLower.includes(w)).length;
        const partyCount = partyWords.filter(w => textLower.includes(w)).length;
        let sentiment = 'Neutro';
        if (posCount > negCount) sentiment = 'Positivo / Alegre';
        else if (negCount > posCount) sentiment = 'Melancolico / Triste';
        let styleSuggestion = 'Pop';
        let autoStyle = 'pop';
        if (spirCount > 2) { styleSuggestion = 'Gospel'; autoStyle = 'gospel'; }
        else if (romCount > 3) { styleSuggestion = 'Romantica / Afro Love'; autoStyle = 'romantica'; }
        else if (partyCount > 2 || textLower.includes('kizomba')) { styleSuggestion = 'Kizomba / Afro Beat'; autoStyle = 'kizomba'; }
        else if (textLower.includes('reggae') || textLower.includes('rasta')) { styleSuggestion = 'Reggae'; autoStyle = 'reggae'; }
        else if (textLower.includes('slow') || textLower.includes('suave') || textLower.includes('noite')) { styleSuggestion = 'Slow Jam'; autoStyle = 'slow'; }
        else if (textLower.includes('rock')) { styleSuggestion = 'Rock'; autoStyle = 'rock'; }
        else if (negCount > posCount) { styleSuggestion = 'Slow / Ballad'; autoStyle = 'slow'; }
        else if (posCount > 3) { styleSuggestion = 'Pop / Afro Beat'; autoStyle = 'pop'; }
        return { lines: lines.length, words: words.length, sections: uniqueSections, sentiment, styleSuggestion, autoStyle, romCount, spirCount, partyCount };
    }

    generateAutoPrompt(text, analysis) {
        const config = STYLE_CONFIGS[analysis.autoStyle] || STYLE_CONFIGS['pop'];
        return 'Cria uma musica de ' + config.style + ' com:\n- BPM: ' + config.bpm + '\n- Estilo: ' + config.style + '\n- Instrumentos: ' + config.description + '\n- Mood: ' + analysis.sentiment + '\n- Estrutura: Intro, Versos, Refrao, Ponte, Refrao Final\n- Tom: ' + config.scale + '\n- Duracao: ' + Math.floor(this.selectedDuration / 60) + ' minutos\n\nBaseada nesta letra:\n"""\n' + text.substring(0, 300) + (text.length > 300 ? '...' : '') + '\n"""';
    }

    async generateMusicFromPrompt() {
        const promptArea = document.getElementById('ia-prompt');
        const lyricsArea = document.getElementById('lyrics-input');
        const resultDiv = document.getElementById('prompt-result');
        const playerDiv = document.getElementById('prompt-player');
        const prompt = promptArea.value.trim();
        const lyrics = lyricsArea.value.trim();
        let finalPrompt = prompt;
        if (!finalPrompt && lyrics) {
            const analysis = this.analyzeLyricsText(lyrics);
            finalPrompt = this.generateAutoPrompt(lyrics, analysis);
            promptArea.value = finalPrompt;
        }
        if (!finalPrompt) {
            this.showToast('Escreve um prompt ou cola uma letra!', 'warning');
            return;
        }
        resultDiv.innerHTML = '<div style="text-align:center;padding:20px;"><i class="fas fa-spinner fa-spin" style="font-size:2rem;color:var(--accent-green);margin-bottom:10px;display:block;"></i><p style="color:var(--text-secondary);">A gerar musica com IA...</p><ul style="text-align:left;max-width:300px;margin:15px auto;font-size:12px;color:var(--text-muted);list-style:none;"><li style="padding:4px 0;"><span style="color:var(--accent-green);">✓</span> A analisar o prompt...</li><li style="padding:4px 0;">○ A compor estrutura musical...</li><li style="padding:4px 0;">○ A sintetizar instrumentos...</li><li style="padding:4px 0;">○ A misturar e masterizar...</li></ul></div>';
        await this.sleep(400);
        const config = this.parsePromptConfig(finalPrompt);
        await this.sleep(600);
        try {
            this.promptAudioBuffer = await this.createProceduralMusic(config);
            await this.sleep(300);
            resultDiv.innerHTML = '<div style="text-align:center;padding:20px;"><i class="fas fa-check-circle" style="font-size:2rem;color:var(--accent-green);margin-bottom:10px;display:block;"></i><p style="color:var(--text-primary);font-weight:600;">Musica gerada com sucesso!</p><p style="color:var(--text-muted);font-size:12px;">' + config.style + ' | ' + config.bpm + ' BPM | ' + config.duration + 's | ' + config.scale + '</p><p style="color:var(--text-muted);font-size:11px;margin-top:4px;">' + (config.description || '') + '</p></div>';
            playerDiv.style.display = 'block';
            this.drawPromptWaveform();
            this.showToast('Musica ' + config.style + ' gerada com sucesso!', 'success');
        } catch (e) {
            console.error(e);
            resultDiv.innerHTML = '<span style="color:#ff6b6b;">Erro ao gerar musica: ' + e.message + '</span>';
            this.showToast('Erro ao gerar musica', 'error');
        }
    }

    parsePromptConfig(prompt) {
        const config = { bpm: 120, style: 'Pop', duration: this.selectedDuration, scale: 'C major', mood: 'Neutro', description: '' };
        const lower = prompt.toLowerCase();
        const bpmMatch = prompt.match(/BPM[\s:]*(\d+)/i);
        if (bpmMatch) config.bpm = parseInt(bpmMatch[1]);
        const durMatch = prompt.match(/(\d+)\s*(minutos?|min|m)/i);
        if (durMatch) config.duration = parseInt(durMatch[1]) * 60;
        else {
            const secMatch = prompt.match(/(\d+)\s*(segundos?|s)/i);
            if (secMatch) config.duration = parseInt(secMatch[1]);
        }
        for (const [key, styleConfig] of Object.entries(STYLE_CONFIGS)) {
            if (lower.includes(styleConfig.style.toLowerCase()) || lower.includes(key)) {
                config.style = styleConfig.style;
                config.bpm = styleConfig.bpm;
                config.scale = styleConfig.scale;
                config.description = styleConfig.description;
                break;
            }
        }
        const keyMatch = prompt.match(/(do|sol|re|la|mi|fa|si)[\s#]*(?:maior|menor|major|minor)?/i);
        if (keyMatch) {
            const keyMap = { 'do': 'C', 'sol': 'G', 're': 'D', 'la': 'A', 'mi': 'E', 'fa': 'F', 'si': 'B' };
            const base = keyMap[keyMatch[1].toLowerCase()];
            if (base) {
                const isMinor = lower.includes('menor') || lower.includes('minor');
                config.scale = isMinor ? (base + ' minor') : (base + ' major');
            }
        }
        if (lower.includes('triste') || lower.includes('sad') || lower.includes('melanc')) config.mood = 'Triste';
        else if (lower.includes('alegre') || lower.includes('happy') || lower.includes('feliz')) config.mood = 'Alegre';
        else if (lower.includes('intenso') || lower.includes('intense') || lower.includes('energ')) config.mood = 'Intenso';
        else if (lower.includes('relax') || lower.includes('calmo') || lower.includes('calm')) config.mood = 'Calmo';
        else if (lower.includes('romant') || lower.includes('love') || lower.includes('amor')) config.mood = 'Romantico';
        else if (lower.includes('espirit') || lower.includes('gospel') || lower.includes('deus')) config.mood = 'Espiritual';
        return config;
    }

    async createProceduralMusic(config) {
        const ctx = this.audioEngine.getContext();
        if (ctx.state === 'suspended') await ctx.resume();
        const sampleRate = ctx.sampleRate;
        const totalSamples = Math.floor(config.duration * sampleRate);
        const buffer = ctx.createBuffer(2, totalSamples, sampleRate);
        const left = buffer.getChannelData(0);
        const right = buffer.getChannelData(1);
        const scaleName = config.scale || 'C major';
        const scale = SCALES[scaleName] || SCALES['C major'];
        const bpm = config.bpm || 120;
        const beatDuration = 60 / bpm;
        const samplesPerBeat = Math.floor(beatDuration * sampleRate);
        const styleConfig = STYLE_CONFIGS[this.selectedStyle] || STYLE_CONFIGS['pop'];
        const patterns = styleConfig.patterns || STYLE_CONFIGS['pop'].patterns;
        for (let i = 0; i < totalSamples; i++) {
            const time = i / sampleRate;
            const beat = Math.floor(time / beatDuration);
            const beatPos = (time % beatDuration) / beatDuration;
            const beatInPattern = beat % 4;
            const hatIndex = Math.floor(beatPos * 8) % 8;
            let sample = 0;
            if (patterns.kick && patterns.kick.includes(beatInPattern)) {
                const kickPhase = beatPos * 4;
                if (kickPhase < 1) {
                    const env = Math.exp(-kickPhase * 8);
                    const freq = 60 + (1 - kickPhase) * 40;
                    sample += Math.sin(2 * Math.PI * freq * time) * env * 0.8;
                }
            }
            if (patterns.snare && patterns.snare.includes(beatInPattern)) {
                const snarePhase = beatPos * 4;
                if (snarePhase < 1) {
                    const env = Math.exp(-snarePhase * 6);
                    sample += (Math.random() * 2 - 1) * env * 0.4;
                    sample += Math.sin(2 * Math.PI * 200 * time) * env * 0.3;
                }
            }
            if (patterns.hihat && patterns.hihat[hatIndex]) {
                const hatEnv = Math.exp(-(beatPos % 0.125) * 20);
                sample += (Math.random() * 2 - 1) * hatEnv * 0.15;
            }
            if (patterns.clap && patterns.clap && patterns.clap.includes(beatInPattern)) {
                const clapPhase = beatPos * 4;
                if (clapPhase < 0.5) {
                    const env = Math.exp(-clapPhase * 10);
                    sample += (Math.random() * 2 - 1) * env * 0.3;
                }
            }
            if (patterns.bass) {
                const bassNote = patterns.bass[beat % patterns.bass.length];
                if (bassNote >= 0) {
                    const freq = scale[bassNote % scale.length] / 2;
                    sample += Math.sin(2 * Math.PI * freq * time) * 0.25;
                    sample += Math.sin(2 * Math.PI * freq * 2 * time) * 0.1;
                    sample += Math.sin(2 * Math.PI * freq * 0.5 * time) * 0.15;
                }
            }
            if (patterns.melody) {
                const melodyNote = patterns.melody[beat % patterns.melody.length];
                if (melodyNote >= 0) {
                    const freq = scale[melodyNote % scale.length];
                    const melEnv = Math.exp(-beatPos * 2);
                    sample += Math.sin(2 * Math.PI * freq * time) * melEnv * 0.2;
                    sample += Math.sin(2 * Math.PI * freq * 1.01 * time) * melEnv * 0.1;
                    sample += Math.sin(2 * Math.PI * freq * 2 * time) * melEnv * 0.05;
                    sample += Math.sin(2 * Math.PI * freq * 3 * time) * melEnv * 0.03;
                }
            }
            if (patterns.pad) {
                const padNote = patterns.pad[beat % patterns.pad.length];
                if (padNote >= 0) {
                    const freq = scale[padNote % scale.length];
                    sample += Math.sin(2 * Math.PI * freq * time) * 0.08;
                    sample += Math.sin(2 * Math.PI * freq * 1.5 * time) * 0.05;
                    sample += Math.sin(2 * Math.PI * freq * 2 * time) * 0.03;
                }
            }
            if (config.mood === 'Triste') sample *= 0.7;
            else if (config.mood === 'Intenso') sample = Math.tanh(sample * 1.5) * 0.9;
            else if (config.mood === 'Calmo') sample *= 0.5;
            else if (config.mood === 'Romantico') sample *= 0.8;
            else if (config.mood === 'Espiritual') sample *= 0.85;
            sample *= 0.6;
            left[i] = sample;
            right[i] = sample;
        }
        return buffer;
    }

    playPromptMusic() {
        if (!this.promptAudioBuffer) return;
        const ctx = this.audioEngine.getContext();
        if (ctx.state === 'suspended') ctx.resume();
        if (this.promptAudioSource) {
            this.promptAudioSource.stop();
            this.promptAudioSource = null;
        }
        this.promptAudioSource = ctx.createBufferSource();
        this.promptAudioSource.buffer = this.promptAudioBuffer;
        this.promptAudioSource.connect(this.audioEngine.masterGain || ctx.destination);
        const offset = this.promptPauseTime || 0;
        this.promptAudioSource.start(0, offset);
        this.promptStartTime = ctx.currentTime - offset;
        this.isPromptPlaying = true;
        this.promptAudioSource.onended = () => {
            if (this.isPromptPlaying) {
                this.isPromptPlaying = false;
                this.promptPauseTime = 0;
                this.updatePromptProgress(0);
            }
        };
        this.animatePromptProgress();
        this.showToast('A reproduzir musica gerada!', 'info');
    }

    pausePromptMusic() {
        if (this.promptAudioSource && this.isPromptPlaying) {
            const ctx = this.audioEngine.getContext();
            this.promptPauseTime = ctx.currentTime - this.promptStartTime;
            this.promptAudioSource.stop();
            this.promptAudioSource = null;
            this.isPromptPlaying = false;
            if (this.promptAnimFrame) cancelAnimationFrame(this.promptAnimFrame);
            this.showToast('Musica pausada', 'info');
        }
    }

    stopPromptMusic() {
        if (this.promptAudioSource) {
            this.promptAudioSource.stop();
            this.promptAudioSource = null;
        }
        this.isPromptPlaying = false;
        this.promptPauseTime = 0;
        if (this.promptAnimFrame) cancelAnimationFrame(this.promptAnimFrame);
        this.updatePromptProgress(0);
        this.showToast('Reproducao parada', 'info');
    }

    seekPromptMusic(event) {
        if (!this.promptAudioBuffer) return;
        const bar = document.getElementById('prompt-progress-bar');
        const rect = bar.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        const wasPlaying = this.isPromptPlaying;
        if (this.isPromptPlaying && this.promptAudioSource) {
            this.promptAudioSource.stop();
            this.promptAudioSource = null;
        }
        this.promptPauseTime = percent * this.promptAudioBuffer.duration;
        if (wasPlaying) this.playPromptMusic();
        else this.updatePromptProgress(percent * 100);
    }

    animatePromptProgress() {
        if (!this.isPromptPlaying || !this.promptAudioBuffer) return;
        const ctx = this.audioEngine.getContext();
        const current = ctx.currentTime - this.promptStartTime;
        const total = this.promptAudioBuffer.duration;
        const percent = Math.min((current / total) * 100, 100);
        this.updatePromptProgress(percent);
        if (percent < 100) {
            this.promptAnimFrame = requestAnimationFrame(() => this.animatePromptProgress());
        }
    }

    updatePromptProgress(percent) {
        const fill = document.getElementById('prompt-progress-fill');
        const timeEl = document.getElementById('prompt-time');
        if (fill) fill.style.width = percent + '%';
        if (timeEl && this.promptAudioBuffer) {
            const current = (percent / 100) * this.promptAudioBuffer.duration;
            const total = this.promptAudioBuffer.duration;
            timeEl.textContent = this.formatTime(current) + ' / ' + this.formatTime(total);
        }
    }

    drawPromptWaveform() {
        const canvas = document.getElementById('prompt-waveform-canvas');
        if (!canvas || !this.promptAudioBuffer) return;
        const ctx = canvas.getContext('2d');
        const parent = canvas.parentElement;
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        const data = this.promptAudioBuffer.getChannelData(0);
        const step = Math.ceil(data.length / canvas.width);
        const amp = canvas.height / 2;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i++) {
            let min = 1.0, max = -1.0;
            for (let j = 0; j < step; j++) {
                const datum = data[i * step + j];
                if (datum < min) min = datum;
                if (datum > max) max = datum;
            }
            ctx.moveTo(i, (1 + min) * amp);
            ctx.lineTo(i, (1 + max) * amp);
        }
        ctx.stroke();
    }

    downloadPromptMusic() {
        if (!this.promptAudioBuffer) {
            this.showToast('Gera uma musica primeiro!', 'warning');
            return;
        }
        const wav = this.bufferToWav(this.promptAudioBuffer);
        const blob = new Blob([wav], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'music_ia_' + new Date().toISOString().slice(0,10) + '.wav';
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Musica descarregada!', 'success');
    }

    async savePromptMusic() {
        if (!this.promptAudioBuffer) {
            this.showToast('Gera uma musica primeiro!', 'warning');
            return;
        }
        const wav = this.bufferToWav(this.promptAudioBuffer);
        const blob = new Blob([wav], { type: 'audio/wav' });
        const sample = {
            id: Date.now(),
            name: 'Musica IA ' + new Date().toLocaleString('pt-PT'),
            blob: blob,
            duration: this.promptAudioBuffer.duration,
            date: new Date().toISOString(),
            type: 'ia'
        };
        await this.storage.saveSample(sample);
        this.samples.push(sample);
        this.updateSampleCount();
        this.renderLibrary();
        this.showToast('Musica guardada na biblioteca!', 'success');
    }

    loadPromptPreset(preset) {
        const promptArea = document.getElementById('ia-prompt');
        if (promptArea && PROMPT_PRESETS[preset]) {
            promptArea.value = PROMPT_PRESETS[preset];
            // Auto-selecionar estilo correspondente
            if (STYLE_CONFIGS[preset]) {
                this.selectedStyle = preset;
                document.querySelectorAll('.style-btn').forEach(b => {
                    b.classList.toggle('active', b.dataset.style === preset);
                });
                const config = STYLE_CONFIGS[preset];
                if (config) {
                    document.getElementById('moodSelect').value = config.mood || 'happy';
                }
            }
            this.showToast('Preset carregado: ' + preset.toUpperCase(), 'info');
        }
    }

    clearAllFields() {
        document.getElementById('lyrics-input').value = '';
        document.getElementById('ia-prompt').value = '';
        document.getElementById('prompt-result').innerHTML = '';
        document.getElementById('prompt-player').style.display = 'none';
        document.getElementById('lyrics-analysis').style.display = 'none';
        document.getElementById('lyrics-analysis-placeholder').style.display = 'block';
        this.showToast('Campos limpos!', 'info');
    }

    renderLibrary() {
        const list = document.getElementById('samplesList');
        let items = [...this.samples];
        if (this.libraryFilter !== 'all') {
            items = items.filter(s => s.type === this.libraryFilter);
        }
        if (this.librarySearch) {
            const term = this.librarySearch.toLowerCase();
            items = items.filter(s => s.name.toLowerCase().includes(term));
        }
        if (items.length === 0) {
            list.innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:40px 20px;">🎵 ' + (this.librarySearch || this.libraryFilter !== 'all' ? 'Nenhum resultado encontrado' : 'Ainda nao tens samples guardados.') + '<br><span style="font-size:12px;">' + (this.librarySearch ? 'Tenta outro termo' : 'Grava a tua voz para comecar!') + '</span></p>';
            return;
        }
        list.innerHTML = items.map(sample => '<div class="sample-item" data-id="' + sample.id + '"><div class="sample-wave">🎵</div><div class="sample-info"><div class="sample-name">' + this.escapeHtml(sample.name) + '</div><div class="sample-meta">' + sample.type + ' • ' + (sample.duration ? sample.duration.toFixed(1) : '?') + 's • ' + new Date(sample.date).toLocaleDateString() + '</div></div><div class="sample-actions"><button class="sample-btn" onclick="app.playSample(' + sample.id + ')" title="Tocar">▶️</button><button class="sample-btn" onclick="app.downloadSample(' + sample.id + ')" title="Download">⬇️</button><button class="sample-btn delete" onclick="app.deleteSample(' + sample.id + ')" title="Apagar">🗑️</button></div></div>').join('');
        const projectsList = document.getElementById('projectsList');
        if (this.projects.length === 0) {
            projectsList.innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:20px;">💾 Nenhum projeto guardado ainda.</p>';
        } else {
            projectsList.innerHTML = this.projects.map(p => '<div class="sample-item"><div class="sample-wave">📁</div><div class="sample-info"><div class="sample-name">' + this.escapeHtml(p.name) + '</div><div class="sample-meta">' + new Date(p.date).toLocaleDateString() + '</div></div><div class="sample-actions"><button class="sample-btn" onclick="app.loadProject(' + p.id + ')">📂</button><button class="sample-btn delete" onclick="app.deleteProject(' + p.id + ')">🗑️</button></div></div>').join('');
        }
    }

    filterLibrary(filter) {
        this.libraryFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        event.target.classList.add('active');
        this.renderLibrary();
    }

    searchLibrary(term) {
        this.librarySearch = term.trim().toLowerCase();
        this.renderLibrary();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async playSample(id) {
        const sample = this.samples.find(s => s.id === id);
        if (!sample) return;
        const buffer = await this.audioEngine.decodeAudioData(sample.blob);
        this.audioEngine.playBuffer(buffer);
        this.showToast('A tocar: ' + sample.name, 'info');
    }

    downloadSample(id) {
        const sample = this.samples.find(s => s.id === id);
        if (!sample) return;
        const url = URL.createObjectURL(sample.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = sample.name + '.wav';
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Download iniciado!', 'success');
    }

    async deleteSample(id) {
        if (!confirm('Apagar este sample?')) return;
        await this.storage.deleteSample(id);
        this.samples = this.samples.filter(s => s.id !== id);
        this.updateSampleCount();
        this.renderLibrary();
        this.showToast('Sample apagado!', 'success');
    }

    async saveProject() {
        const name = prompt('Nome do projeto:', 'Projeto_' + new Date().toLocaleDateString());
        if (!name) return;
        const project = {
            id: Date.now(),
            name: name,
            date: new Date().toISOString(),
            sequencer: this.sequencer.getState(),
            samples: this.samples.map(s => s.id)
        };
        await this.storage.saveProject(project);
        this.projects.push(project);
        this.showToast('Projeto guardado!', 'success');
        this.renderLibrary();
    }

    async loadProject(id) {
        const project = this.projects.find(p => p.id === id);
        if (!project) return;
        if (project.sequencer) this.sequencer.setState(project.sequencer);
        this.switchSection('sequencer');
        this.showToast('Projeto "' + project.name + '" carregado!', 'success');
    }

    async deleteProject(id) {
        if (!confirm('Apagar este projeto?')) return;
        await this.storage.deleteProject(id);
        this.projects = this.projects.filter(p => p.id !== id);
        this.renderLibrary();
        this.showToast('Projeto apagado!', 'success');
    }

    async exportProject() {
        const wavBlob = await this.sequencer.renderToWav();
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'AIMusicStudio_' + Date.now() + '.wav';
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Projeto exportado!', 'success');
    }

    async clearCache() {
        if (!confirm('Isto vai apagar TODOS os samples, projetos e modelos AI. Continuar?')) return;
        await this.storage.clearAll();
        this.samples = [];
        this.projects = [];
        this.voiceModel = null;
        this.updateSampleCount();
        this.renderLibrary();
        this.showToast('Cache limpo com sucesso!', 'success');
    }

    clearVoiceModel() {
        this.voiceModel = null;
        this.storage.deleteVoiceModel();
        document.getElementById('voiceCloneStatus').textContent = 'Pronto para treinar';
        document.getElementById('voiceCloneStatus').className = 'ai-status ready';
        this.showToast('Modelo de voz resetado!', 'success');
    }

    showToast(message, type) {
        type = type || 'info';
        const container = document.getElementById('toast-container');
        if (!container) return;
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            warning: 'fa-exclamation-circle',
            info: 'fa-info-circle'
        };
        const toast = document.createElement('div');
        toast.className = 'toast ' + type;
        toast.innerHTML = '<i class="fas ' + (icons[type] || icons.info) + '"></i> <span>' + message + '</span>';
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(50px)';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    setupModal() {
        const modal = document.getElementById('error-modal');
        const btnOk = document.getElementById('btn-modal-ok');
        if (btnOk && modal) {
            btnOk.addEventListener('click', () => modal.style.display = 'none');
            modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
        }
    }

    showError(message) {
        const modal = document.getElementById('error-modal');
        const msgEl = document.getElementById('error-message');
        if (modal && msgEl) {
            msgEl.textContent = message;
            modal.style.display = 'flex';
        }
    }

    handleRecordingError(err) {
        let message = 'Erro ao aceder ao microfone: ';
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            message += 'Microfone nao encontrado. Verifica se tens um microfone ligado.';
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            message += 'Permissao negada. Permite o acesso ao microfone nas definicoes do browser.';
        } else if (err.name === 'NotReadableError') {
            message += 'O microfone esta a ser usado por outra aplicacao.';
        } else {
            message += err.message || 'Erro desconhecido';
        }
        this.showError(message);
        this.showToast(message, 'error');
    }

    setupEffects() {
        const reverbSlider = document.getElementById('reverbAmount');
        const delaySlider = document.getElementById('delayAmount');
        const pitchSlider = document.getElementById('pitchShift');
        const compressorSlider = document.getElementById('compressor');
        if (reverbSlider) reverbSlider.addEventListener('input', () => console.log('Reverb:', reverbSlider.value));
        if (delaySlider) delaySlider.addEventListener('input', () => console.log('Delay:', delaySlider.value));
        if (pitchSlider) pitchSlider.addEventListener('input', () => console.log('Pitch:', pitchSlider.value));
        if (compressorSlider) compressorSlider.addEventListener('input', () => console.log('Compressor:', compressorSlider.value));
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 100);
        return String(mins).padStart(2,'0') + ':' + String(secs).padStart(2,'0') + '.' + String(ms).padStart(2,'0');
    }

    bufferToWav(buffer) {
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
        const channels = [];
        for (let i = 0; i < numChannels; i++) channels.push(buffer.getChannelData(i));
        let index = 0;
        for (let i = 0; i < buffer.length; i++) {
            for (let c = 0; c < numChannels; c++) {
                const sample = Math.max(-1, Math.min(1, channels[c][i]));
                view.setInt16(44 + index, sample * 0x7FFF, true);
                index += 2;
            }
        }
        return arrayBuffer;
    }

    writeString(view, offset, string) {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new AIMusicStudio();
});
