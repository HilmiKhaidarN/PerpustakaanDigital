// Modern Navigation System
class NavigationManager {
    constructor() {
        this.sidebar = null;
        this.topbar = null;
        this.mobileOverlay = null;
        this.isCollapsed = false;
        this.isMobile = false;
        
        this.init();
    }
    
    init() {
        this.sidebar = document.getElementById('sidebar');
        this.topbar = document.getElementById('topbar');
        this.mobileOverlay = document.getElementById('mobile-overlay');
        
        this.checkMobile();
        this.bindEvents();
        this.loadPreferences();
        this.updatePageTitle('dashboard');
        this.updateLayout();
        
        // Listen for window resize
        window.addEventListener('resize', () => {
            this.checkMobile();
            this.updateLayout();
        });
    }
    
    updateLayout() {
        // Force layout update
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            if (this.isMobile) {
                mainContent.style.marginLeft = '0';
                if (this.topbar) this.topbar.style.left = '0';
            } else {
                const leftMargin = this.isCollapsed ? '70px' : '280px';
                mainContent.style.marginLeft = leftMargin;
                if (this.topbar) this.topbar.style.left = leftMargin;
            }
        }
    }
    
    checkMobile() {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth <= 768;
        
        if (wasMobile !== this.isMobile) {
            if (this.isMobile) {
                // Switching to mobile
                this.sidebar.classList.remove('collapsed');
                this.sidebar.classList.add('hidden');
                this.isCollapsed = false; // Reset collapsed state on mobile
            } else {
                // Switching to desktop
                this.sidebar.classList.remove('hidden');
                this.loadPreferences(); // Restore desktop preferences
            }
            this.updateLayout();
        }
    }
    
    bindEvents() {
        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebar-toggle');
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }
        
        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', () => {
                this.toggleMobileSidebar();
            });
        }
        
        // Mobile overlay
        if (this.mobileOverlay) {
            this.mobileOverlay.addEventListener('click', () => {
                this.closeMobileSidebar();
            });
        }
        
        // Navigation items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                    if (this.isMobile) {
                        this.closeMobileSidebar();
                    }
                }
            });
        });
        
        // Quick actions
        const quickSearch = document.getElementById('quick-search');
        const quickAddList = document.getElementById('quick-add-list');
        
        if (quickSearch) {
            quickSearch.addEventListener('click', () => {
                this.navigateToPage('catalog');
                setTimeout(() => {
                    const searchInput = document.getElementById('search-input') || document.getElementById('global-search');
                    if (searchInput) searchInput.focus();
                }, 100);
            });
        }
        
        if (quickAddList) {
            quickAddList.addEventListener('click', () => {
                if (window.advancedFeatures) {
                    window.advancedFeatures.openCreateListModal();
                }
            });
        }
        
        // Global search
        const globalSearch = document.getElementById('global-search');
        if (globalSearch) {
            globalSearch.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const query = e.target.value.trim();
                    if (query) {
                        this.navigateToPage('catalog');
                        setTimeout(() => {
                            const catalogSearch = document.getElementById('search-input');
                            if (catalogSearch) {
                                catalogSearch.value = query;
                                if (window.uiManager) {
                                    window.uiManager.performSearch(query);
                                }
                            }
                        }, 100);
                    }
                }
            });
        }
        
        // Voice search
        const voiceSearchBtn = document.getElementById('search-voice');
        if (voiceSearchBtn) {
            voiceSearchBtn.addEventListener('click', () => {
                this.startVoiceSearch();
            });
        }
        
        // Notifications
        const notificationsBtn = document.getElementById('notifications-btn');
        const notificationsDropdown = document.getElementById('notifications-dropdown');
        
        if (notificationsBtn && notificationsDropdown) {
            notificationsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleDropdown(notificationsDropdown);
            });
        }
        
        // User menu
        const userMenuBtn = document.getElementById('user-menu-btn');
        const userDropdown = document.getElementById('user-dropdown');
        
        if (userMenuBtn && userDropdown) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleDropdown(userDropdown);
            });
        }
        
        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
        
        // Logout buttons
        const sidebarLogout = document.getElementById('sidebar-logout');
        const topbarLogout = document.getElementById('topbar-logout');
        
        if (sidebarLogout) {
            sidebarLogout.addEventListener('click', () => {
                if (window.authManager) {
                    window.authManager.logout();
                }
            });
        }
        
        if (topbarLogout) {
            topbarLogout.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.authManager) {
                    window.authManager.logout();
                }
            });
        }
        
        // Close dropdowns when clicking outside
        document.addEventListener('click', () => {
            this.closeAllDropdowns();
        });
        
        // Dropdown items
        document.querySelectorAll('.dropdown-item[data-page]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
            });
        });
    }
    
    toggleSidebar() {
        if (this.isMobile) return;
        
        this.isCollapsed = !this.isCollapsed;
        this.sidebar.classList.toggle('collapsed', this.isCollapsed);
        
        // Save preference
        Utils.storage.set('sidebar_collapsed', this.isCollapsed);
        
        // Update layout immediately
        this.updateLayout();
        
        // Update toggle icon with smooth transition
        const toggleIcon = document.querySelector('#sidebar-toggle i');
        if (toggleIcon) {
            toggleIcon.style.transform = 'rotate(180deg)';
            setTimeout(() => {
                toggleIcon.className = this.isCollapsed ? 'fas fa-chevron-right' : 'fas fa-bars';
                toggleIcon.style.transform = 'rotate(0deg)';
            }, 150);
        }
        
        // Update tooltips visibility
        this.updateTooltips();
    }
    
    updateTooltips() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            if (this.isCollapsed) {
                // Ensure tooltip data is available
                if (!item.getAttribute('data-tooltip')) {
                    const textElement = item.querySelector('.nav-text');
                    if (textElement) {
                        item.setAttribute('data-tooltip', textElement.textContent.trim());
                    }
                }
            }
        });
        
        const quickBtns = document.querySelectorAll('.quick-btn');
        quickBtns.forEach(btn => {
            if (this.isCollapsed) {
                if (!btn.getAttribute('data-tooltip')) {
                    const textElement = btn.querySelector('span');
                    if (textElement) {
                        btn.setAttribute('data-tooltip', textElement.textContent.trim());
                    }
                }
            }
        });
    }
    
    toggleMobileSidebar() {
        if (!this.isMobile) return;
        
        const isVisible = this.sidebar.classList.contains('show');
        
        if (isVisible) {
            this.closeMobileSidebar();
        } else {
            this.openMobileSidebar();
        }
    }
    
    openMobileSidebar() {
        this.sidebar.classList.add('show');
        this.mobileOverlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    closeMobileSidebar() {
        this.sidebar.classList.remove('show');
        this.mobileOverlay.classList.remove('show');
        document.body.style.overflow = '';
    }
    
    navigateToPage(page) {
        // Update active navigation item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });
        
        // Update page title
        this.updatePageTitle(page);
        
        // Update badges
        this.updateNavigationBadges();
        
        // Delegate to UI manager
        if (window.uiManager) {
            window.uiManager.navigateToPage(page);
        }
    }
    
    updatePageTitle(page) {
        const titles = {
            dashboard: {
                title: 'Dashboard',
                subtitle: 'Selamat datang di Perpustakaan Digital'
            },
            catalog: {
                title: 'Katalog Buku',
                subtitle: 'Jelajahi koleksi buku dari berbagai sumber'
            },
            favorites: {
                title: 'Buku Favorit',
                subtitle: 'Koleksi buku favorit Anda'
            },
            lists: {
                title: 'Daftar Baca',
                subtitle: 'Kelola daftar baca kustom Anda'
            },
            stats: {
                title: 'Statistik Baca',
                subtitle: 'Analisis kebiasaan membaca Anda'
            },
            settings: {
                title: 'Pengaturan',
                subtitle: 'Kustomisasi pengalaman perpustakaan Anda'
            }
        };
        
        const pageInfo = titles[page] || titles.dashboard;
        
        const titleElement = document.getElementById('current-page-title');
        const subtitleElement = document.getElementById('current-page-subtitle');
        
        if (titleElement) titleElement.textContent = pageInfo.title;
        if (subtitleElement) subtitleElement.textContent = pageInfo.subtitle;
        
        // Update document title
        document.title = `${pageInfo.title} - Perpustakaan Digital`;
    }
    
    updateNavigationBadges() {
        // Update favorites count
        const favoritesCount = document.getElementById('favorites-count');
        if (favoritesCount && window.stateManager) {
            const favorites = window.stateManager.getFavorites();
            favoritesCount.textContent = favorites.length;
            favoritesCount.style.display = favorites.length > 0 ? 'flex' : 'none';
        }
        
        // Update lists count
        const listsCount = document.getElementById('lists-count');
        if (listsCount && window.advancedFeatures) {
            const lists = window.advancedFeatures.getReadingLists();
            listsCount.textContent = lists.length;
            listsCount.style.display = lists.length > 0 ? 'flex' : 'none';
        }
        
        // Update sidebar progress
        this.updateSidebarProgress();
    }
    
    updateSidebarProgress() {
        const progressFill = document.getElementById('sidebar-progress-fill');
        const progressText = document.getElementById('sidebar-progress-text');
        
        if (progressFill && progressText && window.advancedFeatures) {
            const goals = window.advancedFeatures.readingGoals;
            const progress = (goals.current / goals.yearly) * 100;
            
            progressFill.style.width = `${Math.min(progress, 100)}%`;
            progressText.textContent = `${goals.current}/${goals.yearly} buku`;
        }
    }
    
    updateUserInfo() {
        const user = window.authManager ? window.authManager.getCurrentUser() : null;
        if (!user) return;
        
        // Update sidebar user info
        const sidebarUserName = document.getElementById('sidebar-user-name');
        if (sidebarUserName) {
            sidebarUserName.textContent = user.name;
        }
        
        // Update topbar user info
        const topbarUserName = document.getElementById('topbar-user-name');
        const dropdownUserName = document.getElementById('dropdown-user-name');
        const dropdownUserEmail = document.getElementById('dropdown-user-email');
        
        if (topbarUserName) topbarUserName.textContent = user.name;
        if (dropdownUserName) dropdownUserName.textContent = user.name;
        if (dropdownUserEmail) dropdownUserEmail.textContent = user.email;
    }
    
    toggleDropdown(dropdown) {
        // Close other dropdowns first
        document.querySelectorAll('.notifications-dropdown, .user-dropdown').forEach(d => {
            if (d !== dropdown) {
                d.classList.remove('show');
            }
        });
        
        // Toggle current dropdown
        dropdown.classList.toggle('show');
    }
    
    closeAllDropdowns() {
        document.querySelectorAll('.notifications-dropdown, .user-dropdown').forEach(dropdown => {
            dropdown.classList.remove('show');
        });
    }
    
    toggleTheme() {
        const currentTheme = Utils.storage.get('app_theme', 'dark');
        const themes = ['dark', 'light', 'auto'];
        const currentIndex = themes.indexOf(currentTheme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        
        if (window.advancedFeatures) {
            window.advancedFeatures.setTheme(nextTheme);
        }
        
        // Update theme toggle icon
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icons = {
                dark: 'fas fa-moon',
                light: 'fas fa-sun',
                auto: 'fas fa-adjust'
            };
            themeToggle.querySelector('i').className = icons[nextTheme];
        }
    }
    
    startVoiceSearch() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            Utils.showToast('Browser tidak mendukung voice search', 'error');
            return;
        }
        
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.lang = 'id-ID';
        recognition.continuous = false;
        recognition.interimResults = false;
        
        const voiceBtn = document.getElementById('search-voice');
        const globalSearch = document.getElementById('global-search');
        
        recognition.onstart = () => {
            voiceBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
            voiceBtn.style.color = 'var(--error)';
            Utils.showToast('Mendengarkan...', 'info');
        };
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (globalSearch) {
                globalSearch.value = transcript;
                globalSearch.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
            }
        };
        
        recognition.onerror = (event) => {
            Utils.showToast('Error voice search: ' + event.error, 'error');
        };
        
        recognition.onend = () => {
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceBtn.style.color = '';
        };
        
        recognition.start();
    }
    
    loadPreferences() {
        // Load sidebar collapsed state
        this.isCollapsed = Utils.storage.get('sidebar_collapsed', false);
        
        if (!this.isMobile && this.isCollapsed) {
            this.sidebar.classList.add('collapsed');
            const toggleIcon = document.querySelector('#sidebar-toggle i');
            if (toggleIcon) {
                toggleIcon.className = 'fas fa-chevron-right';
            }
            // Update tooltips for collapsed state
            setTimeout(() => this.updateTooltips(), 100);
        }
        
        // Load theme
        const theme = Utils.storage.get('app_theme', 'dark');
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icons = {
                dark: 'fas fa-moon',
                light: 'fas fa-sun',
                auto: 'fas fa-adjust'
            };
            themeToggle.querySelector('i').className = icons[theme];
        }
    }
    
    showNavigation() {
        if (this.sidebar) {
            this.sidebar.classList.remove('hidden');
        }
        if (this.topbar) {
            this.topbar.classList.remove('hidden');
        }
        
        // Update layout
        this.updateLayout();
        
        // Update user info
        this.updateUserInfo();
        this.updateNavigationBadges();
    }
    
    hideNavigation() {
        if (this.sidebar) {
            this.sidebar.classList.add('hidden');
        }
        if (this.topbar) {
            this.topbar.classList.add('hidden');
        }
        
        // Reset main content margin for auth pages
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.style.marginLeft = '0';
            mainContent.style.marginTop = '0';
        }
    }
    
    // Public methods for other modules
    updateBadges() {
        this.updateNavigationBadges();
    }
    
    setActivePage(page) {
        this.navigateToPage(page);
    }
}

// Initialize navigation manager
const navigationManager = new NavigationManager();