// Advanced Features Module
class AdvancedFeatures {
    constructor() {
        this.readingLists = [];
        this.reviews = [];
        this.readingGoals = {
            yearly: 12,
            daily: 0,
            current: 0
        };
        this.readingStats = {
            totalBooksRead: 0,
            totalReadingTime: 0,
            readingStreak: 0,
            averageRating: 0.0
        };
        this.currentTheme = 'dark';
        this.currentBook = null;
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.bindEvents();
        this.initializeTheme();
    }
    
    loadData() {
        this.readingLists = Utils.storage.get('reading_lists', []);
        this.reviews = Utils.storage.get('book_reviews', []);
        this.readingGoals = Utils.storage.get('reading_goals', {
            yearly: 12,
            daily: 0,
            current: 0
        });
        this.readingStats = Utils.storage.get('reading_stats', {
            totalBooksRead: 0,
            totalReadingTime: 0,
            readingStreak: 0,
            averageRating: 0.0
        });
        this.currentTheme = Utils.storage.get('app_theme', 'dark');
    }
    
    bindEvents() {
        // Review modal events
        this.bindReviewEvents();
        
        // Reading list events
        this.bindListEvents();
        
        // Settings events
        this.bindSettingsEvents();
        
        // Goal events
        this.bindGoalEvents();
        
        // Theme events
        this.bindThemeEvents();
    }
    
    bindReviewEvents() {
        const reviewBookBtn = document.getElementById('review-book');
        const closeReviewBtn = document.getElementById('close-review-modal');
        const cancelReviewBtn = document.getElementById('cancel-review');
        const saveReviewBtn = document.getElementById('save-review');
        const starRating = document.querySelectorAll('.star-rating i');
        
        if (reviewBookBtn) {
            reviewBookBtn.addEventListener('click', () => this.openReviewModal());
        }
        
        if (closeReviewBtn) {
            closeReviewBtn.addEventListener('click', () => this.closeReviewModal());
        }
        
        if (cancelReviewBtn) {
            cancelReviewBtn.addEventListener('click', () => this.closeReviewModal());
        }
        
        if (saveReviewBtn) {
            saveReviewBtn.addEventListener('click', () => this.saveReview());
        }
        
        // Star rating events
        starRating.forEach((star, index) => {
            star.addEventListener('click', () => this.setRating(index + 1));
            star.addEventListener('mouseenter', () => this.highlightStars(index + 1));
        });
        
        const starContainer = document.querySelector('.star-rating');
        if (starContainer) {
            starContainer.addEventListener('mouseleave', () => this.resetStarHighlight());
        }
    }
    
    bindListEvents() {
        const createListBtn = document.getElementById('create-list-btn');
        const createFirstListBtn = document.getElementById('create-first-list');
        const closeCreateListBtn = document.getElementById('close-create-list-modal');
        const cancelCreateListBtn = document.getElementById('cancel-create-list');
        const createListForm = document.getElementById('create-list-form');
        const addToListBtn = document.getElementById('add-to-list');
        const closeAddToListBtn = document.getElementById('close-add-to-list-modal');
        const createNewListFromAddBtn = document.getElementById('create-new-list-from-add');
        
        if (createListBtn) {
            createListBtn.addEventListener('click', () => this.openCreateListModal());
        }
        
        if (createFirstListBtn) {
            createFirstListBtn.addEventListener('click', () => this.openCreateListModal());
        }
        
        if (closeCreateListBtn) {
            closeCreateListBtn.addEventListener('click', () => this.closeCreateListModal());
        }
        
        if (cancelCreateListBtn) {
            cancelCreateListBtn.addEventListener('click', () => this.closeCreateListModal());
        }
        
        if (createListForm) {
            createListForm.addEventListener('submit', (e) => this.createReadingList(e));
        }
        
        if (addToListBtn) {
            addToListBtn.addEventListener('click', () => this.openAddToListModal());
        }
        
        if (closeAddToListBtn) {
            closeAddToListBtn.addEventListener('click', () => this.closeAddToListModal());
        }
        
        if (createNewListFromAddBtn) {
            createNewListFromAddBtn.addEventListener('click', () => {
                this.closeAddToListModal();
                this.openCreateListModal();
            });
        }
        
        // Icon selector events
        document.querySelectorAll('.icon-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.icon-option').forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
            });
        });
    }
    
    bindSettingsEvents() {
        const exportDataBtn = document.getElementById('export-data-btn');
        const importDataBtn = document.getElementById('import-data-btn');
        const importFileInput = document.getElementById('import-file');
        const clearDataBtn = document.getElementById('clear-data-btn');
        const yearlyGoalInput = document.getElementById('yearly-goal');
        const dailyReminderToggle = document.getElementById('daily-reminder');
        
        if (exportDataBtn) {
            exportDataBtn.addEventListener('click', () => this.exportAllData());
        }
        
        if (importDataBtn) {
            importDataBtn.addEventListener('click', () => importFileInput.click());
        }
        
        if (importFileInput) {
            importFileInput.addEventListener('change', (e) => this.importAllData(e));
        }
        
        if (clearDataBtn) {
            clearDataBtn.addEventListener('click', () => this.clearAllData());
        }
        
        if (yearlyGoalInput) {
            yearlyGoalInput.addEventListener('change', (e) => {
                this.readingGoals.yearly = parseInt(e.target.value);
                this.saveData();
                this.updateGoalDisplay();
            });
        }
        
        if (dailyReminderToggle) {
            dailyReminderToggle.addEventListener('change', (e) => {
                Utils.storage.set('daily_reminder', e.target.checked);
                if (e.target.checked) {
                    this.setupDailyReminder();
                }
            });
        }
    }
    
    bindGoalEvents() {
        const editGoalBtn = document.getElementById('edit-goal-btn');
        const closeGoalBtn = document.getElementById('close-goal-modal');
        const cancelGoalBtn = document.getElementById('cancel-goal');
        const goalForm = document.getElementById('goal-form');
        
        if (editGoalBtn) {
            editGoalBtn.addEventListener('click', () => this.openGoalModal());
        }
        
        if (closeGoalBtn) {
            closeGoalBtn.addEventListener('click', () => this.closeGoalModal());
        }
        
        if (cancelGoalBtn) {
            cancelGoalBtn.addEventListener('click', () => this.closeGoalModal());
        }
        
        if (goalForm) {
            goalForm.addEventListener('submit', (e) => this.saveGoal(e));
        }
    }
    
    bindThemeEvents() {
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const theme = e.currentTarget.dataset.theme;
                this.setTheme(theme);
            });
        });
    }
    
    // Review System
    openReviewModal() {
        if (!uiManager.currentModal) return;
        
        this.currentBook = uiManager.currentModal;
        const modal = document.getElementById('review-modal');
        
        // Update modal content
        document.getElementById('review-book-cover').src = this.currentBook.coverUrl;
        document.getElementById('review-book-title').textContent = this.currentBook.title;
        document.getElementById('review-book-author').textContent = this.currentBook.authors;
        
        // Load existing review if any
        const existingReview = this.reviews.find(r => r.bookId === this.currentBook.id);
        if (existingReview) {
            this.setRating(existingReview.rating);
            document.getElementById('review-text').value = existingReview.review;
        } else {
            this.resetReviewForm();
        }
        
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    closeReviewModal() {
        const modal = document.getElementById('review-modal');
        modal.classList.remove('show');
        document.body.style.overflow = '';
        this.resetReviewForm();
    }
    
    resetReviewForm() {
        document.querySelectorAll('.star-rating i').forEach(star => {
            star.classList.remove('active');
        });
        document.getElementById('rating-text').textContent = 'Pilih rating';
        document.getElementById('review-text').value = '';
        this.currentRating = 0;
    }
    
    setRating(rating) {
        this.currentRating = rating;
        const stars = document.querySelectorAll('.star-rating i');
        const ratingText = document.getElementById('rating-text');
        
        stars.forEach((star, index) => {
            star.classList.toggle('active', index < rating);
        });
        
        const ratingTexts = ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Sangat Bagus'];
        ratingText.textContent = ratingTexts[rating] || 'Pilih rating';
    }
    
    highlightStars(rating) {
        const stars = document.querySelectorAll('.star-rating i');
        stars.forEach((star, index) => {
            star.style.color = index < rating ? '#fbbf24' : '';
        });
    }
    
    resetStarHighlight() {
        const stars = document.querySelectorAll('.star-rating i');
        stars.forEach((star, index) => {
            star.style.color = index < this.currentRating ? '#fbbf24' : '';
        });
    }
    
    saveReview() {
        if (!this.currentBook || !this.currentRating) {
            Utils.showToast('Pilih rating terlebih dahulu', 'error');
            return;
        }
        
        const reviewText = document.getElementById('review-text').value.trim();
        
        const review = {
            id: Utils.generateId(),
            bookId: this.currentBook.id,
            bookTitle: this.currentBook.title,
            bookAuthor: this.currentBook.authors,
            bookCover: this.currentBook.coverUrl,
            rating: this.currentRating,
            review: reviewText,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        // Update existing review or add new one
        const existingIndex = this.reviews.findIndex(r => r.bookId === this.currentBook.id);
        if (existingIndex > -1) {
            this.reviews[existingIndex] = { ...this.reviews[existingIndex], ...review, updatedAt: new Date().toISOString() };
            Utils.showToast('Review berhasil diperbarui', 'success');
        } else {
            this.reviews.push(review);
            Utils.showToast('Review berhasil disimpan', 'success');
        }
        
        this.saveData();
        this.updateStats();
        this.closeReviewModal();
    }
    
    // Reading Lists System
    openCreateListModal() {
        const modal = document.getElementById('create-list-modal');
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // Reset form
        document.getElementById('create-list-form').reset();
        document.querySelectorAll('.icon-option').forEach(opt => opt.classList.remove('active'));
        document.querySelector('.icon-option').classList.add('active');
    }
    
    closeCreateListModal() {
        const modal = document.getElementById('create-list-modal');
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
    
    createReadingList(e) {
        e.preventDefault();
        
        const name = document.getElementById('list-name').value.trim();
        const description = document.getElementById('list-description').value.trim();
        const selectedIcon = document.querySelector('.icon-option.active');
        const icon = selectedIcon ? selectedIcon.dataset.icon : 'fas fa-list';
        
        if (!name) {
            Utils.showToast('Nama daftar wajib diisi', 'error');
            return;
        }
        
        const newList = {
            id: Utils.generateId(),
            name,
            description,
            icon,
            books: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.readingLists.push(newList);
        this.saveData();
        this.updateReadingListsDisplay();
        this.closeCreateListModal();
        
        Utils.showToast(`Daftar "${name}" berhasil dibuat`, 'success');
    }
    
    openAddToListModal() {
        if (!uiManager.currentModal) return;
        
        this.currentBook = uiManager.currentModal;
        const modal = document.getElementById('add-to-list-modal');
        
        // Update modal content
        document.getElementById('add-book-cover').src = this.currentBook.coverUrl;
        document.getElementById('add-book-title').textContent = this.currentBook.title;
        document.getElementById('add-book-author').textContent = this.currentBook.authors;
        
        // Load available lists
        this.loadAvailableLists();
        
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    closeAddToListModal() {
        const modal = document.getElementById('add-to-list-modal');
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
    
    loadAvailableLists() {
        const container = document.getElementById('available-lists');
        
        if (this.readingLists.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-list-alt"></i>
                    <p>Belum ada daftar baca</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.readingLists.map(list => `
            <div class="list-option" data-list-id="${list.id}">
                <i class="${list.icon}"></i>
                <div class="list-info">
                    <h4>${Utils.sanitizeHtml(list.name)}</h4>
                    <p>${list.books.length} buku</p>
                </div>
            </div>
        `).join('');
        
        // Bind click events
        container.querySelectorAll('.list-option').forEach(option => {
            option.addEventListener('click', () => {
                const listId = option.dataset.listId;
                this.addBookToList(listId);
            });
        });
    }
    
    addBookToList(listId) {
        const list = this.readingLists.find(l => l.id === listId);
        if (!list || !this.currentBook) return;
        
        // Check if book already in list
        if (list.books.some(book => book.id === this.currentBook.id)) {
            Utils.showToast('Buku sudah ada dalam daftar ini', 'warning');
            return;
        }
        
        // Add book to list
        list.books.push({
            id: this.currentBook.id,
            title: this.currentBook.title,
            authors: this.currentBook.authors,
            coverUrl: this.currentBook.coverUrl,
            addedAt: new Date().toISOString()
        });
        
        list.updatedAt = new Date().toISOString();
        
        this.saveData();
        this.updateReadingListsDisplay();
        this.closeAddToListModal();
        
        Utils.showToast(`Buku ditambahkan ke "${list.name}"`, 'success');
    }
    
    updateReadingListsDisplay() {
        const container = document.getElementById('reading-lists');
        const emptyState = document.getElementById('empty-lists');
        
        if (!container) return;
        
        if (this.readingLists.length === 0) {
            container.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }
        
        if (emptyState) emptyState.classList.add('hidden');
        
        container.innerHTML = this.readingLists.map(list => `
            <div class="list-card" data-list-id="${list.id}">
                <div class="list-header">
                    <div class="list-icon">
                        <i class="${list.icon}"></i>
                    </div>
                    <div class="list-info">
                        <h3>${Utils.sanitizeHtml(list.name)}</h3>
                        <p>${Utils.sanitizeHtml(list.description || 'Tidak ada deskripsi')}</p>
                    </div>
                </div>
                <div class="list-stats">
                    <span class="list-count">${list.books.length} buku</span>
                    <div class="list-actions">
                        <button class="btn-icon edit-list" data-list-id="${list.id}" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon delete-list" data-list-id="${list.id}" title="Hapus">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Bind events
        container.querySelectorAll('.delete-list').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const listId = btn.dataset.listId;
                this.deleteReadingList(listId);
            });
        });
    }
    
    deleteReadingList(listId) {
        const list = this.readingLists.find(l => l.id === listId);
        if (!list) return;
        
        if (confirm(`Hapus daftar "${list.name}"? Tindakan ini tidak dapat dibatalkan.`)) {
            this.readingLists = this.readingLists.filter(l => l.id !== listId);
            this.saveData();
            this.updateReadingListsDisplay();
            Utils.showToast('Daftar berhasil dihapus', 'success');
        }
    }
    
    // Goals System
    openGoalModal() {
        const modal = document.getElementById('goal-modal');
        
        // Load current values
        document.getElementById('goal-books').value = this.readingGoals.yearly;
        document.getElementById('goal-pages').value = this.readingGoals.daily || '';
        
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    closeGoalModal() {
        const modal = document.getElementById('goal-modal');
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
    
    saveGoal(e) {
        e.preventDefault();
        
        const yearlyGoal = parseInt(document.getElementById('goal-books').value);
        const dailyGoal = parseInt(document.getElementById('goal-pages').value) || 0;
        
        this.readingGoals.yearly = yearlyGoal;
        this.readingGoals.daily = dailyGoal;
        
        this.saveData();
        this.updateGoalDisplay();
        this.closeGoalModal();
        
        Utils.showToast('Target baca berhasil disimpan', 'success');
    }
    
    updateGoalDisplay() {
        const booksReadEl = document.getElementById('books-read');
        const booksGoalEl = document.getElementById('books-goal');
        const goalProgressFill = document.getElementById('goal-progress-fill');
        const goalStatus = document.getElementById('goal-status');
        
        if (booksReadEl) booksReadEl.textContent = this.readingGoals.current;
        if (booksGoalEl) booksGoalEl.textContent = this.readingGoals.yearly;
        
        const progress = (this.readingGoals.current / this.readingGoals.yearly) * 100;
        
        if (goalProgressFill) {
            goalProgressFill.style.width = `${Math.min(progress, 100)}%`;
        }
        
        if (goalStatus) {
            goalStatus.textContent = `${Math.round(progress)}% tercapai`;
        }
    }
    
    // Theme System
    initializeTheme() {
        this.setTheme(this.currentTheme);
        
        // Update theme selector
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.toggle('active', option.dataset.theme === this.currentTheme);
        });
    }
    
    setTheme(theme) {
        this.currentTheme = theme;
        
        // Apply theme to document
        document.documentElement.setAttribute('data-theme', theme);
        
        // Update active theme button
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.toggle('active', option.dataset.theme === theme);
        });
        
        // Save preference
        Utils.storage.set('app_theme', theme);
    }
    
    // Statistics System
    updateStats() {
        // Calculate stats from reviews and reading history
        const readingHistory = Utils.storage.get('reading_history', []);
        
        this.readingStats.totalBooksRead = readingHistory.length;
        this.readingStats.averageRating = this.calculateAverageRating();
        this.readingStats.totalReadingTime = this.calculateTotalReadingTime();
        this.readingStats.readingStreak = this.calculateReadingStreak();
        
        this.saveData();
        this.updateStatsDisplay();
    }
    
    calculateAverageRating() {
        if (this.reviews.length === 0) return 0;
        const total = this.reviews.reduce((sum, review) => sum + review.rating, 0);
        return (total / this.reviews.length).toFixed(1);
    }
    
    calculateTotalReadingTime() {
        // This would be calculated from actual reading sessions
        // For now, estimate based on books read
        return this.readingStats.totalBooksRead * 5; // 5 hours per book average
    }
    
    calculateReadingStreak() {
        // Calculate consecutive days of reading
        const readingHistory = Utils.storage.get('reading_history', []);
        if (readingHistory.length === 0) return 0;
        
        // Simple implementation - count unique days in last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const recentReading = readingHistory.filter(item => 
            new Date(item.lastRead) > thirtyDaysAgo
        );
        
        const uniqueDays = new Set(
            recentReading.map(item => 
                new Date(item.lastRead).toDateString()
            )
        );
        
        return uniqueDays.size;
    }
    
    updateStatsDisplay() {
        const totalBooksEl = document.getElementById('total-books-read');
        const totalTimeEl = document.getElementById('total-reading-time');
        const streakEl = document.getElementById('reading-streak');
        const avgRatingEl = document.getElementById('avg-rating');
        
        if (totalBooksEl) totalBooksEl.textContent = this.readingStats.totalBooksRead;
        if (totalTimeEl) totalTimeEl.textContent = `${this.readingStats.totalReadingTime}h`;
        if (streakEl) streakEl.textContent = this.readingStats.readingStreak;
        if (avgRatingEl) avgRatingEl.textContent = this.readingStats.averageRating;
    }
    
    // Data Management
    exportAllData() {
        const allData = {
            readingLists: this.readingLists,
            reviews: this.reviews,
            readingGoals: this.readingGoals,
            readingStats: this.readingStats,
            favorites: stateManager.getFavorites(),
            readingHistory: Utils.storage.get('reading_history', []),
            searchHistory: Utils.storage.get('search_history', []),
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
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
    
    importAllData(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                
                // Validate data structure
                if (!data.version) {
                    throw new Error('Format file tidak valid');
                }
                
                // Import data
                if (data.readingLists) this.readingLists = data.readingLists;
                if (data.reviews) this.reviews = data.reviews;
                if (data.readingGoals) this.readingGoals = data.readingGoals;
                if (data.readingStats) this.readingStats = data.readingStats;
                
                // Import other data
                if (data.favorites) {
                    stateManager.setState({ favorites: data.favorites });
                }
                if (data.readingHistory) {
                    Utils.storage.set('reading_history', data.readingHistory);
                }
                if (data.searchHistory) {
                    Utils.storage.set('search_history', data.searchHistory);
                }
                
                this.saveData();
                this.updateAllDisplays();
                
                Utils.showToast('Data berhasil diimpor', 'success');
                
                // Refresh page to update all components
                setTimeout(() => location.reload(), 1000);
                
            } catch (error) {
                console.error('Import error:', error);
                Utils.showToast('Gagal mengimpor data: ' + error.message, 'error');
            }
        };
        
        reader.readAsText(file);
        e.target.value = ''; // Reset file input
    }
    
    clearAllData() {
        if (!confirm('Hapus semua data? Tindakan ini tidak dapat dibatalkan!')) {
            return;
        }
        
        if (!confirm('Anda yakin? Semua daftar baca, review, dan riwayat akan hilang!')) {
            return;
        }
        
        // Clear all data
        this.readingLists = [];
        this.reviews = [];
        this.readingGoals = { yearly: 12, daily: 0, current: 0 };
        this.readingStats = { totalBooksRead: 0, totalReadingTime: 0, readingStreak: 0, averageRating: 0.0 };
        
        // Clear localStorage
        const keysToKeep = ['library_user', 'library_users', 'app_theme'];
        const allKeys = Object.keys(localStorage);
        
        allKeys.forEach(key => {
            if (!keysToKeep.includes(key)) {
                localStorage.removeItem(key);
            }
        });
        
        // Clear state manager
        stateManager.setState({ 
            favorites: [],
            searchResults: [],
            recentBooks: []
        });
        
        Utils.showToast('Semua data berhasil dihapus', 'success');
        
        // Refresh page
        setTimeout(() => location.reload(), 1000);
    }
    
    setupDailyReminder() {
        // This would set up browser notifications for daily reading reminders
        if ('Notification' in window) {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    Utils.showToast('Pengingat harian diaktifkan', 'success');
                }
            });
        }
    }
    
    updateAllDisplays() {
        this.updateReadingListsDisplay();
        this.updateGoalDisplay();
        this.updateStatsDisplay();
    }
    
    saveData() {
        Utils.storage.set('reading_lists', this.readingLists);
        Utils.storage.set('book_reviews', this.reviews);
        Utils.storage.set('reading_goals', this.readingGoals);
        Utils.storage.set('reading_stats', this.readingStats);
    }
    
    // Public methods for other modules
    getReadingLists() {
        return [...this.readingLists];
    }
    
    getReviews() {
        return [...this.reviews];
    }
    
    getBookReview(bookId) {
        return this.reviews.find(r => r.bookId === bookId);
    }
    
    incrementBooksRead() {
        this.readingGoals.current++;
        this.updateStats();
        this.updateGoalDisplay();
    }
}

// Initialize advanced features
const advancedFeatures = new AdvancedFeatures();