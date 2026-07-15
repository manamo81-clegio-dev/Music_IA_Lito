/**
 * Service Worker — Cache para modo offline
 * Caminhos absolutos com /Music_IA_Lito/
 */

const CACHE_NAME = 'aimusic-studio-v1';
const BASE_PATH = '/Music_IA_Lito';

const STATIC_ASSETS = [
    BASE_PATH + '/',
    BASE_PATH + '/index.html',
    BASE_PATH + '/js/app.js',
    BASE_PATH + '/js/audio-engine.js',
    BASE_PATH + '/js/recorder.js',
    BASE_PATH + '/js/sequencer.js',
    BASE_PATH + '/js/utils/storage.js',
    BASE_PATH + '/js/utils/audio-utils.js',
    BASE_PATH + '/js/ai-models/voice-clone.js',
    BASE_PATH + '/js/ai-models/timbre-transfer.js',
    BASE_PATH + '/js/ai-models/melody-gen.js',
    BASE_PATH + '/js/offline/sw-register.js',
    BASE_PATH + '/manifest.json'
];

// Instalação — cachear assets estáticos
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[SW] 📦 Assets cacheados');
                return cache.addAll(STATIC_ASSETS);
            })
            .catch(err => console.log('[SW] ⚠️ Erro ao cachear:', err))
    );
    self.skipWaiting();
});

// Ativação — limpar caches antigos
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames
                    .filter(name => name !== CACHE_NAME)
                    .map(name => caches.delete(name))
            );
        })
    );
    self.clients.claim();
});

// Fetch — servir do cache quando offline
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Só interceptar pedidos do nosso domínio e path
    if (!url.pathname.startsWith(BASE_PATH)) {
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Retornar do cache se existir
                if (response) {
                    return response;
                }

                // Senão, fazer fetch e cachear
                return fetch(event.request)
                    .then(networkResponse => {
                        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                            return networkResponse;
                        }

                        const responseToCache = networkResponse.clone();
                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(event.request, responseToCache);
                        });

                        return networkResponse;
                    })
                    .catch(() => {
                        // Fallback para offline
                        if (event.request.mode === 'navigate') {
                            return caches.match(BASE_PATH + '/index.html');
                        }
                    });
            })
    );
});
