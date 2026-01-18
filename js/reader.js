// Book Reader Module
class BookReader {
    constructor() {
        this.currentBook = null;
        this.currentPage = 1;
        this.totalPages = 1;
        this.bookContent = [];
        this.settings = {
            fontSize: 16,
            theme: 'dark',
            columnWidth: 80,
            lineHeight: 1.6
        };
        this.bookmarks = [];
        this.notes = [];
        this.readingStartTime = null;
        this.isFullscreen = false;
        
        this.init();
    }
    
    init() {
        this.loadSettings();
        this.bindEvents();
        this.loadBookmarks();
        this.loadNotes();
    }
    
    bindEvents() {
        // Reader controls
        const closeReaderBtn = document.getElementById('close-reader');
        const readerSettingsBtn = document.getElementById('reader-settings');
        const fullscreenBtn = document.getElementById('reader-fullscreen');
        const readBookBtn = document.getElementById('read-book');
        
        if (closeReaderBtn) {
            closeReaderBtn.addEventListener('click', () => this.closeReader());
        }
        
        if (readerSettingsBtn) {
            readerSettingsBtn.addEventListener('click', () => this.toggleSettings());
        }
        
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        }
        
        if (readBookBtn) {
            readBookBtn.addEventListener('click', () => this.openReader());
        }
        
        // Navigation
        const prevPageBtn = document.getElementById('prev-page');
        const nextPageBtn = document.getElementById('next-page');
        
        if (prevPageBtn) {
            prevPageBtn.addEventListener('click', () => this.previousPage());
        }
        
        if (nextPageBtn) {
            nextPageBtn.addEventListener('click', () => this.nextPage());
        }
        
        // Tabs
        document.querySelectorAll('.reader-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchTab(tabName);
            });
        });
        
        // Settings
        this.bindSettingsEvents();
        
        // Keyboard shortcuts
        this.bindKeyboardEvents();
        
        // Text selection for bookmarks/notes
        this.bindTextSelection();
    }
    
    bindSettingsEvents() {
        // Font size controls
        const decreaseFontBtn = document.getElementById('decrease-font');
        const increaseFontBtn = document.getElementById('increase-font');
        
        if (decreaseFontBtn) {
            decreaseFontBtn.addEventListener('click', () => this.changeFontSize(-1));
        }
        
        if (increaseFontBtn) {
            increaseFontBtn.addEventListener('click', () => this.changeFontSize(1));
        }
        
        // Theme selection
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.currentTarget.dataset.theme;
                this.changeTheme(theme);
            });
        });
        
        // Range inputs
        const columnWidthSlider = document.getElementById('column-width');
        const lineHeightSlider = document.getElementById('line-height');
        
        if (columnWidthSlider) {
            columnWidthSlider.addEventListener('input', (e) => {
                this.changeColumnWidth(e.target.value);
            });
        }
        
        if (lineHeightSlider) {
            lineHeightSlider.addEventListener('input', (e) => {
                this.changeLineHeight(e.target.value);
            });
        }
    }
    
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            if (!this.isReaderOpen()) return;
            
            switch (e.key) {
                case 'Escape':
                    this.closeReader();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousPage();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextPage();
                    break;
                case 'f':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        // TODO: Implement search in book
                    }
                    break;
                case 'b':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.addBookmark();
                    }
                    break;
                case 'F11':
                    e.preventDefault();
                    this.toggleFullscreen();
                    break;
            }
        });
    }
    
    bindTextSelection() {
        const readerText = document.getElementById('reader-text');
        if (!readerText) return;
        
        readerText.addEventListener('mouseup', () => {
            const selection = window.getSelection();
            if (selection.toString().trim().length > 0) {
                this.showSelectionMenu(selection);
            }
        });
    }
    
    async openReader() {
        if (!uiManager.currentModal) return;
        
        this.currentBook = uiManager.currentModal;
        this.readingStartTime = Date.now();
        
        // Close book detail modal
        uiManager.closeModal();
        
        // Show reader modal
        const readerModal = document.getElementById('reader-modal');
        if (readerModal) {
            readerModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
        
        // Update reader header
        this.updateReaderHeader();
        
        // Load book content
        await this.loadBookContent();
        
        // Initialize reader
        this.initializeReader();
        
        // Add to reading history
        this.addToReadingHistory();
    }
    
    closeReader() {
        const readerModal = document.getElementById('reader-modal');
        if (readerModal) {
            readerModal.classList.remove('show');
            document.body.style.overflow = '';
        }
        
        // Save reading progress
        this.saveReadingProgress();
        
        // Hide settings panel
        this.hideSettings();
        
        // Exit fullscreen if active
        if (this.isFullscreen) {
            this.exitFullscreen();
        }
    }
    
    updateReaderHeader() {
        const titleElement = document.getElementById('reader-book-title');
        const authorElement = document.getElementById('reader-book-author');
        
        if (titleElement && this.currentBook) {
            titleElement.textContent = this.currentBook.title;
        }
        
        if (authorElement && this.currentBook) {
            authorElement.textContent = this.currentBook.authors;
        }
    }
    
    async loadBookContent() {
        try {
            // Since we're using Open Library API which doesn't provide full text,
            // we'll generate sample content based on book information
            this.bookContent = this.generateSampleContent();
            this.totalPages = this.bookContent.length;
            
            // Update total pages display
            const totalPagesElement = document.getElementById('total-pages');
            if (totalPagesElement) {
                totalPagesElement.textContent = this.totalPages;
            }
            
            // Generate chapters
            this.generateChapters();
            
        } catch (error) {
            console.error('Error loading book content:', error);
            Utils.showToast('Gagal memuat konten buku', 'error');
        }
    }
    
    generateSampleContent() {
        // Generate sample book content based on book info
        const chapters = [
            'Pendahuluan',
            'Konsep Dasar',
            'Implementasi',
            'Studi Kasus',
            'Best Practices',
            'Troubleshooting',
            'Kesimpulan'
        ];
        
        const content = [];
        
        chapters.forEach((chapterTitle, index) => {
            // Chapter title page
            content.push({
                type: 'chapter',
                title: chapterTitle,
                content: `
                    <h1>Bab ${index + 1}</h1>
                    <h2>${chapterTitle}</h2>
                    <p>Ini adalah halaman pembuka untuk bab "${chapterTitle}" dari buku "${this.currentBook.title}" karya ${this.currentBook.authors}.</p>
                `
            });
            
            // Chapter content pages
            for (let i = 0; i < 3; i++) {
                content.push({
                    type: 'content',
                    chapter: chapterTitle,
                    content: `
                        <h3>Bagian ${i + 1}: ${chapterTitle}</h3>
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
                        
                        <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
                        
                        <blockquote>
                            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo."
                        </blockquote>
                        
                        <p>Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.</p>
                        
                        <h4>Poin Penting:</h4>
                        <p>Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur. Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur.</p>
                    `
                });
            }
        });
        
        return content;
    }
    
    generateChapters() {
        const chapterList = document.querySelector('.chapter-list');
        if (!chapterList) return;
        
        const chapters = [];
        let pageNumber = 1;
        
        this.bookContent.forEach((page, index) => {
            if (page.type === 'chapter') {
                chapters.push({
                    title: page.title,
                    page: index + 1
                });
            }
        });
        
        chapterList.innerHTML = chapters.map(chapter => `
            <div class="chapter-item" data-page="${chapter.page}">
                <div class="chapter-title">${chapter.title}</div>
                <div class="chapter-page">Halaman ${chapter.page}</div>
            </div>
        `).join('');
        
        // Bind chapter click events
        chapterList.querySelectorAll('.chapter-item').forEach(item => {
            item.addEventListener('click', () => {
                const page = parseInt(item.dataset.page);
                this.goToPage(page);
            });
        });
    }
    
    initializeReader() {
        // Load saved progress if exists
        const savedProgress = this.loadReadingProgress();
        if (savedProgress) {
            this.currentPage = savedProgress.currentPage;
            this.totalPages = savedProgress.totalPages;
        } else {
            this.currentPage = 1;
        }
        
        this.displayCurrentPage();
        this.updateNavigation();
        this.updateProgress();
        this.applySettings();
    }
    
    loadReadingProgress() {
        if (!this.currentBook) return null;
        
        const allProgress = Utils.storage.get('reading_progress', []);
        return allProgress.find(p => p.bookId === this.currentBook.id);
    }
    
    displayCurrentPage() {
        const readerText = document.getElementById('reader-text');
        const currentPageElement = document.getElementById('current-page');
        
        if (!readerText || !this.bookContent[this.currentPage - 1]) return;
        
        const pageContent = this.bookContent[this.currentPage - 1];
        readerText.innerHTML = pageContent.content;
        
        if (currentPageElement) {
            currentPageElement.textContent = this.currentPage;
        }
        
        // Update active chapter
        this.updateActiveChapter();
        
        // Scroll to top
        readerText.scrollTop = 0;
    }
    
    updateActiveChapter() {
        const chapterItems = document.querySelectorAll('.chapter-item');
        chapterItems.forEach(item => {
            const page = parseInt(item.dataset.page);
            item.classList.toggle('active', page <= this.currentPage && 
                (page === this.bookContent.length || 
                 !this.bookContent[page] || 
                 this.bookContent[page].type !== 'chapter' || 
                 page === this.currentPage));
        });
    }
    
    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            this.displayCurrentPage();
            this.updateNavigation();
            this.updateProgress();
        }
    }
    
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.displayCurrentPage();
            this.updateNavigation();
            this.updateProgress();
        }
    }
    
    goToPage(page) {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.displayCurrentPage();
            this.updateNavigation();
            this.updateProgress();
        }
    }
    
    updateNavigation() {
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');
        
        if (prevBtn) {
            prevBtn.disabled = this.currentPage <= 1;
        }
        
        if (nextBtn) {
            nextBtn.disabled = this.currentPage >= this.totalPages;
        }
    }
    
    updateProgress() {
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('reading-progress');
        const readingTime = document.getElementById('reading-time');
        
        const progress = (this.currentPage / this.totalPages) * 100;
        
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }
        
        if (progressText) {
            progressText.textContent = `${Math.round(progress)}%`;
        }
        
        if (readingTime && this.readingStartTime) {
            const elapsed = Math.floor((Date.now() - this.readingStartTime) / 60000);
            readingTime.textContent = `${elapsed} menit`;
        }
    }
    
    // Settings methods
    toggleSettings() {
        const settingsPanel = document.getElementById('reader-settings-panel');
        if (settingsPanel) {
            settingsPanel.classList.toggle('hidden');
        }
    }
    
    hideSettings() {
        const settingsPanel = document.getElementById('reader-settings-panel');
        if (settingsPanel) {
            settingsPanel.classList.add('hidden');
        }
    }
    
    changeFontSize(delta) {
        this.settings.fontSize = Math.max(12, Math.min(24, this.settings.fontSize + delta));
        this.applySettings();
        this.saveSettings();
        
        const fontSizeDisplay = document.getElementById('font-size-display');
        if (fontSizeDisplay) {
            fontSizeDisplay.textContent = `${this.settings.fontSize}px`;
        }
    }
    
    changeTheme(theme) {
        this.settings.theme = theme;
        this.applySettings();
        this.saveSettings();
        
        // Update active theme button
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
    }
    
    changeColumnWidth(width) {
        this.settings.columnWidth = parseInt(width);
        this.applySettings();
        this.saveSettings();
    }
    
    changeLineHeight(height) {
        this.settings.lineHeight = parseFloat(height);
        this.applySettings();
        this.saveSettings();
    }
    
    applySettings() {
        const readerText = document.getElementById('reader-text');
        if (!readerText) return;
        
        readerText.style.fontSize = `${this.settings.fontSize}px`;
        readerText.style.maxWidth = `${this.settings.columnWidth}%`;
        readerText.style.lineHeight = this.settings.lineHeight;
        
        // Apply theme
        readerText.className = `reader-text ${this.settings.theme}-theme`;
    }
    
    // Tab switching
    switchTab(tabName) {
        // Update active tab
        document.querySelectorAll('.reader-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        // Update active panel
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === `${tabName}-tab`);
        });
    }
    
    // Fullscreen
    toggleFullscreen() {
        if (!this.isFullscreen) {
            this.enterFullscreen();
        } else {
            this.exitFullscreen();
        }
    }
    
    enterFullscreen() {
        const readerModal = document.getElementById('reader-modal');
        if (readerModal && readerModal.requestFullscreen) {
            readerModal.requestFullscreen();
            this.isFullscreen = true;
            
            const fullscreenBtn = document.getElementById('reader-fullscreen');
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
                fullscreenBtn.title = 'Keluar Layar Penuh';
            }
        }
    }
    
    exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
            this.isFullscreen = false;
            
            const fullscreenBtn = document.getElementById('reader-fullscreen');
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
                fullscreenBtn.title = 'Layar Penuh';
            }
        }
    }
    
    // Bookmarks and Notes
    addBookmark() {
        const bookmark = {
            id: Utils.generateId(),
            bookId: this.currentBook.id,
            page: this.currentPage,
            title: `Halaman ${this.currentPage}`,
            createdAt: new Date().toISOString()
        };
        
        this.bookmarks.push(bookmark);
        this.saveBookmarks();
        this.updateBookmarksList();
        
        Utils.showToast('Bookmark ditambahkan', 'success');
    }
    
    updateBookmarksList() {
        const bookmarkList = document.querySelector('.bookmark-list');
        if (!bookmarkList) return;
        
        const currentBookBookmarks = this.bookmarks.filter(b => b.bookId === this.currentBook.id);
        
        if (currentBookBookmarks.length === 0) {
            bookmarkList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bookmark"></i>
                    <p>Belum ada bookmark</p>
                </div>
            `;
            return;
        }
        
        bookmarkList.innerHTML = currentBookBookmarks.map(bookmark => `
            <div class="bookmark-item" data-bookmark-id="${bookmark.id}">
                <div class="bookmark-title">${bookmark.title}</div>
                <div class="bookmark-page">Halaman ${bookmark.page}</div>
            </div>
        `).join('');
        
        // Bind bookmark click events
        bookmarkList.querySelectorAll('.bookmark-item').forEach(item => {
            item.addEventListener('click', () => {
                const bookmarkId = item.dataset.bookmarkId;
                const bookmark = this.bookmarks.find(b => b.id === bookmarkId);
                if (bookmark) {
                    this.goToPage(bookmark.page);
                }
            });
        });
    }
    
    // Storage methods
    saveSettings() {
        Utils.storage.set('reader_settings', this.settings);
    }
    
    loadSettings() {
        const saved = Utils.storage.get('reader_settings');
        if (saved) {
            this.settings = { ...this.settings, ...saved };
        }
        
        // Update UI
        const fontSizeDisplay = document.getElementById('font-size-display');
        if (fontSizeDisplay) {
            fontSizeDisplay.textContent = `${this.settings.fontSize}px`;
        }
        
        // Update theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === this.settings.theme);
        });
        
        // Update sliders
        const columnWidthSlider = document.getElementById('column-width');
        const lineHeightSlider = document.getElementById('line-height');
        
        if (columnWidthSlider) {
            columnWidthSlider.value = this.settings.columnWidth;
        }
        
        if (lineHeightSlider) {
            lineHeightSlider.value = this.settings.lineHeight;
        }
    }
    
    saveBookmarks() {
        Utils.storage.set('reader_bookmarks', this.bookmarks);
    }
    
    loadBookmarks() {
        this.bookmarks = Utils.storage.get('reader_bookmarks', []);
    }
    
    saveNotes() {
        Utils.storage.set('reader_notes', this.notes);
    }
    
    loadNotes() {
        this.notes = Utils.storage.get('reader_notes', []);
    }
    
    saveReadingProgress() {
        if (!this.currentBook) return;
        
        const progress = {
            bookId: this.currentBook.id,
            currentPage: this.currentPage,
            totalPages: this.totalPages,
            progress: (this.currentPage / this.totalPages) * 100,
            lastRead: new Date().toISOString()
        };
        
        const allProgress = Utils.storage.get('reading_progress', []);
        const existingIndex = allProgress.findIndex(p => p.bookId === this.currentBook.id);
        
        if (existingIndex > -1) {
            allProgress[existingIndex] = progress;
        } else {
            allProgress.push(progress);
        }
        
        Utils.storage.set('reading_progress', allProgress);
    }
    
    addToReadingHistory() {
        if (!this.currentBook) return;
        
        const history = Utils.storage.get('reading_history', []);
        const existingIndex = history.findIndex(h => h.bookId === this.currentBook.id);
        
        const historyItem = {
            bookId: this.currentBook.id,
            title: this.currentBook.title,
            authors: this.currentBook.authors,
            coverUrl: this.currentBook.coverUrl,
            lastRead: new Date().toISOString()
        };
        
        if (existingIndex > -1) {
            history[existingIndex] = historyItem;
        } else {
            history.unshift(historyItem);
        }
        
        // Keep only last 50 items
        if (history.length > 50) {
            history.splice(50);
        }
        
        Utils.storage.set('reading_history', history);
    }
    
    isReaderOpen() {
        const readerModal = document.getElementById('reader-modal');
        return readerModal && readerModal.classList.contains('show');
    }
}

// Initialize book reader
const bookReader = new BookReader();