// UI Management Module
class UIManager {
    constructor() {
        this.currentModal = null;
        this.searchDebounced = null;
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.setupStateListeners();
        this.initializeSearch();
    }
    
    bindEvents() {
        // Navigation
        this.bindNavigationEvents();
        
        // Search
        this.bindSearchEvents();
        
        // Modal
        this.bindModalEvents();
        
        // Book interactions
        this.bindBookEvents();
        
        // Keyboard shortcuts
        this.bindKeyboardEvents();
    }
    
    bindNavigationEvents() {
        // Navigation is now handled by NavigationManager
        // Keep this method for compatibility but delegate to NavigationManager
        if (window.navigationManager) {
            // Navigation events are handled in NavigationManager
            return;
        }
        
        // Fallback navigation (if NavigationManager is not available)
        document.querySelectorAll('[data-page]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = btn.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
            });
        });
    }
    
    bindSearchEvents() {
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const loadMoreBtn = document.getElementById('load-more-btn');
        const categoryFilter = document.getElementById('category-filter');
        const sourceFilter = document.getElementById('source-filter');
        const sortFilter = document.getElementById('sort-filter');
        const gridViewBtn = document.getElementById('grid-view');
        const listViewBtn = document.getElementById('list-view');
        
        if (searchInput) {
            // Debounced search
            this.searchDebounced = Utils.debounce((query) => {
                if (query.trim().length >= 2) {
                    this.performSearch(query);
                }
            }, CONFIG.UI.DEBOUNCE_DELAY);
            
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value;
                stateManager.setSearchQuery(query);
                
                if (query.trim().length === 0) {
                    this.clearSearchResults();
                } else {
                    this.searchDebounced(query);
                }
            });
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const query = e.target.value.trim();
                    if (query) {
                        this.performSearch(query);
                    }
                }
            });
        }
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                const query = searchInput.value.trim();
                if (query) {
                    this.performSearch(query);
                }
            });
        }
        
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.loadMoreResults();
            });
        }
        
        // Filter events
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                this.applyFilters();
            });
        }
        
        if (sourceFilter) {
            sourceFilter.addEventListener('change', () => {
                this.applyFilters();
            });
        }
        
        if (sortFilter) {
            sortFilter.addEventListener('change', () => {
                this.applySorting();
            });
        }
        
        // View toggle events
        if (gridViewBtn) {
            gridViewBtn.addEventListener('click', () => {
                this.setViewMode('grid');
            });
        }
        
        if (listViewBtn) {
            listViewBtn.addEventListener('click', () => {
                this.setViewMode('list');
            });
        }
    }
    
    bindModalEvents() {
        const modal = document.getElementById('book-modal');
        const closeBtn = document.getElementById('close-modal');
        
        if (modal) {
            // Close modal on background click
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeModal();
            });
        }
        
        // Favorite toggle in modal
        const toggleFavoriteBtn = document.getElementById('toggle-favorite');
        if (toggleFavoriteBtn) {
            toggleFavoriteBtn.addEventListener('click', () => {
                this.toggleModalFavorite();
            });
        }
    }
    
    bindBookEvents() {
        // Event delegation for dynamically created book cards
        document.addEventListener('click', (e) => {
            // Book card click
            const bookCard = e.target.closest('.book-card');
            if (bookCard && !e.target.closest('.favorite-btn') && !e.target.closest('.btn-read-small')) {
                const bookId = bookCard.dataset.bookId;
                if (bookId) {
                    this.showBookDetails(bookId);
                }
            }
            
            // Favorite button click
            const favoriteBtn = e.target.closest('.favorite-btn');
            if (favoriteBtn) {
                e.stopPropagation();
                const bookId = favoriteBtn.dataset.bookId;
                if (bookId) {
                    this.toggleFavorite(bookId);
                }
            }
            
            // Read button click
            const readBtn = e.target.closest('.btn-read-small');
            if (readBtn) {
                e.stopPropagation();
                const bookId = readBtn.dataset.bookId;
                if (bookId) {
                    this.openReaderDirectly(bookId);
                }
            }
        });
    }
    
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            // Escape key to close modal
            if (e.key === 'Escape' && this.currentModal) {
                this.closeModal();
            }
            
            // Ctrl/Cmd + K to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.getElementById('search-input');
                if (searchInput) {
                    this.navigateToPage('catalog');
                    setTimeout(() => searchInput.focus(), 100);
                }
            }
        });
    }
    
    setupStateListeners() {
        // Listen to page changes
        stateManager.subscribe('currentPage', (newPage) => {
            this.updateActivePage(newPage);
        });
        
        // Listen to favorites changes
        stateManager.subscribe('favorites', () => {
            this.updateFavoriteButtons();
            this.updateFavoritesPage();
        });
        
        // Listen to stats changes
        stateManager.subscribe('stats', (newStats) => {
            this.updateStatsDisplay(newStats);
        });
        
        // Listen to search results changes
        stateManager.subscribe('searchResults', (newResults) => {
            this.updateSearchResults(newResults);
        });
        
        // Listen to loading state changes
        stateManager.subscribe('isLoading', (isLoading) => {
            this.updateLoadingState(isLoading);
        });
    }
    
    initializeSearch() {
        // Load trending books on dashboard
        this.loadTrendingBooks();
    }
    
    // Navigation methods
    navigateToPage(page) {
        stateManager.setCurrentPage(page);
    }
    
    updateActivePage(page) {
        // Navigation active state is now handled by NavigationManager
        
        // Update page content
        document.querySelectorAll('.page').forEach(pageEl => {
            pageEl.classList.toggle('active', pageEl.id === `${page}-page`);
        });
        
        // Page-specific initialization
        switch (page) {
            case 'dashboard':
                this.initializeDashboard();
                break;
            case 'catalog':
                this.initializeCatalog();
                break;
            case 'favorites':
                this.initializeFavorites();
                break;
            case 'lists':
                this.initializeLists();
                break;
            case 'stats':
                this.initializeStats();
                break;
            case 'settings':
                this.initializeSettings();
                break;
        }
        
        // Update navigation badges
        if (window.navigationManager) {
            window.navigationManager.updateBadges();
        }
    }
    
    // Page initialization methods
    initializeDashboard() {
        this.loadTrendingBooks();
        this.loadReadingHistory();
        this.updateStatsDisplay(stateManager.getStats());
    }
    
    initializeCatalog() {
        const searchInput = document.getElementById('search-input');
        
        // Load saved view mode
        const savedViewMode = Utils.storage.get('view_mode', 'grid');
        this.setViewMode(savedViewMode);
        
        if (searchInput && !searchInput.value) {
            // Show some default books from multiple categories
            this.loadDefaultBooks();
        }
    }
    
    async loadDefaultBooks() {
        try {
            const categories = ['programming', 'science', 'fiction'];
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            await this.performSearch(randomCategory);
        } catch (error) {
            console.error('Error loading default books:', error);
        }
    }
    
    initializeFavorites() {
        this.updateFavoritesPage();
    }
    
    initializeLists() {
        if (window.advancedFeatures) {
            window.advancedFeatures.updateReadingListsDisplay();
        }
    }
    
    initializeStats() {
        if (window.advancedFeatures) {
            window.advancedFeatures.updateGoalDisplay();
            window.advancedFeatures.updateStatsDisplay();
        }
    }
    
    initializeSettings() {
        // Load current settings
        const yearlyGoal = Utils.storage.get('reading_goals', { yearly: 12 }).yearly;
        const dailyReminder = Utils.storage.get('daily_reminder', false);
        
        const yearlyGoalInput = document.getElementById('yearly-goal');
        const dailyReminderToggle = document.getElementById('daily-reminder');
        
        if (yearlyGoalInput) yearlyGoalInput.value = yearlyGoal;
        if (dailyReminderToggle) dailyReminderToggle.checked = dailyReminder;
    }
    
    // Search methods
    async performSearch(query, page = 1) {
        if (!query || query.trim().length === 0) return;
        
        try {
            stateManager.setLoading(true);
            
            if (page === 1) {
                stateManager.clearSearchResults();
                this.showSearchSkeleton();
            }
            
            const result = await apiService.searchBooks(query, page);
            
            stateManager.setSearchResults(result.books, page > 1);
            stateManager.setSearchPage(page);
            stateManager.setHasMoreResults(result.hasMore);
            
            if (page === 1) {
                stateManager.incrementSearchCount();
            }
            
            // Navigate to catalog if not already there
            if (stateManager.getCurrentPage() !== 'catalog') {
                this.navigateToPage('catalog');
            }
            
        } catch (error) {
            console.error('Search error:', error);
            Utils.showToast(error.message || 'Gagal mencari buku', 'error');
            this.showSearchError(error.message);
        } finally {
            stateManager.setLoading(false);
        }
    }
    
    async loadMoreResults() {
        const state = stateManager.getState();
        if (state.isLoading || !state.hasMoreResults) return;
        
        const nextPage = state.currentSearchPage + 1;
        await this.performSearch(state.searchQuery, nextPage);
    }
    
    clearSearchResults() {
        stateManager.clearSearchResults();
        const booksGrid = document.getElementById('books-grid');
        if (booksGrid) {
            booksGrid.innerHTML = '';
        }
    }
    
    // Book display methods
    async loadTrendingBooks() {
        try {
            const trendingBooks = await apiService.getTrendingBooks(8);
            this.displayRecentBooks(trendingBooks);
        } catch (error) {
            console.error('Error loading trending books:', error);
        }
    }
    
    displayRecentBooks(books) {
        const container = document.getElementById('recent-books-grid');
        if (!container) return;
        
        if (books.length === 0) {
            container.innerHTML = '<p class="text-muted">Tidak ada buku untuk ditampilkan</p>';
            return;
        }
        
        container.innerHTML = books.map(book => this.createBookCard(book)).join('');
    }
    
    loadReadingHistory() {
        const history = Utils.storage.get('reading_history', []);
        this.displayReadingHistory(history.slice(0, 6)); // Show last 6 books
    }
    
    displayReadingHistory(history) {
        const container = document.getElementById('reading-history-grid');
        if (!container) return;
        
        if (history.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-book-open"></i>
                    <p>Belum ada riwayat baca</p>
                    <small>Mulai baca buku untuk melihat riwayat</small>
                </div>
            `;
            return;
        }
        
        container.innerHTML = history.map(item => this.createHistoryCard(item)).join('');
    }
    
    createHistoryCard(item) {
        return `
            <div class="book-card history-card" data-book-id="${item.bookId}">
                <div class="book-cover">
                    <img src="${item.coverUrl}" alt="${Utils.sanitizeHtml(item.title)}" 
                         onerror="this.src='${CONFIG.DEFAULTS.COVER_IMAGE}'">
                    <div class="reading-badge">
                        <i class="fas fa-book-open"></i>
                    </div>
                </div>
                <div class="book-info">
                    <h3 class="book-title">${Utils.sanitizeHtml(item.title)}</h3>
                    <p class="book-author">${Utils.sanitizeHtml(item.authors)}</p>
                    <p class="last-read">Terakhir dibaca: ${Utils.formatDate(item.lastRead)}</p>
                    <div class="book-card-actions">
                        <button class="btn-read-small" data-book-id="${item.bookId}" title="Lanjut Baca">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    updateSearchResults(results) {
        const booksGrid = document.getElementById('books-grid');
        const loadMoreContainer = document.getElementById('load-more-container');
        const resultsCount = document.getElementById('results-count');
        
        if (!booksGrid) return;
        
        // Update results count
        if (resultsCount) {
            const count = results.length;
            resultsCount.textContent = `${count} hasil ditemukan`;
        }
        
        if (results.length === 0) {
            booksGrid.innerHTML = this.createEmptySearchState();
            if (loadMoreContainer) {
                loadMoreContainer.classList.add('hidden');
            }
            return;
        }
        
        booksGrid.innerHTML = results.map(book => this.createBookCard(book)).join('');
        
        // Update load more button
        if (loadMoreContainer) {
            const state = stateManager.getState();
            loadMoreContainer.classList.toggle('hidden', !state.hasMoreResults);
        }
    }
    
    applyFilters() {
        const state = stateManager.getState();
        let filteredResults = [...state.searchResults];
        
        // Category filter
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter && categoryFilter.value) {
            const category = categoryFilter.value.toLowerCase();
            filteredResults = filteredResults.filter(book => 
                book.subjects.some(subject => 
                    subject.toLowerCase().includes(category)
                )
            );
        }
        
        // Source filter
        const sourceFilter = document.getElementById('source-filter');
        if (sourceFilter && sourceFilter.value) {
            const source = sourceFilter.value;
            filteredResults = filteredResults.filter(book => 
                book.source === source
            );
        }
        
        // Apply sorting
        filteredResults = this.sortResults(filteredResults);
        
        // Update display
        this.updateSearchResults(filteredResults);
    }
    
    applySorting() {
        const state = stateManager.getState();
        const sortedResults = this.sortResults([...state.searchResults]);
        this.updateSearchResults(sortedResults);
    }
    
    sortResults(results) {
        const sortFilter = document.getElementById('sort-filter');
        if (!sortFilter) return results;
        
        const sortBy = sortFilter.value;
        
        return results.sort((a, b) => {
            switch (sortBy) {
                case 'title':
                    return a.title.localeCompare(b.title);
                case 'author':
                    return a.authors.localeCompare(b.authors);
                case 'year':
                    const yearA = a.publishYear || 0;
                    const yearB = b.publishYear || 0;
                    return yearB - yearA; // Newest first
                case 'relevance':
                default:
                    return 0; // Keep original order
            }
        });
    }
    
    setViewMode(mode) {
        const booksGrid = document.getElementById('books-grid');
        const gridViewBtn = document.getElementById('grid-view');
        const listViewBtn = document.getElementById('list-view');
        
        if (!booksGrid) return;
        
        // Update grid class
        booksGrid.classList.toggle('list-view', mode === 'list');
        
        // Update active button
        if (gridViewBtn && listViewBtn) {
            gridViewBtn.classList.toggle('active', mode === 'grid');
            listViewBtn.classList.toggle('active', mode === 'list');
        }
        
        // Save preference
        Utils.storage.set('view_mode', mode);
    }
    
    createBookCard(book) {
        const isFavorite = stateManager.isFavorite(book.id);
        
        return `
            <div class="book-card" data-book-id="${book.id}">
                <div class="book-cover">
                    <img src="${book.coverUrl}" alt="${Utils.sanitizeHtml(book.title)}" 
                         onerror="this.src='${CONFIG.DEFAULTS.COVER_IMAGE}'">
                    <button class="favorite-btn ${isFavorite ? 'active' : ''}" 
                            data-book-id="${book.id}" 
                            title="${isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}">
                        <i class="fas fa-heart"></i>
                    </button>
                    ${book.source ? `<div class="book-source">${book.source}</div>` : ''}
                </div>
                <div class="book-info">
                    <h3 class="book-title">${Utils.sanitizeHtml(book.title)}</h3>
                    <p class="book-author">${Utils.sanitizeHtml(book.authors)}</p>
                    ${book.publishYear ? `<p class="book-year">${book.publishYear}</p>` : ''}
                    <div class="book-meta">
                        <div class="book-rating">
                            ${this.generateRating()}
                        </div>
                        ${book.pageCount ? `<span>${book.pageCount} hal</span>` : ''}
                    </div>
                    <div class="book-card-actions">
                        <button class="btn-read-small" data-book-id="${book.id}" title="Baca Buku">
                            <i class="fas fa-book-open"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    generateRating() {
        // Generate random rating for demo purposes
        const rating = (Math.random() * 2 + 3).toFixed(1); // 3.0 - 5.0
        const stars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
            if (i < stars) {
                starsHtml += '<i class="fas fa-star"></i>';
            } else if (i === stars && hasHalfStar) {
                starsHtml += '<i class="fas fa-star-half-alt"></i>';
            } else {
                starsHtml += '<i class="far fa-star"></i>';
            }
        }
        
        return `${starsHtml} <span>${rating}</span>`;
    }
    
    createSkeletonCard() {
        return `
            <div class="skeleton-card">
                <div class="skeleton-cover skeleton"></div>
                <div class="skeleton-info">
                    <div class="skeleton-title skeleton"></div>
                    <div class="skeleton-author skeleton"></div>
                    <div class="skeleton-year skeleton"></div>
                </div>
            </div>
        `;
    }
    
    showSearchSkeleton() {
        const booksGrid = document.getElementById('books-grid');
        if (!booksGrid) return;
        
        const skeletonCards = Array(CONFIG.UI.SKELETON_COUNT)
            .fill(null)
            .map(() => this.createSkeletonCard())
            .join('');
        
        booksGrid.innerHTML = skeletonCards;
    }
    
    createEmptySearchState() {
        return `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>Tidak Ada Hasil</h3>
                <p>Coba gunakan kata kunci yang berbeda</p>
            </div>
        `;
    }
    
    showSearchError(message) {
        const booksGrid = document.getElementById('books-grid');
        if (!booksGrid) return;
        
        booksGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Terjadi Kesalahan</h3>
                <p>${Utils.sanitizeHtml(message)}</p>
                <button class="btn-primary" onclick="location.reload()">
                    <i class="fas fa-refresh"></i>
                    Coba Lagi
                </button>
            </div>
        `;
    }
    
    // Favorites methods
    toggleFavorite(bookId) {
        const state = stateManager.getState();
        const book = state.searchResults.find(b => b.id === bookId) ||
                    state.recentBooks.find(b => b.id === bookId);
        
        if (!book) return;
        
        if (stateManager.isFavorite(bookId)) {
            stateManager.removeFromFavorites(bookId);
        } else {
            stateManager.addToFavorites(book);
        }
    }
    
    updateFavoriteButtons() {
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            const bookId = btn.dataset.bookId;
            const isFavorite = stateManager.isFavorite(bookId);
            
            btn.classList.toggle('active', isFavorite);
            btn.title = isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit';
        });
    }
    
    updateFavoritesPage() {
        const favoritesGrid = document.getElementById('favorites-grid');
        const emptyFavorites = document.getElementById('empty-favorites');
        
        if (!favoritesGrid || !emptyFavorites) return;
        
        const favorites = stateManager.getFavorites();
        
        if (favorites.length === 0) {
            favoritesGrid.innerHTML = '';
            emptyFavorites.classList.remove('hidden');
        } else {
            emptyFavorites.classList.add('hidden');
            favoritesGrid.innerHTML = favorites.map(book => this.createBookCard(book)).join('');
        }
    }
    
    // Modal methods
    async showBookDetails(bookId) {
        const state = stateManager.getState();
        let book = state.searchResults.find(b => b.id === bookId) ||
                  state.recentBooks.find(b => b.id === bookId) ||
                  state.favorites.find(b => b.id === bookId);
        
        if (!book) return;
        
        // Add to recent books
        stateManager.addToRecentBooks(book);
        
        try {
            // Try to get more details from API
            if (book.workKey) {
                const details = await apiService.getBookDetails(book.workKey.replace('/works/', ''));
                book = { ...book, ...details };
            }
        } catch (error) {
            console.error('Error loading book details:', error);
        }
        
        this.openModal(book);
    }
    
    openModal(book) {
        const modal = document.getElementById('book-modal');
        if (!modal) return;
        
        // Update modal content
        document.getElementById('modal-title').textContent = 'Detail Buku';
        document.getElementById('modal-cover').src = book.coverUrl;
        document.getElementById('modal-cover').alt = book.title;
        document.getElementById('modal-book-title').textContent = book.title;
        document.getElementById('modal-author').textContent = book.authors;
        document.getElementById('modal-year').textContent = book.publishYear || 'Tahun tidak diketahui';
        document.getElementById('modal-description').textContent = 
            book.description || 'Deskripsi tidak tersedia untuk buku ini.';
        
        // Update favorite button
        const toggleFavoriteBtn = document.getElementById('toggle-favorite');
        const isFavorite = stateManager.isFavorite(book.id);
        
        toggleFavoriteBtn.classList.toggle('active', isFavorite);
        toggleFavoriteBtn.querySelector('span').textContent = 
            isFavorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit';
        toggleFavoriteBtn.dataset.bookId = book.id;
        
        // Show modal
        modal.classList.add('show');
        this.currentModal = book;
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }
    
    closeModal() {
        const modal = document.getElementById('book-modal');
        if (!modal) return;
        
        modal.classList.remove('show');
        this.currentModal = null;
        
        // Restore body scroll
        document.body.style.overflow = '';
    }
    
    toggleModalFavorite() {
        if (!this.currentModal) return;
        
        this.toggleFavorite(this.currentModal.id);
        
        // Update modal favorite button
        const toggleFavoriteBtn = document.getElementById('toggle-favorite');
        const isFavorite = stateManager.isFavorite(this.currentModal.id);
        
        toggleFavoriteBtn.classList.toggle('active', isFavorite);
        toggleFavoriteBtn.querySelector('span').textContent = 
            isFavorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit';
    }
    
    async openReaderDirectly(bookId) {
        const state = stateManager.getState();
        let book = state.searchResults.find(b => b.id === bookId) ||
                  state.recentBooks.find(b => b.id === bookId) ||
                  state.favorites.find(b => b.id === bookId);
        
        // If not found in state, check reading history
        if (!book) {
            const history = Utils.storage.get('reading_history', []);
            const historyItem = history.find(h => h.bookId === bookId);
            if (historyItem) {
                book = {
                    id: historyItem.bookId,
                    title: historyItem.title,
                    authors: historyItem.authors,
                    coverUrl: historyItem.coverUrl
                };
            }
        }
        
        if (!book) return;
        
        // Set as current modal for reader
        this.currentModal = book;
        
        // Add to recent books
        stateManager.addToRecentBooks(book);
        
        // Open reader directly
        if (window.bookReader) {
            await window.bookReader.openReader();
        }
    }
    
    // Stats display
    updateStatsDisplay(stats) {
        const totalBooksEl = document.getElementById('total-books');
        const favoriteCountEl = document.getElementById('favorite-count');
        const searchCountEl = document.getElementById('search-count');
        
        if (totalBooksEl) totalBooksEl.textContent = stats.totalBooks || 0;
        if (favoriteCountEl) favoriteCountEl.textContent = stats.favoriteCount || 0;
        if (searchCountEl) searchCountEl.textContent = stats.searchCount || 0;
    }
    
    // Loading state
    updateLoadingState(isLoading) {
        const loadMoreBtn = document.getElementById('load-more-btn');
        
        if (loadMoreBtn) {
            loadMoreBtn.disabled = isLoading;
            if (isLoading) {
                loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memuat...';
            } else {
                loadMoreBtn.innerHTML = '<i class="fas fa-plus"></i> Muat Lebih Banyak';
            }
        }
    }
}

// Initialize UI manager
const uiManager = new UIManager();