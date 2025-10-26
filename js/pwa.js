// PWA Module - Handles installation and offline functionality
const PWA = {
    deferredPrompt: null,
    isInstalled: false,
    isOnline: navigator.onLine,

    init() {
        this.registerServiceWorker();
        this.setupInstallPrompt();
        this.setupOfflineDetection();
        this.checkIfInstalled();
        this.handleUrlActions();
    },

    // Register the service worker
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/inventory/sw.js', {
                    scope: '/inventory/'
                });
                console.log('[PWA] Service Worker registered:', registration.scope);

                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateNotification();
                        }
                    });
                });
            } catch (error) {
                console.error('[PWA] Service Worker registration failed:', error);
            }
        }
    },

    // Setup install prompt
    setupInstallPrompt() {
        window.addEventListener('beforeinstallprompt', (e) => {
            // Prevent the default install prompt
            e.preventDefault();
            this.deferredPrompt = e;
            
            // Show custom install button
            this.showInstallButton();
        });

        // Track installation
        window.addEventListener('appinstalled', () => {
            console.log('[PWA] App installed');
            this.deferredPrompt = null;
            this.isInstalled = true;
            this.hideInstallButton();
            this.showNotification('App installed! You can now use it offline.', 'success');
        });
    },

    // Show install button in UI
    showInstallButton() {
        const installBtn = document.createElement('button');
        installBtn.id = 'pwaInstallBtn';
        installBtn.className = 'btn-primary pwa-install-btn';
        installBtn.innerHTML = `
            <span class="material-icons">install_mobile</span>
            <span>Install App</span>
        `;
        installBtn.addEventListener('click', () => this.promptInstall());

        // Add to toolbar
        const toolbarRight = document.querySelector('.toolbar-right');
        if (toolbarRight && !this.isInstalled) {
            toolbarRight.insertBefore(installBtn, toolbarRight.firstChild);
        }
    },

    // Hide install button
    hideInstallButton() {
        const installBtn = document.getElementById('pwaInstallBtn');
        if (installBtn) {
            installBtn.style.display = 'none';
        }
    },

    // Prompt user to install
    async promptInstall() {
        if (!this.deferredPrompt) {
            this.showNotification('App already installed or install not available', 'info');
            return;
        }

        // Show the install prompt
        this.deferredPrompt.prompt();

        // Wait for user choice
        const { outcome } = await this.deferredPrompt.userChoice;
        console.log(`[PWA] User ${outcome === 'accepted' ? 'accepted' : 'dismissed'} the install prompt`);

        if (outcome === 'accepted') {
            this.hideInstallButton();
        }

        this.deferredPrompt = null;
    },

    // Check if app is already installed
    checkIfInstalled() {
        // Check if running in standalone mode (installed)
        if (window.matchMedia('(display-mode: standalone)').matches || 
            window.navigator.standalone === true) {
            this.isInstalled = true;
            console.log('[PWA] App is running in standalone mode');
        }
    },

    // Setup offline/online detection
    setupOfflineDetection() {
        // Create offline indicator
        const offlineIndicator = document.createElement('div');
        offlineIndicator.id = 'offlineIndicator';
        offlineIndicator.className = 'offline-indicator';
        offlineIndicator.innerHTML = `
            <span class="material-icons">cloud_off</span>
            <span>Offline Mode</span>
        `;
        document.body.appendChild(offlineIndicator);

        // Listen for online/offline events
        window.addEventListener('online', () => this.updateOnlineStatus(true));
        window.addEventListener('offline', () => this.updateOnlineStatus(false));

        // Set initial status
        this.updateOnlineStatus(navigator.onLine);
    },

    // Update online status
    updateOnlineStatus(isOnline) {
        this.isOnline = isOnline;
        const indicator = document.getElementById('offlineIndicator');
        
        if (indicator) {
            if (isOnline) {
                indicator.classList.remove('visible');
                this.showNotification('Back online!', 'success');
            } else {
                indicator.classList.add('visible');
                this.showNotification('You are offline. Data is saved locally.', 'info');
            }
        }
    },

    // Show update notification
    showUpdateNotification() {
        const updateBanner = document.createElement('div');
        updateBanner.className = 'update-banner';
        updateBanner.innerHTML = `
            <span>New version available!</span>
            <button class="btn-primary" id="updateBtn">Update Now</button>
            <button class="btn-secondary" id="dismissUpdateBtn">Later</button>
        `;
        document.body.appendChild(updateBanner);

        document.getElementById('updateBtn').addEventListener('click', () => {
            window.location.reload();
        });

        document.getElementById('dismissUpdateBtn').addEventListener('click', () => {
            updateBanner.remove();
        });
    },

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `pwa-notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('visible');
        }, 100);

        setTimeout(() => {
            notification.classList.remove('visible');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

    // Handle URL actions (from shortcuts)
    handleUrlActions() {
        const urlParams = new URLSearchParams(window.location.search);
        const action = urlParams.get('action');

        if (action === 'add') {
            // Trigger add tool modal
            setTimeout(() => {
                const addBtn = document.getElementById('addToolBtn');
                if (addBtn) addBtn.click();
            }, 500);
        } else if (action === 'import') {
            // Trigger import modal
            setTimeout(() => {
                const importBtn = document.getElementById('importBtn');
                if (importBtn) importBtn.click();
            }, 500);
        }
    },

    // Clear cache (for debugging)
    async clearCache() {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHE' });
            console.log('[PWA] Cache cleared');
            this.showNotification('Cache cleared successfully', 'success');
        }
    }
};

// Initialize PWA when DOM is ready
document.addEventListener('DOMContentLoaded', () => PWA.init());

