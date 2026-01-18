// Main Application Module
class LibraryApp {
    constructor() {
        this.isInitialized = false;
        this.loadingScreen = null;
    }
    
    async init() {
        if (this.isInitialized) return;
        
        try {
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize app components
            await this.initializeComponents();
            
            // Check authentication
            this.checkAuthentication();
            
            // Setup error handling
            this.setupErrorHandling();
            
            // Setup performance monitoring
            this.setupPerformanceMonitoring();
            
            // Mark as initialized
            this.isInitialized = true;
            
            console.log('Library App initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            Utils.showToast('Gagal memuat aplikasi', 'error');
        } finally {
            // Hide loading screen
            this.hideLoadingScreen();
        }
    }
    
    showLoadingScreen() {
        this.loadingScreen = document.getElementById('loading-screen');
        if (this.loadingScreen) {
            this.loadingScreen.style.display = 'flex';
        }
    }
    
    hideLoadingScreen() {
        if (this.loadingScreen) {
            setTimeout(() => {
                this.loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    this.loadingScreen.style.display = 'none';
                }, 300);
            }, 1000); // Show loading for at least 1 second for better UX
        }
    }
    
    async initializeComponents() {
        // Components are already initialized via their constructors
        // This method can be used for additional async initialization
        
        // Preload some data
        await this.preloadData();
        
        // Setup keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Setup service worker (for future PWA features)
        this.setupServiceWorker();
    }
    
    async preloadData() {
        try {
            // Preload trending books for better initial experience
            await apiService.getTrendingBooks(8);
        } catch (error) {
            console.warn('Failed to preload data:', error);
        }
    }
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Global shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        uiManager.navigateToPage('dashboard');
                        break;
                    case '2':
                        e.preventDefault();
                        uiManager.navigateToPage('catalog');
                        break;
                    case '3':
                        e.preventDefault();
                        uiManager.navigateToPage('favorites');
                        break;
                    case '/':
                        e.preventDefault();
                        const searchInput = document.getElementById('search-input');
                        if (searchInput) {
                            uiManager.navigateToPage('catalog');
                            setTimeout(() => searchInput.focus(), 100);
                        }
                        break;
                }
            }
        });
    }
    
    setupServiceWorker() {
        // Register service worker for future PWA features
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                // Service worker registration would go here
                console.log('Service worker support detected');
            });
        }
    }
    
    checkAuthentication() {
        if (authManager.isAuthenticated()) {
            authManager.showApp();
        } else {
            authManager.showAuth();
        }
    }
    
    setupErrorHandling() {
        // Global error handler
        window.addEventListener('error', (e) => {
            console.error('Global error:', e.error);
            this.handleError(e.error);
        });
        
        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Unhandled promise rejection:', e.reason);
            this.handleError(e.reason);
        });
        
        // Network error handler
        window.addEventListener('offline', () => {
            Utils.showToast('Koneksi internet terputus', 'warning');
        });
        
        window.addEventListener('online', () => {
            Utils.showToast('Koneksi internet tersambung kembali', 'success');
        });
    }
    
    handleError(error) {
        // Don't show toast for every error to avoid spam
        if (error && error.message && !error.message.includes('fetch')) {
            console.error('Application error:', error);
        }
    }
    
    setupPerformanceMonitoring() {
        // Monitor performance
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    if (perfData) {
                        console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
                    }
                }, 0);
            });
        }
        
        // Monitor memory usage (if available)
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.9) {
                    console.warn('High memory usage detected');
                    // Could trigger cleanup here
                }
            }, 30000); // Check every 30 seconds
        }
    }
    
    // Utility methods for other modules
    restart() {
        location.reload();
    }
    
    clearCache() {
        // Clear API cache
        apiService.clearCache();
        
        // Clear localStorage (except user data)
        const userKeys = [CONFIG.STORAGE_KEYS.USER, 'library_users'];
        const allKeys = Object.keys(localStorage);
        
        allKeys.forEach(key => {
            if (!userKeys.includes(key)) {
                localStorage.removeItem(key);
            }
        });
        
        Utils.showToast('Cache berhasil dibersihkan', 'success');
    }
    
    exportData() {
        const data = stateManager.exportState();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `perpustakaan-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        Utils.showToast('Data berhasil diekspor', 'success');
    }
    
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                stateManager.importState(data);
            } catch (error) {
                Utils.showToast('File tidak valid', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    // Debug methods (for development)
    getDebugInfo() {
        return {
            isInitialized: this.isInitialized,
            currentUser: authManager.getCurrentUser(),
            currentPage: stateManager.getCurrentPage(),
            stats: stateManager.getStats(),
            cacheSize: apiService.getCacheSize(),
            favorites: stateManager.getFavorites().length
        };
    }
}

// Initialize and start the application
const app = new LibraryApp();

// Start app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
} else {
    app.init();
}

// Make app globally available for debugging
window.app = app;
window.authManager = authManager;
window.stateManager = stateManager;
window.uiManager = uiManager;
window.apiService = apiService;
window.bookReader = bookReader;
window.advancedFeatures = advancedFeatures;
window.navigationManager = navigationManager;

// Add some helpful console messages
console.log('%c🏛️ Perpustakaan Digital', 'font-size: 20px; font-weight: bold; color: #4f46e5;');
console.log('%cApp initialized. Use window.app.getDebugInfo() for debug information.', 'color: #666;');

// Keyboard shortcut help
console.log('%cKeyboard Shortcuts:', 'font-weight: bold; color: #4f46e5;');
console.log('Ctrl/Cmd + 1: Dashboard');
console.log('Ctrl/Cmd + 2: Catalog');
console.log('Ctrl/Cmd + 3: Favorites');
console.log('Ctrl/Cmd + K: Search');
console.log('Escape: Close modal');
console.log('%cReader Shortcuts:', 'font-weight: bold; color: #4f46e5;');
console.log('Arrow Left/Right: Navigate pages');
console.log('Ctrl/Cmd + B: Add bookmark');
console.log('F11: Toggle fullscreen');
console.log('Escape: Close reader');