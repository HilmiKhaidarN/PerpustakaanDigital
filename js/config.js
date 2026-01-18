// Configuration and Constants
const CONFIG = {
    // API Configuration
    API: {
        OPEN_LIBRARY: {
            BASE_URL: 'https://openlibrary.org',
            SEARCH_URL: 'https://openlibrary.org/search.json',
            COVERS_URL: 'https://covers.openlibrary.org/b',
            WORKS_URL: 'https://openlibrary.org/works',
            AUTHORS_URL: 'https://openlibrary.org/authors'
        },
        GOOGLE_BOOKS: {
            BASE_URL: 'https://www.googleapis.com/books/v1',
            SEARCH_URL: 'https://www.googleapis.com/books/v1/volumes',
            VOLUME_URL: 'https://www.googleapis.com/books/v1/volumes'
        },
        GUTENBERG: {
            BASE_URL: 'https://gutendex.com',
            SEARCH_URL: 'https://gutendex.com/books',
            COVERS_URL: 'https://www.gutenberg.org/cache/epub'
        },
        INTERNET_ARCHIVE: {
            BASE_URL: 'https://archive.org',
            SEARCH_URL: 'https://archive.org/advancedsearch.php',
            METADATA_URL: 'https://archive.org/metadata'
        }
    },
    
    // Storage Keys
    STORAGE_KEYS: {
        USER: 'library_user',
        FAVORITES: 'library_favorites',
        SEARCH_HISTORY: 'library_search_history',
        STATS: 'library_stats'
    },
    
    // UI Configuration
    UI: {
        BOOKS_PER_PAGE: 20,
        SKELETON_COUNT: 8,
        DEBOUNCE_DELAY: 300,
        ANIMATION_DURATION: 200
    },
    
    // Default Values
    DEFAULTS: {
        COVER_IMAGE: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDIwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjMkEyQTJBIi8+CjxwYXRoIGQ9Ik0xMDAgMTUwTDEyMCAxMzBIMTgwVjE3MEgxMjBMMTAwIDE1MFoiIGZpbGw9IiM2NjY2NjYiLz4KPHA+Cjx0ZXh0IHg9IjEwMCIgeT0iMjAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNjY2NjY2IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiPk5vIENvdmVyPC90ZXh0Pgo8L3N2Zz4K',
        SEARCH_QUERIES: [
            'programming',
            'javascript',
            'python',
            'web development',
            'data science',
            'artificial intelligence',
            'machine learning',
            'software engineering',
            'computer science',
            'algorithms',
            'database',
            'networking',
            'cybersecurity',
            'mobile development',
            'game development',
            'design patterns',
            'clean code',
            'system design',
            'devops',
            'cloud computing'
        ],
        POPULAR_SUBJECTS: [
            'fiction',
            'science',
            'history',
            'biography',
            'philosophy',
            'psychology',
            'business',
            'self-help',
            'technology',
            'education',
            'health',
            'cooking',
            'travel',
            'art',
            'music',
            'sports',
            'religion',
            'politics',
            'economics',
            'literature'
        ]
    },
    
    // Validation Rules
    VALIDATION: {
        EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        PASSWORD_MIN_LENGTH: 6,
        NAME_MIN_LENGTH: 2
    }
};

// Utility Functions
const Utils = {
    // Debounce function for search input
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Format date to readable string
    formatDate(date) {
        return new Intl.DateTimeFormat('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    },
    
    // Truncate text with ellipsis
    truncateText(text, maxLength = 100) {
        if (!text || text.length <= maxLength) return text || '';
        return text.substring(0, maxLength).trim() + '...';
    },
    
    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // Sanitize HTML to prevent XSS
    sanitizeHtml(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },
    
    // Get book cover URL with fallback
    getBookCoverUrl(coverId, size = 'M') {
        if (!coverId) return CONFIG.DEFAULTS.COVER_IMAGE;
        return `${CONFIG.API.OPEN_LIBRARY.COVERS_URL}/id/${coverId}-${size}.jpg`;
    },
    
    // Extract ISBN from book data
    extractIsbn(book) {
        if (book.isbn && book.isbn.length > 0) {
            return book.isbn[0];
        }
        return null;
    },
    
    // Format authors array to string
    formatAuthors(authors) {
        if (!authors || authors.length === 0) return 'Penulis Tidak Diketahui';
        return authors.slice(0, 3).join(', ');
    },
    
    // Get publication year from book data
    getPublicationYear(book) {
        if (book.first_publish_year) return book.first_publish_year;
        if (book.publish_date && book.publish_date.length > 0) {
            const year = book.publish_date[0].match(/\d{4}/);
            return year ? parseInt(year[0]) : null;
        }
        return null;
    },
    
    // Show toast notification
    showToast(message, type = 'info') {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        // Create new toast
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add toast styles
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#4f46e5'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            font-family: var(--font-family);
            font-size: 14px;
            max-width: 300px;
        `;
        
        document.body.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },
    
    // Local storage helpers
    storage: {
        get(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (error) {
                console.error('Error reading from localStorage:', error);
                return defaultValue;
            }
        },
        
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (error) {
                console.error('Error writing to localStorage:', error);
                return false;
            }
        },
        
        remove(key) {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (error) {
                console.error('Error removing from localStorage:', error);
                return false;
            }
        }
    }
};

// Add toast animations to CSS
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .toast-content {
        display: flex;
        align-items: center;
        gap: 8px;
    }
`;
document.head.appendChild(toastStyles);