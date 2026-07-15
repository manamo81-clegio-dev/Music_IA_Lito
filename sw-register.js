/**
 * Service Worker Registration
 * Permite que a app funcione offline (PWA)
 */

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Caminho absoluto com subfolder
        navigator.serviceWorker.register('/Music_IA_Lito/js/offline/sw.js')
            .then(registration => {
                console.log('[SW] ✅ Registado:', registration.scope);
            })
            .catch(error => {
                console.log('[SW] ❌ Falha ao registar:', error);
            });
    });
}

// PWA Install Prompt
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    const btnInstall = document.getElementById('btnInstall');
    if (btnInstall) {
        btnInstall.style.display = 'inline-flex';
        btnInstall.addEventListener('click', async () => {
            if (!deferredPrompt) return;
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                console.log('📲 App instalada');
                btnInstall.textContent = '✅ Instalado';
                btnInstall.disabled = true;
            }
            deferredPrompt = null;
        });
    }
});
