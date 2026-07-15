/**
 * StudioStorage — Armazenamento local via IndexedDB
 * Guarda samples, projetos e modelos de IA offline
 */

class StudioStorage {
    constructor() {
        this.dbName = 'AIMusicStudioDB';
        this.dbVersion = 1;
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                console.log('💾 IndexedDB inicializado');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Store para samples de áudio
                if (!db.objectStoreNames.contains('samples')) {
                    const sampleStore = db.createObjectStore('samples', { keyPath: 'id' });
                    sampleStore.createIndex('type', 'type', { unique: false });
                    sampleStore.createIndex('date', 'date', { unique: false });
                }

                // Store para projetos
                if (!db.objectStoreNames.contains('projects')) {
                    db.createObjectStore('projects', { keyPath: 'id' });
                }

                // Store para modelos de voz
                if (!db.objectStoreNames.contains('voiceModels')) {
                    db.createObjectStore('voiceModels', { keyPath: 'id' });
                }

                // Store para cache de modelos AI
                if (!db.objectStoreNames.contains('aiModels')) {
                    db.createObjectStore('aiModels', { keyPath: 'name' });
                }

                // Store para configurações
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };
        });
    }

    // ===== SAMPLES =====
    async saveSample(sample) {
        // Converter blob para arrayBuffer para IndexedDB
        const arrayBuffer = await sample.blob.arrayBuffer();
        const data = { ...sample, data: arrayBuffer };
        delete data.blob; // Remover blob não serializável

        return this.put('samples', data);
    }

    async getSamples() {
        const samples = await this.getAll('samples');
        // Reconstruir blobs
        return samples.map(s => ({
            ...s,
            blob: new Blob([s.data], { type: 'audio/webm' })
        }));
    }

    async deleteSample(id) {
        return this.delete('samples', id);
    }

    // ===== PROJECTS =====
    async saveProject(project) {
        return this.put('projects', project);
    }

    async getProjects() {
        return this.getAll('projects');
    }

    async deleteProject(id) {
        return this.delete('projects', id);
    }

    // ===== VOICE MODELS =====
    async saveVoiceModel(model) {
        return this.put('voiceModels', { id: 'default', ...model });
    }

    async getVoiceModel() {
        return this.get('voiceModels', 'default');
    }

    async deleteVoiceModel() {
        return this.delete('voiceModels', 'default');
    }

    // ===== AI MODELS CACHE =====
    async cacheAIModel(name, modelData) {
        return this.put('aiModels', { name, data: modelData, date: Date.now() });
    }

    async getAIModel(name) {
        return this.get('aiModels', name);
    }

    // ===== SETTINGS =====
    async setSetting(key, value) {
        return this.put('settings', { key, value });
    }

    async getSetting(key, defaultValue = null) {
        const result = await this.get('settings', key);
        return result ? result.value : defaultValue;
    }

    // ===== GENERIC DB OPERATIONS =====
    put(storeName, data) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.put(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    get(storeName, key) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    getAll(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    delete(storeName, key) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.delete(key);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    // ===== CLEAR ALL =====
    async clearAll() {
        const stores = ['samples', 'projects', 'voiceModels', 'aiModels', 'settings'];
        for (const store of stores) {
            await this.clearStore(store);
        }
    }

    clearStore(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.clear();
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    // ===== STORAGE INFO =====
    async getStorageInfo() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            return await navigator.storage.estimate();
        }
        return null;
    }
}
