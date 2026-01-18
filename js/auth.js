// Authentication Module
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }
    
    init() {
        // Load current user from localStorage
        this.currentUser = Utils.storage.get(CONFIG.STORAGE_KEYS.USER);
        
        // Bind event listeners
        this.bindEvents();
    }
    
    bindEvents() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        // Register form
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
        
        // Auth page toggles
        const showRegisterBtn = document.getElementById('show-register');
        const showLoginBtn = document.getElementById('show-login');
        
        if (showRegisterBtn) {
            showRegisterBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegisterPage();
            });
        }
        
        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoginPage();
            });
        }
        
        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
        
        // Real-time validation
        this.setupRealTimeValidation();
    }
    
    setupRealTimeValidation() {
        // Email validation
        const emailInputs = document.querySelectorAll('input[type="email"]');
        emailInputs.forEach(input => {
            input.addEventListener('blur', () => this.validateEmail(input));
            input.addEventListener('input', () => this.clearError(input));
        });
        
        // Password validation
        const passwordInputs = document.querySelectorAll('input[type="password"]');
        passwordInputs.forEach(input => {
            input.addEventListener('blur', () => this.validatePassword(input));
            input.addEventListener('input', () => this.clearError(input));
        });
        
        // Name validation
        const nameInput = document.getElementById('register-name');
        if (nameInput) {
            nameInput.addEventListener('blur', () => this.validateName(nameInput));
            nameInput.addEventListener('input', () => this.clearError(nameInput));
        }
        
        // Confirm password validation
        const confirmInput = document.getElementById('register-confirm');
        if (confirmInput) {
            confirmInput.addEventListener('blur', () => this.validateConfirmPassword());
            confirmInput.addEventListener('input', () => this.clearError(confirmInput));
        }
    }
    
    validateEmail(input) {
        const email = input.value.trim();
        const errorElement = input.parentElement.querySelector('.error-message');
        
        if (!email) {
            this.showError(input, 'Email wajib diisi');
            return false;
        }
        
        if (!CONFIG.VALIDATION.EMAIL_REGEX.test(email)) {
            this.showError(input, 'Format email tidak valid');
            return false;
        }
        
        // Check if email already exists (for register)
        if (input.id === 'register-email') {
            const users = Utils.storage.get('library_users', []);
            if (users.some(user => user.email === email)) {
                this.showError(input, 'Email sudah terdaftar');
                return false;
            }
        }
        
        this.clearError(input);
        return true;
    }
    
    validatePassword(input) {
        const password = input.value;
        
        if (!password) {
            this.showError(input, 'Password wajib diisi');
            return false;
        }
        
        if (password.length < CONFIG.VALIDATION.PASSWORD_MIN_LENGTH) {
            this.showError(input, `Password minimal ${CONFIG.VALIDATION.PASSWORD_MIN_LENGTH} karakter`);
            return false;
        }
        
        this.clearError(input);
        return true;
    }
    
    validateName(input) {
        const name = input.value.trim();
        
        if (!name) {
            this.showError(input, 'Nama wajib diisi');
            return false;
        }
        
        if (name.length < CONFIG.VALIDATION.NAME_MIN_LENGTH) {
            this.showError(input, `Nama minimal ${CONFIG.VALIDATION.NAME_MIN_LENGTH} karakter`);
            return false;
        }
        
        this.clearError(input);
        return true;
    }
    
    validateConfirmPassword() {
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        const confirmInput = document.getElementById('register-confirm');
        
        if (!confirm) {
            this.showError(confirmInput, 'Konfirmasi password wajib diisi');
            return false;
        }
        
        if (password !== confirm) {
            this.showError(confirmInput, 'Password tidak cocok');
            return false;
        }
        
        this.clearError(confirmInput);
        return true;
    }
    
    showError(input, message) {
        const errorElement = input.parentElement.querySelector('.error-message');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
        input.classList.add('error');
    }
    
    clearError(input) {
        const errorElement = input.parentElement.querySelector('.error-message');
        if (errorElement) {
            errorElement.classList.remove('show');
        }
        input.classList.remove('error');
    }
    
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        
        // Validate inputs
        const emailValid = this.validateEmail(document.getElementById('login-email'));
        const passwordValid = this.validatePassword(document.getElementById('login-password'));
        
        if (!emailValid || !passwordValid) {
            return;
        }
        
        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';
        submitBtn.disabled = true;
        
        try {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Check credentials
            const users = Utils.storage.get('library_users', []);
            const user = users.find(u => u.email === email && u.password === password);
            
            if (!user) {
                this.showError(document.getElementById('login-email'), 'Email atau password salah');
                return;
            }
            
            // Login successful
            this.currentUser = {
                id: user.id,
                name: user.name,
                email: user.email,
                loginTime: new Date().toISOString()
            };
            
            Utils.storage.set(CONFIG.STORAGE_KEYS.USER, this.currentUser);
            Utils.showToast('Login berhasil! Selamat datang kembali.', 'success');
            
            // Redirect to app
            this.showApp();
            
        } catch (error) {
            console.error('Login error:', error);
            Utils.showToast('Terjadi kesalahan saat login', 'error');
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    async handleRegister(e) {
        e.preventDefault();
        
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        
        // Validate all inputs
        const nameValid = this.validateName(document.getElementById('register-name'));
        const emailValid = this.validateEmail(document.getElementById('register-email'));
        const passwordValid = this.validatePassword(document.getElementById('register-password'));
        const confirmValid = this.validateConfirmPassword();
        
        if (!nameValid || !emailValid || !passwordValid || !confirmValid) {
            return;
        }
        
        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mendaftar...';
        submitBtn.disabled = true;
        
        try {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Create new user
            const newUser = {
                id: Utils.generateId(),
                name,
                email,
                password, // In real app, this should be hashed
                createdAt: new Date().toISOString()
            };
            
            // Save to users list
            const users = Utils.storage.get('library_users', []);
            users.push(newUser);
            Utils.storage.set('library_users', users);
            
            // Auto login
            this.currentUser = {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                loginTime: new Date().toISOString()
            };
            
            Utils.storage.set(CONFIG.STORAGE_KEYS.USER, this.currentUser);
            Utils.showToast('Pendaftaran berhasil! Selamat datang di Perpustakaan Digital.', 'success');
            
            // Redirect to app
            this.showApp();
            
        } catch (error) {
            console.error('Register error:', error);
            Utils.showToast('Terjadi kesalahan saat mendaftar', 'error');
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    logout() {
        // Clear user data
        this.currentUser = null;
        Utils.storage.remove(CONFIG.STORAGE_KEYS.USER);
        
        // Show auth pages
        this.showAuth();
        
        Utils.showToast('Logout berhasil. Sampai jumpa!', 'success');
    }
    
    showLoginPage() {
        document.getElementById('login-page').classList.add('active');
        document.getElementById('register-page').classList.remove('active');
    }
    
    showRegisterPage() {
        document.getElementById('register-page').classList.add('active');
        document.getElementById('login-page').classList.remove('active');
    }
    
    showAuth() {
        document.getElementById('auth-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
        
        // Hide navigation
        if (window.navigationManager) {
            window.navigationManager.hideNavigation();
        }
        
        // Clear forms
        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();
        
        // Clear errors
        document.querySelectorAll('.error-message').forEach(el => el.classList.remove('show'));
        document.querySelectorAll('input').forEach(el => el.classList.remove('error'));
        
        // Show login page by default
        this.showLoginPage();
    }
    
    showApp() {
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        
        // Show navigation
        if (window.navigationManager) {
            window.navigationManager.showNavigation();
        }
        
        // Initialize app if needed
        if (window.app) {
            window.app.init();
        }
    }
    
    isAuthenticated() {
        return this.currentUser !== null;
    }
    
    getCurrentUser() {
        return this.currentUser;
    }
    
    requireAuth() {
        if (!this.isAuthenticated()) {
            this.showAuth();
            return false;
        }
        return true;
    }
}

// Initialize auth manager
const authManager = new AuthManager();