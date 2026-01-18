// State Management Module
class StateManager {
    constructor() {
        this.state = {
            currentPage: 'dashboard',
            searchQuery: '',
            searchResults: [],
            currentSearchPage: 1,
            hasMoreResults: false,
            isLoading: false,
            favorites: [],
            recentBooks: [],
            stats: {
                totalBooks: 0,
                favoriteCount: 0,
                searchCount: 0
            }
        };
        
        this.listeners = new Map();
        this.init();
    }
    
    init() {
        // Load persisted state
        this.loadPersistedState();
        
        // Initialize stats
        this.updateStats();
    }
    
    // Load state from localStorage
    loadPersistedState() {
        // Load favorites
        const favorites = Utils.storage.get(CONFIG.STORAGE_KEYS.FAVORITES, []);
        this.setState({ favorites });
        
        // Load stats
        const stats = Utils.storage.get(CONFIG.STORAGE_KEYS.STATS, {
            totalBooks: 0,
            favoriteCount: 0,
            searchCount: 0
        });
        this.setState({ stats });
    }
    
    // Set state and notify listeners
    setState(newState) {
        const prevState = { ...this.state };
        this.state = { ...this.state, ...newState };
        
        // Persist certain state changes
        this.persistState(newState);
        
        // Notify listeners
        this.notifyListeners(prevState, this.state);
    }
    
    // Get current state
    getState() {
        return { ...this.state };
    }
    
    // Subscribe to state changes
    subscribe(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, []);
        }
        this.listeners.get(key).push(callback);
        
        // Return unsubscribe function
        return () => {
            const callbacks = this.listeners.get(key);
            if (callbacks) {
                const index = callbacks.indexOf(callback);
                if (index > -1) {
                    callbacks.splice(index, 1);
                }
            }
        };
    }
    
    // Notify listeners of state changes
    notifyListeners(prevState, newState) {
        // Check which parts of state changed
        const changedKeys = Object.keys(newState).filter(key => 
            JSON.stringify(prevState[key]) !== JSON.stringify(newState[key])
        );
        
        // Notify specific listeners
        changedKeys.forEach(key => {
            const callbacks = this.listeners.get(key);
            if (callbacks) {
                callbacks.forEach(callback => {
                    try {
                        callback(newState[key], prevState[key]);
                    } catch (error) {
                        console.error(`Error in state listener for ${key}:`, error);
                    }
                });
            }
        });
        
        // Notify global listeners
        const globalCallbacks = this.listeners.get('*');
        if (globalCallbacks) {
            globalCallbacks.forEach(callback => {
                try {
                    callback(newState, prevState);
                } catch (error) {
                    console.error('Error in global state listener:', error);
                }
            });
        }
    }
    
    // Persist state to localStorage
    persistState(newState) {
        if (newState.favorites !== undefined) {
            Utils.storage.set(CONFIG.STORAGE_KEYS.FAVORITES, newState.favorites);
        }
        
        if (newState.stats !== undefined) {
            Utils.storage.set(CONFIG.STORAGE_KEYS.STATS, newState.stats);
        }
    }
    
    // Navigation methods
    setCurrentPage(page) {
        this.setState({ currentPage: page });
    }
    
    getCurrentPage() {
        return this.state.currentPage;
    }
    
    // Search methods
    setSearchQuery(query) {
        this.setState({ searchQuery: query });
    }
    
    setSearchResults(results, append = false) {
        if (append) {
            const existingResults = this.state.searchResults || [];
            this.setState({ 
                searchResults: [...existingResults, ...results]
            });
        } else {
            this.setState({ searchResults: results });
        }
    }
    
    setSearchPage(page) {
        this.setState({ currentSearchPage: page });
    }
    
    setHasMoreResults(hasMore) {
        this.setState({ hasMoreResults: hasMore });
    }
    
    // Loading state
    setLoading(isLoading) {
        this.setState({ isLoading });
    }
    
    // Favorites methods
    addToFavorites(book) {
        const favorites = [...this.state.favorites];
        const existingIndex = favorites.findIndex(fav => fav.id === book.id);
        
        if (existingIndex === -1) {
            favorites.push({
                ...book,
                addedAt: new Date().toISOString()
            });
            
            this.setState({ favorites });
            this.updateStats();
            
            Utils.showToast(`"${book.title}" ditambahkan ke favorit`, 'success');
            return true;
        }
        
        return false;
    }
    
    removeFromFavorites(bookId) {
        const favorites = this.state.favorites.filter(fav => fav.id !== bookId);
        const removedBook = this.state.favorites.find(fav => fav.id === bookId);
        
        this.setState({ favorites });
        this.updateStats();
        
        if (removedBook) {
            Utils.showToast(`"${removedBook.title}" dihapus dari favorit`, 'success');
        }
        
        return true;
    }
    
    isFavorite(bookId) {
        return this.state.favorites.some(fav => fav.id === bookId);
    }
    
    getFavorites() {
        return [...this.state.favorites];
    }
    
    // Recent books methods
    addToRecentBooks(book) {
        const recentBooks = [...this.state.recentBooks];
        
        // Remove if already exists
        const existingIndex = recentBooks.findIndex(recent => recent.id === book.id);
        if (existingIndex > -1) {
            recentBooks.splice(existingIndex, 1);
        }
        
        // Add to beginning
        recentBooks.unshift({
            ...book,
            viewedAt: new Date().toISOString()
        });
        
        // Keep only last 10
        if (recentBooks.length > 10) {
            recentBooks.splice(10);
        }
        
        this.setState({ recentBooks });
    }
    
    getRecentBooks() {
        return [...this.state.recentBooks];
    }
    
    // Stats methods
    updateStats() {
        const stats = {
            totalBooks: this.state.searchResults.length,
            favoriteCount: this.state.favorites.length,
            searchCount: Utils.storage.get('search_history', []).length
        };
        
        this.setState({ stats });
    }
    
    incrementSearchCount() {
        const searchHistory = Utils.storage.get('search_history', []);
        searchHistory.push({
            query: this.state.searchQuery,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 100 searches
        if (searchHistory.length > 100) {
            searchHistory.splice(0, searchHistory.length - 100);
        }
        
        Utils.storage.set('search_history', searchHistory);
        this.updateStats();
    }
    
    getStats() {
        return { ...this.state.stats };
    }
    
    // Clear methods
    clearSearchResults() {
        this.setState({ 
            searchResults: [],
            currentSearchPage: 1,
            hasMoreResults: false
        });
    }
    
    clearFavorites() {
        this.setState({ favorites: [] });
        this.updateStats();
        Utils.showToast('Semua favorit telah dihapus', 'success');
    }
    
    // Export/Import methods (for future use)
    exportState() {
        return {
            favorites: this.state.favorites,
            stats: this.state.stats,
            exportedAt: new Date().toISOString()
        };
    }
    
    importState(importedState) {
        if (importedState.favorites) {
            this.setState({ favorites: importedState.favorites });
        }
        
        if (importedState.stats) {
            this.setState({ stats: importedState.stats });
        }
        
        Utils.showToast('Data berhasil diimpor', 'success');
    }
}

// Initialize state manager
const stateManager = new StateManager();