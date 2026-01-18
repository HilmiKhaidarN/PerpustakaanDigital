// API Service Module
class ApiService {
    constructor() {
        this.cache = new Map();
        this.requestQueue = new Map();
        this.apiSources = ['openLibrary', 'googleBooks', 'gutenberg'];
        this.currentSourceIndex = 0;
    }
    
    // Search books from multiple APIs
    async searchBooks(query, page = 1, limit = CONFIG.UI.BOOKS_PER_PAGE) {
        if (!query || query.trim().length === 0) {
            throw new Error('Query pencarian tidak boleh kosong');
        }
        
        const cacheKey = `search_${query}_${page}_${limit}`;
        
        // Return cached result if available
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        // Prevent duplicate requests
        if (this.requestQueue.has(cacheKey)) {
            return this.requestQueue.get(cacheKey);
        }
        
        const requestPromise = this.searchFromMultipleSources(query, page, limit)
            .then(result => {
                // Cache the result
                this.cache.set(cacheKey, result);
                
                // Remove from request queue
                this.requestQueue.delete(cacheKey);
                
                return result;
            })
            .catch(error => {
                // Remove from request queue on error
                this.requestQueue.delete(cacheKey);
                throw error;
            });
        
        // Add to request queue
        this.requestQueue.set(cacheKey, requestPromise);
        
        return requestPromise;
    }
    
    // Search from multiple API sources and combine results
    async searchFromMultipleSources(query, page, limit) {
        const promises = [
            this.searchOpenLibrary(query, page, Math.ceil(limit * 0.4)),
            this.searchGoogleBooks(query, page, Math.ceil(limit * 0.4)),
            this.searchGutenberg(query, page, Math.ceil(limit * 0.2))
        ];
        
        try {
            const results = await Promise.allSettled(promises);
            const allBooks = [];
            let totalResults = 0;
            
            results.forEach((result, index) => {
                if (result.status === 'fulfilled' && result.value) {
                    allBooks.push(...result.value.books);
                    totalResults += result.value.totalResults;
                }
            });
            
            // Remove duplicates based on title and author
            const uniqueBooks = this.removeDuplicateBooks(allBooks);
            
            // Sort by relevance (you can implement custom sorting logic)
            const sortedBooks = this.sortBooksByRelevance(uniqueBooks, query);
            
            // Paginate results
            const startIndex = (page - 1) * limit;
            const paginatedBooks = sortedBooks.slice(startIndex, startIndex + limit);
            
            return {
                books: paginatedBooks,
                totalResults: sortedBooks.length,
                currentPage: page,
                totalPages: Math.ceil(sortedBooks.length / limit),
                hasMore: sortedBooks.length > startIndex + limit
            };
            
        } catch (error) {
            console.error('Error searching from multiple sources:', error);
            // Fallback to single source
            return await this.searchOpenLibrary(query, page, limit);
        }
    }
    
    // Search Open Library API
    async searchOpenLibrary(query, page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const searchUrl = new URL(CONFIG.API.OPEN_LIBRARY.SEARCH_URL);
        
        searchUrl.searchParams.set('q', query.trim());
        searchUrl.searchParams.set('limit', limit.toString());
        searchUrl.searchParams.set('offset', offset.toString());
        searchUrl.searchParams.set('fields', 'key,title,author_name,first_publish_year,cover_i,isbn,subject,publisher,language');
        
        try {
            const data = await this.makeRequest(searchUrl.toString());
            return {
                books: this.processOpenLibraryResults(data.docs || []),
                totalResults: data.numFound || 0,
                currentPage: page,
                totalPages: Math.ceil((data.numFound || 0) / limit),
                hasMore: (data.numFound || 0) > offset + limit
            };
        } catch (error) {
            console.warn('Open Library API error:', error);
            return { books: [], totalResults: 0, currentPage: page, totalPages: 0, hasMore: false };
        }
    }
    
    // Search Google Books API
    async searchGoogleBooks(query, page = 1, limit = 10) {
        const startIndex = (page - 1) * limit;
        const searchUrl = new URL(CONFIG.API.GOOGLE_BOOKS.SEARCH_URL);
        
        searchUrl.searchParams.set('q', query.trim());
        searchUrl.searchParams.set('maxResults', limit.toString());
        searchUrl.searchParams.set('startIndex', startIndex.toString());
        searchUrl.searchParams.set('printType', 'books');
        searchUrl.searchParams.set('orderBy', 'relevance');
        
        try {
            const data = await this.makeRequest(searchUrl.toString());
            return {
                books: this.processGoogleBooksResults(data.items || []),
                totalResults: data.totalItems || 0,
                currentPage: page,
                totalPages: Math.ceil((data.totalItems || 0) / limit),
                hasMore: (data.totalItems || 0) > startIndex + limit
            };
        } catch (error) {
            console.warn('Google Books API error:', error);
            return { books: [], totalResults: 0, currentPage: page, totalPages: 0, hasMore: false };
        }
    }
    
    // Search Project Gutenberg API
    async searchGutenberg(query, page = 1, limit = 10) {
        const searchUrl = new URL(CONFIG.API.GUTENBERG.SEARCH_URL);
        
        searchUrl.searchParams.set('search', query.trim());
        searchUrl.searchParams.set('page', page.toString());
        
        try {
            const data = await this.makeRequest(searchUrl.toString());
            const books = this.processGutenbergResults(data.results || []);
            
            return {
                books: books.slice(0, limit),
                totalResults: data.count || 0,
                currentPage: page,
                totalPages: Math.ceil((data.count || 0) / limit),
                hasMore: (data.count || 0) > (page * limit)
            };
        } catch (error) {
            console.warn('Gutenberg API error:', error);
            return { books: [], totalResults: 0, currentPage: page, totalPages: 0, hasMore: false };
        }
    }
    
    // Process Open Library results
    processOpenLibraryResults(books) {
        return books.map(book => ({
            id: book.key ? book.key.replace('/works/', '') : Utils.generateId(),
            title: book.title || 'Judul Tidak Diketahui',
            authors: Utils.formatAuthors(book.author_name || []),
            publishYear: Utils.getPublicationYear(book),
            coverId: book.cover_i,
            coverUrl: Utils.getBookCoverUrl(book.cover_i),
            isbn: Utils.extractIsbn(book),
            subjects: book.subject ? book.subject.slice(0, 5) : [],
            publishers: book.publisher ? book.publisher.slice(0, 3) : [],
            languages: book.language || ['en'],
            workKey: book.key,
            source: 'Open Library'
        }));
    }
    
    // Process Google Books results
    processGoogleBooksResults(books) {
        return books.map(book => {
            const volumeInfo = book.volumeInfo || {};
            const imageLinks = volumeInfo.imageLinks || {};
            
            return {
                id: book.id || Utils.generateId(),
                title: volumeInfo.title || 'Judul Tidak Diketahui',
                authors: Utils.formatAuthors(volumeInfo.authors || []),
                publishYear: volumeInfo.publishedDate ? new Date(volumeInfo.publishedDate).getFullYear() : null,
                coverId: null,
                coverUrl: imageLinks.thumbnail || imageLinks.smallThumbnail || CONFIG.DEFAULTS.COVER_IMAGE,
                isbn: volumeInfo.industryIdentifiers ? volumeInfo.industryIdentifiers[0]?.identifier : null,
                subjects: volumeInfo.categories || [],
                publishers: volumeInfo.publisher ? [volumeInfo.publisher] : [],
                languages: volumeInfo.language ? [volumeInfo.language] : ['en'],
                workKey: book.id,
                description: volumeInfo.description,
                pageCount: volumeInfo.pageCount,
                source: 'Google Books'
            };
        });
    }
    
    // Process Gutenberg results
    processGutenbergResults(books) {
        return books.map(book => ({
            id: book.id ? book.id.toString() : Utils.generateId(),
            title: book.title || 'Judul Tidak Diketahui',
            authors: Utils.formatAuthors(book.authors ? book.authors.map(a => a.name) : []),
            publishYear: book.copyright ? null : 'Public Domain',
            coverId: null,
            coverUrl: this.getGutenbergCover(book.id),
            isbn: null,
            subjects: book.subjects || [],
            publishers: ['Project Gutenberg'],
            languages: book.languages ? book.languages.map(l => l.code) : ['en'],
            workKey: book.id,
            downloadCount: book.download_count,
            source: 'Project Gutenberg'
        }));
    }
    
    // Get Gutenberg book cover
    getGutenbergCover(bookId) {
        if (!bookId) return CONFIG.DEFAULTS.COVER_IMAGE;
        return `${CONFIG.API.GUTENBERG.COVERS_URL}/${bookId}/pg${bookId}.cover.medium.jpg`;
    }
    
    // Remove duplicate books
    removeDuplicateBooks(books) {
        const seen = new Set();
        return books.filter(book => {
            const key = `${book.title.toLowerCase()}_${book.authors.toLowerCase()}`;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }
    
    // Sort books by relevance
    sortBooksByRelevance(books, query) {
        const queryLower = query.toLowerCase();
        
        return books.sort((a, b) => {
            let scoreA = 0;
            let scoreB = 0;
            
            // Title match
            if (a.title.toLowerCase().includes(queryLower)) scoreA += 10;
            if (b.title.toLowerCase().includes(queryLower)) scoreB += 10;
            
            // Author match
            if (a.authors.toLowerCase().includes(queryLower)) scoreA += 5;
            if (b.authors.toLowerCase().includes(queryLower)) scoreB += 5;
            
            // Subject match
            if (a.subjects.some(s => s.toLowerCase().includes(queryLower))) scoreA += 3;
            if (b.subjects.some(s => s.toLowerCase().includes(queryLower))) scoreB += 3;
            
            // Prefer books with covers
            if (a.coverUrl !== CONFIG.DEFAULTS.COVER_IMAGE) scoreA += 1;
            if (b.coverUrl !== CONFIG.DEFAULTS.COVER_IMAGE) scoreB += 1;
            
            // Prefer books with publish year
            if (a.publishYear) scoreA += 1;
            if (b.publishYear) scoreB += 1;
            
            return scoreB - scoreA;
        });
    }
    
    // Get trending/popular books from multiple sources
    async getTrendingBooks(limit = 10) {
        const cacheKey = `trending_${limit}`;
        
        // Return cached result if available (cache for 1 hour)
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            const cacheTime = cached._cacheTime || 0;
            if (Date.now() - cacheTime < 3600000) { // 1 hour
                return cached.data;
            }
        }
        
        try {
            // Get popular books from different categories
            const categories = CONFIG.DEFAULTS.POPULAR_SUBJECTS.slice(0, 5);
            const promises = categories.map(category => 
                this.searchFromMultipleSources(category, 1, Math.ceil(limit / categories.length))
            );
            
            const results = await Promise.allSettled(promises);
            const allBooks = [];
            
            results.forEach(result => {
                if (result.status === 'fulfilled' && result.value) {
                    allBooks.push(...result.value.books);
                }
            });
            
            // Remove duplicates and shuffle
            const uniqueBooks = this.removeDuplicateBooks(allBooks);
            const shuffledBooks = this.shuffleArray(uniqueBooks).slice(0, limit);
            
            const cacheData = {
                data: shuffledBooks,
                _cacheTime: Date.now()
            };
            
            this.cache.set(cacheKey, cacheData);
            return shuffledBooks;
            
        } catch (error) {
            console.error('Error fetching trending books:', error);
            // Fallback to default search
            const randomQuery = CONFIG.DEFAULTS.SEARCH_QUERIES[Math.floor(Math.random() * CONFIG.DEFAULTS.SEARCH_QUERIES.length)];
            const result = await this.searchFromMultipleSources(randomQuery, 1, limit);
            return result.books;
        }
    }
    
    // Shuffle array utility
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    // Get book details by work ID
    async getBookDetails(workId) {
        if (!workId) {
            throw new Error('Work ID tidak valid');
        }
        
        const cacheKey = `book_${workId}`;
        
        // Return cached result if available
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        // Prevent duplicate requests
        if (this.requestQueue.has(cacheKey)) {
            return this.requestQueue.get(cacheKey);
        }
        
        const workUrl = `${CONFIG.API.OPEN_LIBRARY.WORKS_URL}/${workId}.json`;
        
        const requestPromise = this.makeRequest(workUrl)
            .then(data => {
                const bookDetails = this.processBookDetails(data);
                
                // Cache the result
                this.cache.set(cacheKey, bookDetails);
                
                // Remove from request queue
                this.requestQueue.delete(cacheKey);
                
                return bookDetails;
            })
            .catch(error => {
                // Remove from request queue on error
                this.requestQueue.delete(cacheKey);
                throw error;
            });
        
        // Add to request queue
        this.requestQueue.set(cacheKey, requestPromise);
        
        return requestPromise;
    }
    
    // Get trending/popular books
    async getTrendingBooks(limit = 10) {
        const cacheKey = `trending_${limit}`;
        
        // Return cached result if available (cache for 1 hour)
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            const cacheTime = cached._cacheTime || 0;
            if (Date.now() - cacheTime < 3600000) { // 1 hour
                return cached.data;
            }
        }
        
        try {
            // Get popular books from different categories
            const categories = CONFIG.DEFAULTS.POPULAR_SUBJECTS.slice(0, 5);
            const promises = categories.map(category => 
                this.searchFromMultipleSources(category, 1, Math.ceil(limit / categories.length))
            );
            
            const results = await Promise.allSettled(promises);
            const allBooks = [];
            
            results.forEach(result => {
                if (result.status === 'fulfilled' && result.value) {
                    allBooks.push(...result.value.books);
                }
            });
            
            // Remove duplicates and shuffle
            const uniqueBooks = this.removeDuplicateBooks(allBooks);
            const shuffledBooks = this.shuffleArray(uniqueBooks).slice(0, limit);
            
            const cacheData = {
                data: shuffledBooks,
                _cacheTime: Date.now()
            };
            
            this.cache.set(cacheKey, cacheData);
            return shuffledBooks;
            
        } catch (error) {
            console.error('Error fetching trending books:', error);
            // Fallback to default search
            const randomQuery = CONFIG.DEFAULTS.SEARCH_QUERIES[Math.floor(Math.random() * CONFIG.DEFAULTS.SEARCH_QUERIES.length)];
            const result = await this.searchFromMultipleSources(randomQuery, 1, limit);
            return result.books;
        }
    }
    
    // Make HTTP request with error handling
    async makeRequest(url, options = {}) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'Perpustakaan Digital/1.0',
                    ...options.headers
                }
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            return data;
            
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('Request timeout - silakan coba lagi');
            }
            
            if (!navigator.onLine) {
                throw new Error('Tidak ada koneksi internet');
            }
            
            throw new Error(`Gagal mengambil data: ${error.message}`);
        }
    }
    
    // Process book search results
    processBookResults(books) {
        return this.processOpenLibraryResults(books);
    }
    
    // Process book details
    processBookDetails(bookData) {
        return {
            id: bookData.key ? bookData.key.replace('/works/', '') : Utils.generateId(),
            title: bookData.title || 'Judul Tidak Diketahui',
            description: this.extractDescription(bookData.description),
            authors: this.extractAuthors(bookData.authors || []),
            subjects: bookData.subjects || [],
            firstPublishDate: bookData.first_publish_date,
            covers: bookData.covers || [],
            coverUrl: bookData.covers && bookData.covers.length > 0 
                ? Utils.getBookCoverUrl(bookData.covers[0])
                : CONFIG.DEFAULTS.COVER_IMAGE,
            workKey: bookData.key
        };
    }
    
    // Extract description from book data
    extractDescription(description) {
        if (!description) return 'Deskripsi tidak tersedia.';
        
        if (typeof description === 'string') {
            return description;
        }
        
        if (description.value) {
            return description.value;
        }
        
        return 'Deskripsi tidak tersedia.';
    }
    
    // Extract authors from book data
    extractAuthors(authors) {
        if (!authors || authors.length === 0) {
            return ['Penulis Tidak Diketahui'];
        }
        
        return authors.map(author => {
            if (typeof author === 'string') return author;
            if (author.author && author.author.key) {
                // This would require another API call to get author name
                return 'Penulis';
            }
            return 'Penulis Tidak Diketahui';
        });
    }
    
    // Clear cache
    clearCache() {
        this.cache.clear();
        this.requestQueue.clear();
    }
    
    // Get cache size
    getCacheSize() {
        return this.cache.size;
    }
}

// Initialize API service
const apiService = new ApiService();