/**
 * VIBEHUB CORE ENGINE
 * Futuristic Social Media Framework
 * Optimized for Supabase Schema
 */

import { AuthService, DataService, VideoService, ChatService, AdminService, FriendsService, MessagingService, NotificationsService, VibeSignalsService, DebateService, ProfileService, VibeRoomService, supabaseClient, validateEmail, validateUsername, validatePassword } from './services.js';
import Components from './components.js';
import { supabaseStatus, postDraft, isNetworkError } from './resilience.js';

// --- APP STATE ---
const State = {
    user: null,
    currentView: 'start',
    posts: [],
    notifications: [],
    syncRooms: [],
    messages: [],
    theme: 'dark',
    viewData: {},
    navStack: [],
    modalOpen: false
};

// --- ROUTE TABLE ---
// Every view the shell knows how to render. Unknown values resolve gracefully
// (friendly fallback + URL normalisation) instead of producing an error page.
const KNOWN_ROUTES = new Set([
    'home', 'vibestream', 'syncrooms', 'communities', 'debate', 'gameroom',
    'search', 'applications', 'notifications', 'messages', 'profile',
    'settings', 'rules', 'login', 'register', 'admin', 'friends', 'vibematch'
]);

// Views that are only meaningful while signed in. Requesting one of these
// while logged out falls back to the login screen rather than erroring.
const AUTH_ROUTES = new Set([
    'home', 'notifications', 'messages', 'profile', 'settings', 'friends',
    'vibematch', 'syncrooms', 'admin', 'vibestream', 'gameroom', 'communities', 'debate'
]);

/** True when the app can render this view. */
function isValidView(view) {
    return typeof view === 'string' && KNOWN_ROUTES.has(view);
}

/**
 * Parse the current hash into { view, param }.
 * Supports `#home` and `#profile/<userId>`.
 */
function parseHashRoute(hash = (typeof window !== 'undefined' ? window.location.hash : '')) {
    const cleaned = String(hash || '').replace(/^#/, '').replace(/^\/+/, '').split('?')[0];
    if (!cleaned) return null;
    const [rawView, ...rest] = cleaned.split('/');
    const view = rawView.toLowerCase();
    return { view, param: rest.join('/') || null };
}

/** Build the canonical hash for a view (+ optional profile id). */
function buildHash(view, param) {
    if (view === 'profile' && param) return `#profile/${encodeURIComponent(param)}`;
    return `#${view}`;
}

/**
 * Embedded WebViews (e.g. Android WebView wrappers) frequently block
 * `target="_blank"` window creation. Detect those contexts so app links can
 * open in place instead of silently failing.
 */
function isEmbeddedOrStandalone() {
    try {
        const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
        const androidWebView = /Android/i.test(ua) && (/;\s?wv\)/.test(ua) || /\bwv\b/.test(ua));
        const iosWebView = /iPhone|iPad|iPod/i.test(ua) && !/Safari/i.test(ua);
        const standalone =
            (typeof window !== 'undefined' &&
                window.matchMedia &&
                window.matchMedia('(display-mode: standalone)').matches) ||
            (typeof navigator !== 'undefined' && navigator.standalone === true);
        return Boolean(androidWebView || iosWebView || standalone);
    } catch {
        return false;
    }
}

// --- CORE APP CLASS ---
class VibeApp {
    constructor() {
        this.services = {
            auth: new AuthService(),
            data: new DataService(),
            video: new VideoService(),
            chat: new ChatService(),
            admin: new AdminService(),
            friends: new FriendsService(),
            messaging: new MessagingService(),
            notifications: new NotificationsService(),
            vibeSignals: new VibeSignalsService(),
            debates: new DebateService(),
            profile: new ProfileService(),
            vibeRooms: new VibeRoomService()
        };
        // Mood glow state tracking
        this.activeGlowPostId = null;
        this.glowTimeout = null;
        this.init();
    }

    // FIXED: Expose currentUser so components.js can reference window.App.currentUser
    getCurrentUser() {
        return State.user;
    }

    async init() {
        console.log('Vibehub Initializing...');
        window.triggerReactionPopup = this.triggerReactionPopup.bind(this);

        try {
            this.showLoadingScreen();

            // Setup offline detection
            this.setupOfflineDetection();

            // Catch anything that would otherwise blank the app or surface a
            // raw framework error to the user.
            this.setupGlobalErrorHandlers();

            if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
                navigator.serviceWorker.register('./service-worker.js')
                    .catch(err => console.log('Service Worker registration failed:', err));
            }

            this.setupEventListeners();

            // Availability watch + one lightweight boot-time health check.
            this.setupResilience();

            // FIXED: checkSession now returns the full profile (with role from users table)
            // Wrapped so an unreachable/paused Supabase project can never block
            // the app from booting.
            let profile = null;
            try {
                profile = await this.services.auth.checkSession();
            } catch (sessionErr) {
                console.warn('Session restore failed (continuing signed out):', sessionErr);
            }

            if (profile) {
                State.user = profile;
            }

            // Setup realtime subscriptions
            this.setupRealtime();

            // Initialize particle background
            this.initParticleBackground();
        } catch (err) {
            // Even a hard boot failure must leave a usable screen behind.
            console.error('VibeHub init error:', err);
            this.handleUnexpectedError(err);
        } finally {
            setTimeout(() => {
                if (State.user) {
                    this.transitionToApp();
                } else {
                    this.transitionToLogin();
                }
            }, 2000);
        }
    }

    // --- RESILIENCE / ERROR BOUNDARY ---

    setupGlobalErrorHandlers() {
        window.addEventListener('error', (event) => {
            // Resource load failures (img/script) also land here — log them but
            // don't interrupt the session with a toast for every 404 asset.
            const isResourceError = event && event.target && event.target !== window;
            if (isResourceError) {
                console.warn('[VibeHub] Resource failed to load:', event.target?.src || event.target?.href);
                return;
            }
            console.error('[VibeHub] Uncaught error:', event?.error || event?.message);
            this.handleUnexpectedError(event?.error || event?.message);
        });

        window.addEventListener('unhandledrejection', (event) => {
            console.error('[VibeHub] Unhandled promise rejection:', event?.reason);
            this.handleUnexpectedError(event?.reason);
            // Keep the rejection from being surfaced as a browser error page.
            if (event && typeof event.preventDefault === 'function') event.preventDefault();
        });
    }

    /**
     * Non-fatal error boundary. Shows a message and renders an in-app fallback
     * only if the view container was left blank — never a redirect to an error
     * page, and never a silent failure.
     */
    handleUnexpectedError(err) {
        const now = Date.now();
        if (this._lastUnexpectedErrorAt && now - this._lastUnexpectedErrorAt < 4000) return;
        this._lastUnexpectedErrorAt = now;

        try {
            const container = document.getElementById('view-container');
            const isBlank = !container || container.innerHTML.trim() === '';

            if (isBlank && State.currentView && State.currentView !== 'start') {
                this.renderFriendlyFallback(State.currentView, err);
            }

            if (document.getElementById('app') && !document.getElementById('app').classList.contains('hidden')) {
                this.showToast(isNetworkError(err)
                    ? 'Connection issue — we kept your page and session intact. 🔌'
                    : 'Something hiccupped — your page and session are intact. ⚠️');
            }
        } catch (inner) {
            console.error('[VibeHub] Error boundary failed:', inner);
        }
    }

    /** Graceful, in-app fallback so a bad view never becomes an error page. */
    renderFriendlyFallback(view, err) {
        const container = document.getElementById('view-container');
        if (!container) return;

        const unavailable = isNetworkError(err) || !supabaseStatus.isOnline;
        container.innerHTML = `
            <div class="view-header animate-fade">
                <h1 class="view-title">${unavailable ? 'Reconnecting…' : 'We could not load that'}</h1>
                <p class="text-dim">
                    ${unavailable
                        ? 'The VibeHub server is temporarily unreachable. Your session is safe and we are retrying automatically.'
                        : 'That section could not be displayed. Nothing was lost.'}
                </p>
            </div>
            <div class="empty-state">
                <span style="font-size:3rem">${unavailable ? '🔌' : '⚠️'}</span>
                <p>${unavailable ? 'Waiting for the connection to come back.' : 'Try again or head back home.'}</p>
                <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px">
                    <button class="btn-primary" onclick="window.App.renderView('${String(view).replace(/'/g, '')}')">Try Again</button>
                    <button class="btn-secondary" onclick="window.App.navigate('home')">Go to Home</button>
                </div>
            </div>`;
    }

    setupResilience() {
        try {
            supabaseStatus.subscribe((state, snap) => this.onSupabaseStateChange(state, snap));
            // Single, lightweight availability check at boot (not a poll loop).
            if (typeof navigator === 'undefined' || navigator.onLine) {
                supabaseStatus.probeSoon(1500);
            }
        } catch (err) {
            console.warn('Resilience setup failed:', err);
        }
    }

    onSupabaseStateChange(state, snap) {
        if (state === 'online') {
            this.hideConnectionBanner();
            if (this._wasDegraded) {
                this._wasDegraded = false;
                this.showToast('Reconnected to VibeHub ✨');
                this.refreshViewAfterRecovery();
            }
            const draft = postDraft.load();
            if (draft && draft.draft && draft.draft.text) {
                this.showToast('Connection restored — tap “Broadcast Vibe” to publish your saved draft.');
            }
            return;
        }

        if (state === 'reconnecting' || state === 'unavailable') {
            this._wasDegraded = true;
            this.showConnectionBanner(state, snap);
        }
    }

    async refreshViewAfterRecovery() {
        if (!State.user || !isValidView(State.currentView)) return;
        try {
            if (State.currentView === 'home') {
                await this.renderHomeFeed(State.currentHomeTab || 'vibeline');
            } else {
                await this.renderView(State.currentView, false);
            }
        } catch (err) {
            console.warn('Post-recovery refresh failed:', err);
        }
    }

    showConnectionBanner(state, snap) {
        let banner = document.getElementById('connection-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'connection-banner';
            banner.setAttribute('role', 'status');
            banner.setAttribute('aria-live', 'polite');
            banner.style.cssText = `
                position: fixed;
                left: 50%;
                transform: translateX(-50%) translateY(-140px);
                bottom: calc(78px + env(safe-area-inset-bottom, 0px));
                z-index: 10050;
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 10px 14px;
                border-radius: 12px;
                background: rgba(20, 12, 28, 0.96);
                border: 1px solid rgba(255, 120, 60, 0.45);
                color: #fff;
                font-size: 0.85rem;
                max-width: 92vw;
                box-shadow: 0 10px 30px rgba(0,0,0,0.45);
                transition: transform 0.35s ease, opacity 0.35s ease;
                opacity: 0;
                pointer-events: none;
            `;
            document.body.appendChild(banner);
        }

        const retryMs = snap && snap.retryInMs ? Math.round(snap.retryInMs / 1000) : null;
        banner.innerHTML = `
            <span aria-hidden="true">🔌</span>
            <span>${state === 'unavailable'
                ? 'VibeHub is offline. Everything on this page still works; retrying automatically'
                : 'Reconnecting to VibeHub…'}</span>
            <button id="connection-retry-btn" style="background:none;border:1px solid rgba(255,255,255,0.3);color:#fff;border-radius:8px;padding:4px 10px;cursor:pointer;font-size:0.8rem">Retry now</button>
            ${retryMs ? `<span style="opacity:0.7">(${retryMs}s)</span>` : ''}
        `;

        banner.style.pointerEvents = 'auto';
        requestAnimationFrame(() => {
            banner.style.opacity = '1';
            banner.style.transform = 'translateX(-50%) translateY(0)';
        });

        const retryBtn = document.getElementById('connection-retry-btn');
        if (retryBtn) {
            retryBtn.onclick = async () => {
                retryBtn.disabled = true;
                retryBtn.textContent = 'Checking…';
                await supabaseStatus.probeNow({ automatic: true });
                if (!supabaseStatus.isOnline) {
                    retryBtn.disabled = false;
                    retryBtn.textContent = 'Retry now';
                }
            };
        }
    }

    hideConnectionBanner() {
        const banner = document.getElementById('connection-banner');
        if (!banner) return;
        banner.style.opacity = '0';
        banner.style.transform = 'translateX(-50%) translateY(-140px)';
        banner.style.pointerEvents = 'none';
    }

    setupOfflineDetection() {
        // Create offline banner
        const banner = document.createElement('div');
        banner.id = 'offline-banner';
        banner.className = 'offline-banner';
        banner.innerHTML = '⚠️ You are offline. Some features may not work.';
        document.body.appendChild(banner);

        // Listen for online/offline events
        window.addEventListener('online', () => {
            banner.classList.remove('show');
            this.showToast('Back online! 🌐');
        });

        window.addEventListener('offline', () => {
            banner.classList.add('show');
            this.showToast('You are offline 📵');
        });

        // Check initial state
        if (!navigator.onLine) {
            banner.classList.add('show');
        }
    }

    showSkeletonLoading(container, type = 'posts') {
        if (!container) return;

        let skeletonHTML = '';

        if (type === 'posts') {
            skeletonHTML = Array(3).fill(0).map(() => `
                <div class="post-card glass-panel skeleton-post">
                    <div class="skeleton-header">
                        <div class="skeleton-avatar skeleton"></div>
                        <div class="skeleton-text">
                            <div class="skeleton-line skeleton" style="width: 30%;"></div>
                            <div class="skeleton-line skeleton short"></div>
                        </div>
                    </div>
                    <div class="skeleton-content skeleton"></div>
                    <div class="skeleton-line skeleton" style="width: 60%;"></div>
                </div>
            `).join('');
        } else if (type === 'profile') {
            skeletonHTML = `
                <div class="profile-container">
                    <div class="profile-banner">
                        <div class="profile-header glass-panel">
                            <div class="skeleton-avatar skeleton" style="width: 140px; height: 140px;"></div>
                            <div style="flex: 1;">
                                <div class="skeleton-line skeleton" style="width: 40%; margin-bottom: 10px;"></div>
                                <div class="skeleton-line skeleton short"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        container.innerHTML = skeletonHTML;
    }

    handleError(error, context = 'operation') {
        console.error(`Error during ${context}:`, error);
        
        // Check if it's a network error
        if (!navigator.onLine) {
            this.showToast('No internet connection. Please check your network. 📵');
            return;
        }

        // Check for specific Supabase errors
        if (error?.message?.includes('JWT')) {
            this.showToast('Session expired. Please log in again. 🔑');
            this.handleLogout();
            return;
        }

        if (error?.code === 'PGRST301') {
            this.showToast('Database error. Please try again later. 🗄️');
            return;
        }

        // Generic error message
        this.showToast(`Failed to ${context}. Please try again. ⚠️`);
    }

    // Setup realtime subscriptions
    setupRealtime() {
        try {
            // Subscribe to new posts
            this.services.data.subscribeToPosts((newPost) => {
                console.log('New post received:', newPost);
                // Show toast notification
                this.showNewPostToast(newPost);
                // Refresh timeline if on home
                if (State.currentView === 'home' && State.currentHomeTab === 'vibeline') {
                    this.showNewPostsIndicator();
                }
            });
            
            // Subscribe to notifications
            if (State.user) {
                this.subscribeToNotifications();
            }
        } catch (err) {
            console.warn('Realtime setup failed:', err);
        }
    }
    
    subscribeToNotifications() {
        if (!State.user) return;
        
        try {
            const subscription = supabaseClient
                .channel('notifications')
                .on('postgres_changes', {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${State.user.id}`
                }, (payload) => {
                    console.log('New notification:', payload.new);
                    this.handleNewNotification(payload.new);
                })
                .subscribe();
            
            // Store subscription for cleanup
            this.notificationSubscription = subscription;
        } catch (err) {
            console.error('Error subscribing to notifications:', err);
        }
    }
    
    handleNewNotification(notification) {
        // Show toast
        this.showNotificationToast(notification);
        
        // Update badge counts
        this.updateNotificationBadges();
        
        // Play sound if enabled
        if (window.App?.playSound) {
            window.App.playSound('notification');
        }
    }
    
    showNotificationToast(notification) {
        const icons = {
            friend_request: '🤝',
            friend_accepted: '✨',
            comment: '💬',
            message: '✉️',
            like: '❤️',
            mention: '@'
        };
        
        const icon = icons[notification.type] || '🔔';
        
        const toast = document.createElement('div');
        toast.className = 'notification-toast glass-panel';
        toast.innerHTML = `
            <div class="notification-toast-icon">${icon}</div>
            <div class="notification-toast-content">
                <div class="notification-toast-title">${notification.title}</div>
                <div class="notification-toast-message">${notification.message}</div>
            </div>
        `;
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(-100px);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 15px 20px;
            border-radius: 12px;
            border: 1px solid rgba(157, 80, 187, 0.3);
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
            animation: toastSlideDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            cursor: pointer;
            min-width: 300px;
            max-width: 90vw;
        `;
        
        // Click to navigate
        toast.addEventListener('click', () => {
            this.navigateToNotificationSource(notification);
            toast.remove();
        });
        
        document.body.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.style.animation = 'toastSlideUp 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }
    
    navigateToNotificationSource(notification) {
        switch(notification.type) {
            case 'friend_request':
            case 'friend_accepted':
                this.navigate('friends');
                break;
            case 'comment':
            case 'like':
                if (notification.reference_id) {
                    this.showCommentModal(notification.reference_id);
                }
                break;
            case 'message':
                if (notification.reference_id) {
                    // Open conversation
                    this.navigate('messages');
                }
                break;
            default:
                this.navigate('notifications');
        }
    }
    
    async updateNotificationBadges() {
        if (!State.user) return;
        
        try {
            const count = await this.services.notifications.getUnreadCount(State.user.id);
            
            // Update top bar badge
            const topBadge = document.getElementById('notif-badge');
            if (topBadge) {
                topBadge.textContent = count;
                topBadge.classList.toggle('hidden', count === 0);
            }
            
            // Update sidebar badge
            const sidebarBadge = document.getElementById('sidebar-notif-badge');
            if (sidebarBadge) {
                sidebarBadge.textContent = count;
                sidebarBadge.classList.toggle('hidden', count === 0);
            }
        } catch (err) {
            console.error('Error updating notification badges:', err);
        }
    }
    
    showNewPostToast(post) {
        const toast = document.createElement('div');
        toast.className = 'new-post-toast glass-panel';
        toast.innerHTML = `
            <div class="new-post-toast-avatar">
                <img src="${post.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}" alt="">
            </div>
            <div class="new-post-toast-content">
                <strong>${post.displayName || 'Someone'}</strong> just posted
            </div>
        `;
        
        toast.style.cssText = `
            position: fixed;
            top: 80px;
            left: 50%;
            transform: translateX(-50%) translateY(-100px);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 18px;
            border-radius: 25px;
            cursor: pointer;
            animation: toastSlideDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        `;
        
        toast.addEventListener('click', () => {
            this.navigate('home');
            toast.remove();
        });
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'toastSlideUp 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
    
    showNewPostsIndicator() {
        const feed = document.getElementById('post-feed');
        if (!feed) return;
        
        // Check if indicator already exists
        if (feed.querySelector('.new-posts-indicator')) return;
        
        const indicator = document.createElement('div');
        indicator.className = 'new-posts-indicator';
        indicator.innerHTML = `
            <span>🆕 New posts available</span>
            <button onclick="window.App.renderHomeFeed('vibeline')">Load</button>
        `;
        
        indicator.style.cssText = `
            position: sticky;
            top: 10px;
            z-index: 100;
            background: linear-gradient(135deg, rgba(157, 80, 187, 0.9), rgba(255, 100, 50, 0.9));
            padding: 10px 15px;
            border-radius: 25px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            animation: indicatorPulse 2s ease-in-out infinite;
        `;
        
        feed.insertBefore(indicator, feed.firstChild);
    }

    // Particle Background System
    initParticleBackground() {
        const container = document.getElementById('particle-background');
        if (!container) return;
        
        // Create 30 particles max for performance
        const particleCount = 30;
        
        for (let i = 0; i < particleCount; i++) {
            this.createParticle(container);
        }
    }
    
    createParticle(container) {
        const particle = document.createElement('div');
        particle.className = 'bg-particle';
        
        // Random properties
        const size = Math.random() * 3 + 2; // 2-5px
        const startX = Math.random() * 100; // 0-100%
        const duration = Math.random() * 20 + 15; // 15-35s
        const delay = Math.random() * duration;
        const opacity = Math.random() * 0.3 + 0.1; // 0.1-0.4
        
        // Apply styles
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: rgba(255, 255, 255, ${opacity});
            border-radius: 50%;
            left: ${startX}%;
            bottom: -10px;
            box-shadow: 0 0 ${size * 2}px rgba(255, 255, 255, ${opacity * 0.5});
            animation: floatParticle ${duration}s linear ${delay}s infinite;
            pointer-events: none;
        `;
        
        container.appendChild(particle);
    }

    showLoadingScreen() {
        const loading = document.getElementById('loading-screen');
        if (loading) {
            loading.style.visibility = 'visible';
            loading.style.opacity = '1';
            this.createStars();
            this.initLoadingParticles();
        }
    }

    transitionToLogin() {
        const loading = document.getElementById('loading-screen');
        const login = document.getElementById('login-screen');
        const app = document.getElementById('app');

        if (loading) loading.style.opacity = '0';

        setTimeout(() => {
            if (loading) loading.style.visibility = 'hidden';
            if (login) {
                login.style.opacity = '1';
                login.style.visibility = 'visible';
                this.initLoginParticles();
            }
            if (app) app.classList.add('hidden');
        }, 500);

        // Safety net: force login screen visible if transition stalls
        setTimeout(() => {
            const loginEl = document.getElementById('login-screen');
            if (loginEl && loginEl.style.visibility !== 'visible') {
                loginEl.style.opacity = '1';
                loginEl.style.visibility = 'visible';
            }
        }, 1200);

        this.resetAuthForms();
    }

    transitionToApp() {
        const loading = document.getElementById('loading-screen');
        const login = document.getElementById('login-screen');
        const app = document.getElementById('app');

        if (loading) loading.style.opacity = '0';
        if (login) login.style.opacity = '0';

        setTimeout(() => {
            if (loading) loading.style.visibility = 'hidden';
            if (login) login.style.visibility = 'hidden';
            if (app) {
                app.classList.remove('hidden');
                app.style.opacity = '1';
            }
            this.enterAppAtRoute();
        }, 500);

        // Safety net: force app visible if transition stalls
        setTimeout(() => {
            const appEl = document.getElementById('app');
            if (appEl && appEl.classList.contains('hidden')) {
                appEl.classList.remove('hidden');
                appEl.style.opacity = '1';
                this.enterAppAtRoute();
            }
        }, 1200);
    }

    /**
     * Enter the app at whatever route the URL points to (so refreshing a nested
     * URL keeps the user where they were), otherwise fall back to home.
     */
    enterAppAtRoute() {
        if (this._enteredApp) return;
        this._enteredApp = true;

        try {
            const restored = this.restoreRouteFromHash();
            if (!restored) this.navigate('home');
        } catch (err) {
            console.error('[VibeHub] Route restore failed, showing home:', err);
            this.navigate('home');
        }
    }

    async handleLogout() {
        await this.services.auth.logout(); // always succeeds (try-catch-finally in service)
        State.user = null;
        this._enteredApp = false;
        history.replaceState({ view: 'home' }, '', '#home');
        this.resetAuthForms();
        this.transitionToLogin();
    }

    resetAuthForms() {
        ['login-email', 'login-password', 'signup-name', 'signup-username', 'signup-email', 'signup-password'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        const loginBtn = document.querySelector('#login-form-view .login-submit');
        if (loginBtn) { loginBtn.disabled = false; loginBtn.innerHTML = '<span>✨</span> Enter The Pulse'; }
        const signupBtn = document.querySelector('#signup-form-view .login-submit');
        if (signupBtn) { signupBtn.disabled = false; signupBtn.innerHTML = '<span>🚀</span> Create Identity'; }
        this._loginInProgress = false;
        this._registerInProgress = false;
        // Show login form by default
        const loginView = document.getElementById('login-form-view');
        const signupView = document.getElementById('signup-form-view');
        if (loginView) loginView.style.display = 'block';
        if (signupView) signupView.style.display = 'none';
    }

    openGameHub() {
        this.showLoadingScreen();
        setTimeout(() => {
            window.App.navigate('gameroom');
        }, 2000);
    }

    viewProfile(userId) {
        this.navigate('profile', userId);
    }

    createStars() {
        const starfield = document.getElementById('starfield');
        if (!starfield) return;
        for (let i = 0; i < 200; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = `${Math.random() * 100}%`;
            star.style.top = `${Math.random() * 100}%`;
            star.style.animationDelay = `${Math.random() * 2}s`;
            starfield.appendChild(star);
        }
    }

    initLoadingParticles() {
        const container = document.getElementById('loading-particles');
        if (!container) return;
        for (let i = 0; i < 80; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.left = `${Math.random() * 100}%`;
            p.style.top = `${Math.random() * 100}%`;
            container.appendChild(p);
        }
    }

    initLoginParticles() {
        const container = document.getElementById('login-particles');
        if (!container) return;
        for (let i = 0; i < 60; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.left = `${Math.random() * 100}%`;
            p.style.top = `${Math.random() * 100}%`;
            container.appendChild(p);
        }
    }

    setupEventListeners() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                this.navigate(e.currentTarget.dataset.view);
            });
        });

        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                if (e.target.value.length > 0) this.navigate('search');
            });
        }

        const postBtn = document.getElementById('create-post-btn');            if (postBtn) postBtn.addEventListener('click', () => this.showCreatePostModal());

        const adminTrigger = document.getElementById('admin-trigger');
        if (adminTrigger) adminTrigger.addEventListener('click', () => this.navigate('admin'));

        // Enhanced back button handling
        window.addEventListener('popstate', (e) => {
            this.handleBackButton(e);
        });

        // Deep-link / refresh handling: keep the URL and the rendered view in sync.
        window.addEventListener('hashchange', () => {
            const route = parseHashRoute();
            if (route && isValidView(route.view) && route.view !== State.currentView) {
                this.navigate(route.view, route.view === 'profile' ? route.param : null);
            }
        });

        // Prevent accidental app exit on mobile back button
        window.addEventListener('beforeunload', (e) => {
            if (State.modalOpen) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
    }

    /**
     * Resolve the initial route from the URL hash so refreshing or arriving at
     * a nested URL lands on a valid view instead of a blank/error state.
     */
    restoreRouteFromHash({ replace = true } = {}) {
        const route = parseHashRoute();

        if (!route) {
            return false;
        }

        if (!isValidView(route.view)) {
            // Unknown route: normalise it back to home instead of erroring.
            console.warn('[VibeHub] Unknown route in URL, falling back to home:', route.view);
            if (replace) history.replaceState({ view: 'home' }, '', '#home');
            this.showToast('That link is not available — showing your feed instead.');
            return false;
        }

        if (AUTH_ROUTES.has(route.view) && !State.user) {
            // Protected route while signed out: stay on the login screen and
            // remember nothing sensitive. No error page.
            if (replace) history.replaceState({ view: 'home' }, '', '#home');
            return false;
        }

        const data = route.view === 'profile' ? route.param : null;
        State.navStack = [];
        State.currentView = route.view;
        if (data) State.viewingUserId = data;
        this.renderView(route.view, true);
        return true;
    }

    handleBackButton(e) {
        // Priority 1: Close open modals
        const modal = document.getElementById('modal-container');
        const sidebar = document.getElementById('mobile-sidebar');
        
        if (modal && !modal.classList.contains('hidden')) {
            this.closeModal();
            // Push current state back to prevent actual back navigation
            history.pushState({ view: State.currentView }, '', `#${State.currentView}`);
            return;
        }
        
        // Priority 2: Close mobile sidebar
        if (sidebar && !sidebar.classList.contains('hidden')) {
            this.toggleMobileMenu();
            history.pushState({ view: State.currentView }, '', `#${State.currentView}`);
            return;
        }
        
        // Priority 3: Navigate back in app history
        if (e.state && e.state.view) {
            // Don't allow going back to login when logged in
            if (State.user && e.state.view === 'login') {
                history.pushState({ view: State.currentView }, '', `#${State.currentView}`);
                return;
            }

            // Never render a view we do not know about — fall back to home.
            if (!isValidView(e.state.view)) {
                this.navigate('home');
                return;
            }

            this.renderView(e.state.view, false);

            // If at root and trying to go back, show exit confirmation
            if (e.state.view === 'home' && State.navStack.length <= 1) {
                this.showExitConfirmation();
            }
        }
    }

    showExitConfirmation() {
        // Show a toast instead of blocking - mobile users expect to exit
        this.showToast('Press back again to exit VibeHub 👋');
        
        // Push home state back so they can exit on next back
        setTimeout(() => {
            history.pushState({ view: 'home' }, '', '#home');
        }, 100);
    }

     navigate(view, data = null) {
         // Coerce unknown routes into a valid one rather than rendering an error
         // page or pushing a broken URL into history.
         if (!isValidView(view)) {
             if (view && view !== 'start') {
                 console.warn('[VibeHub] navigate() blocked unknown view:', view);
                 this.showToast('That section is not available yet.');
             }
             view = 'home';
             data = null;
         }

         // Protected views while signed out go to the login screen.
         if (AUTH_ROUTES.has(view) && !State.user) {
             this.handleLogout();
             return;
         }

         // Allow re-navigating to profile even if already on profile view (for viewing different users)
         // Allow navigation from 'start' state (initial state before first render)
         if (State.currentView === view && view !== 'profile' && State.currentView !== 'start') return;
         
         // Add to navigation stack
         State.navStack.push({ view: State.currentView, data: State.viewData });
         if (State.navStack.length > 10) State.navStack.shift(); // Limit stack size
         
         // Clear viewingUserId when navigating away from profile
         if (view !== 'profile') {
             State.viewingUserId = null;
         }
         
         // Store view data if provided
         if (data) {
             State.viewData = data;
             // Set viewingUserId when navigating to profile with user ID
             if (view === 'profile' && typeof data === 'string') {
                 State.viewingUserId = data;
             }
         }
         
         history.pushState({ view }, '', buildHash(view, typeof data === 'string' ? data : null));
         this.renderView(view);
     }

    async renderView(view, updateNav = true) {
        // Guard: an invalid view must never reach the renderer or the URL bar.
        if (!isValidView(view)) {
            console.warn('[VibeHub] renderView() received invalid view:', view);
            view = 'home';
            history.replaceState({ view }, '', '#home');
        }

        State.currentView = view;
        const container = document.getElementById('view-container');
        if (!container) return;

        if (updateNav) {
            document.querySelectorAll('.nav-link').forEach(l => {
                l.classList.toggle('active', l.dataset.view === view);
            });
        }

        container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';

        try {
            switch (view) {
                case 'home': {
                    // Initialize home with default Vibeline tab
                    await this.renderHomeFeed('vibeline');
                    break;
                }
                case 'vibestream': {
                    // FIXED: getVibeStreamHTML was called but never defined — added below
                    const videos = await this.services.video.getVibeStream();
                    container.innerHTML = this.getVibeStreamHTML(videos);
                    this.attachViewEvents();
                    break;
                }
                case 'syncrooms': {
                    // FIXED: getSyncRoomsHTML was called but never defined — added below
                    const rooms = await this.services.chat.getSyncRooms();
                    container.innerHTML = this.getSyncRoomsHTML(rooms);
                    break;
                }
                case 'communities': {
                    // Load vibe rooms with sections
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    
                    const [communities, trending, suggested] = await Promise.all([
                        this.services.vibeRooms.getVibeRooms({ sort: 'newest', limit: 50 }),
                        this.services.vibeRooms.getTrendingVibeRooms(6),
                        State.user ? this.services.vibeRooms.getSuggestedVibeRooms(State.user.id, 6) : Promise.resolve([])
                    ]);
                    
                    container.innerHTML = this.getCommunitiesHTML(communities, trending, suggested);
                    break;
                }
                case 'debate': {
                    // Debate Rooms - separate from Communities
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    const debates = await this.services.debates.getActiveDebates();
                    container.innerHTML = this.getDebatesListHTML(debates);
                    break;
                }
                case 'gameroom': {
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    
                    // Pass current user to game lobby
                    window.VibeHubUser = {
                        name: State.user?.name || State.user?.username || 'Player',
                        avatar: State.user?.avatar_emoji || '🧠'
                    };
                    
                    // Load game lobby via iframe
                    container.innerHTML = `
                        <div class="gameroom-container">
                            <iframe 
                                src="vibehub-game-lobby-v9.html" 
                                class="gameroom-iframe"
                                allow="microphone; camera"
                            ></iframe>
                        </div>
                    `;
                    break;
                }
                case 'search': {
                    // FIXED: was falling to default for all users
                    container.innerHTML = this.getSearchHTML();
                    this.attachSearchEvents();
                    break;
                }
                case 'applications': {
                    container.innerHTML = this.getApplicationsHTML();
                    break;
                }
                case 'notifications': {
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    const notifications = await this.services.notifications.getNotifications(State.user.id);
                    container.innerHTML = this.getNotificationsHTML(notifications);
                    break;
                }
                case 'messages': {
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    const conversations = await this.services.messaging.getConversations(State.user.id);
                    container.innerHTML = this.getMessagesHTML(conversations);
                    this.attachMessagesEvents();
                    break;
                }
                case 'profile': {
                    if (State.viewingUserId && State.viewingUserId !== State.user?.id) {
                        const profileUser = await this.services.data.getUserById(State.viewingUserId);
                        if (profileUser) {
                            container.innerHTML = await this.getProfileHTML(profileUser, false);
                            this.attachProfileEvents();
                        } else {
                            container.innerHTML = '<div class="error-view"><h2>User not found</h2></div>';
                        }
                    } else {
                        container.innerHTML = await this.getProfileHTML(State.user, true);
                        this.attachProfileEvents();
                    }
                    break;
                }
                case 'settings': {
                    // FIXED: was falling to default for all users
                    container.innerHTML = this.getSettingsHTML();
                    this.attachSettingsEvents();
                    break;
                }
                case 'rules': {
                    container.innerHTML = this.getRulesHTML();
                    break;
                }
                case 'login':
                case 'register': {
                    container.innerHTML = this.getAuthHTML(view);
                    break;
                }
                case 'admin': {
                    // FIXED: role check now works correctly because login() returns profile with role
                    if (State.user?.role !== 'admin' && State.user?.email !== 'yamasseetechnology@gmail.com') {
                        container.innerHTML = '<div class="error-view"><h2>Access Denied</h2><p>Neural pattern not authorized for admin access.</p></div>';
                        return;
                    }
                    // FIXED: getStats uses Promise.allSettled so missing tables don't crash panel
                    const stats = await this.services.admin.getStats();
                    const users = await this.services.admin.getAllUsers();
                    container.innerHTML = Components.adminPanel(stats, users);
                    break;
                }
                case 'friends': {
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    const friendsData = await this.getFriendsData();
                    container.innerHTML = this.getFriendsHTML(friendsData);
                    this.attachFriendsEvents();
                    break;
                }
                case 'vibematch': {
                    if (!State.user) {
                        container.innerHTML = '<div class="error-view"><h2>Please log in to see your vibe matches</h2></div>';
                        break;
                    }
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    const matches = await this.services.data.getVibeMatches(State.user.id);
                    container.innerHTML = this.getVibeMatchHTML(matches);
                    break;
                }
                default:
                    container.innerHTML = `
                        <div class="view-header animate-fade">
                            <h1 class="view-title">${view.charAt(0).toUpperCase() + view.slice(1)}</h1>
                            <p class="text-dim">This feature is coming soon to the Pulse.</p>
                        </div>
                        <div class="empty-state">
                            <span style="font-size:3rem">🚧</span>
                            <p>Nothing is broken — this section just has not launched yet.</p>
                            <button class="btn-primary" onclick="window.App.navigate('home')">Back to Home</button>
                        </div>`;
            }
        } catch (err) {
            console.error('renderView error:', err);

            // Distinguish an outage from a genuine application error so the user
            // gets an accurate message (and never a raw framework error page).
            const unavailable = isNetworkError(err) || !supabaseStatus.isOnline;

            if (unavailable) {
                this.renderFriendlyFallback(view, err);
            } else {
                container.innerHTML = `
                    <div class="error-view">
                        <h2>We could not load this section</h2>
                        <p class="text-dim">${(err && err.message) ? String(err.message).replace(/</g, '&lt;') : 'Please try again in a moment.'}</p>
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
                            <button class="btn-primary" onclick="window.App.renderView('${String(view).replace(/'/g, '')}')">Try Again</button>
                            <button class="btn-secondary" onclick="window.App.navigate('home')">Go to Home</button>
                        </div>
                    </div>`;
            }
        }
    }

    // FIXED: Was defined in old getVibeStreamHTML call but method was missing
    getVibeStreamHTML(videos) {
        return `
            <div class="view-header animate-fade">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                    <div>
                        <h1 class="view-title">VibeStream</h1>
                        <p class="text-dim">Live neural broadcasts from the collective.</p>
                    </div>
                    <button class="btn-primary" onclick="window.App.showStartStreamModal()">📡 Start Stream</button>
                </div>
            </div>
            <div class="video-feed">
                ${videos && videos.length > 0
                    ? videos.map(v => Components.video(v)).join('')
                    : `<div class="empty-state">
                           <span style="font-size:3rem">📺</span>
                           <p>No streams active in the Pulse right now.</p>
                           <p class="text-dim">Be the first to go live!</p>
                       </div>`
                }
            </div>`;
    }
    showStartStreamModal() {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        content.innerHTML = '<div class="modal-header"><h2>Start a Stream</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:20px"><input type="text" id="stream-title" class="login-input" placeholder="Stream title" style="margin-bottom:15px;width:100%"><textarea id="stream-description" class="login-input" placeholder="What is your stream about?" rows="3" style="margin-bottom:15px;width:100%;resize:none"></textarea><button class="btn-primary" onclick="window.App.startStream()" style="width:100%">Go Live!</button></div>';

        modal.classList.remove('hidden');
        this.openModal();
    }


    async startStream() {
        const title = document.getElementById('stream-title')?.value?.trim();
        const description = document.getElementById('stream-description')?.value?.trim();
        
        if (!title) {
            this.showToast('Please enter a stream title');
            return;
        }
        
        try {
            await this.services.video.createStream(State.user.id, title, description || '');
            this.closeModal();
            this.showToast('Stream created! Go live from your streaming tool.');
            this.navigate('vibestream');
        } catch (err) {
            console.error('Error starting stream:', err);
            this.showToast('Could not start stream: ' + err.message);
        }
    }

    // FIXED: Was defined in old getSyncRoomsHTML call but method was missing
    getSyncRoomsHTML(rooms) {
        return `
            <div class="view-header animate-fade">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                    <div>
                        <h1 class="view-title">Sync Rooms</h1>
                        <p class="text-dim">Real-time neural convergence spaces.</p>
                    </div>
                    <button class="btn-primary" onclick="window.App.showCreateSyncRoomModal()">+ Create Room</button>
                </div>
            </div>
            <div class="rooms-grid">
                ${rooms && rooms.length > 0
                    ? rooms.map(r => Components.room(r)).join('')
                    : `<div class="empty-state">
                           <span style="font-size:3rem">💬</span>
                           <p>No active Sync Rooms. Be the first to open one.</p>
                       </div>`
                }
            </div>`;
    }

    showCreateSyncRoomModal() {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        content.innerHTML = `
            <div class="modal-header">
                <h2>Create Sync Room</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div style="padding:20px">
                <input type="text" id="sync-room-name" class="login-input" placeholder="Room name" style="margin-bottom:15px;width:100%">
                <textarea id="sync-room-desc" class="login-input" placeholder="Description (optional)" rows="3" style="margin-bottom:15px;width:100%;resize:none"></textarea>
                <select id="sync-room-privacy" class="login-input" style="margin-bottom:15px;width:100%">
                    <option value="public">🌍 Public - Anyone can join</option>
                    <option value="friends">🤝 Friends Only</option>
                    <option value="private">🔒 Private - Invite only</option>
                </select>
                <button class="btn-primary" onclick="window.App.createSyncRoom()" style="width:100%">Create Room</button>
            </div>`;

        modal.classList.remove('hidden');
    }

    async createSyncRoom() {
        const name = document.getElementById('sync-room-name')?.value?.trim();
        const description = document.getElementById('sync-room-desc')?.value?.trim();
        const privacy = document.getElementById('sync-room-privacy')?.value;

        if (!name) {
            this.showToast('Please enter a room name');
            return;
        }

        try {
            await this.services.chat.createSyncRoom({
                name,
                description,
                privacy,
                ownerId: State.user.id
            });
            this.closeModal();
            this.showToast('Room created! 🎉');
            this.navigate('syncrooms');
        } catch (err) {
            this.showToast('Could not create room: ' + err.message);
        }
    }

    async joinSyncRoom(roomId) {
        const container = document.getElementById('view-container');
        if (!container) return;

        container.innerHTML = `
            <div class="view-header animate-fade">
                <button class="btn-secondary" onclick="window.App.navigate('syncrooms')">← Back</button>
            </div>
            <div class="sync-room-chat glass-panel">
                <div class="sync-room-messages" id="sync-room-messages">
                    <div class="empty-state"><p>No messages yet. Start the conversation!</p></div>
                </div>
                <div class="sync-room-input">
                    <input type="text" id="sync-room-msg-input" placeholder="Type a message..." 
                           onkeydown="if(event.key==='Enter')window.App.sendSyncRoomMessage('${roomId}')">
                    <div class="quick-reactions">
                        <button onclick="window.App.sendQuickReaction('${roomId}', 'like')">👍</button>
                        <button onclick="window.App.sendQuickReaction('${roomId}', 'heat')">🔥</button>
                        <button onclick="window.App.sendQuickReaction('${roomId}', 'wild')">🦁</button>
                        <button onclick="window.App.sendQuickReaction('${roomId}', 'mindblown')">🤯</button>
                    </div>
                    <button class="btn-primary" onclick="window.App.sendSyncRoomMessage('${roomId}')">Send</button>
                </div>
            </div>`;
    }

    async sendSyncRoomMessage(roomId) {
        const input = document.getElementById('sync-room-msg-input');
        const content = input?.value?.trim();
        
        if (!content) return;

        try {
            await this.services.chat.sendSyncRoomMessage(roomId, State.user.id, content);
            input.value = '';
            this.showToast('Message sent! ✨');
        } catch (err) {
            this.showToast('Could not send: ' + err.message);
        }
    }

    async sendQuickReaction(roomId, type) {
        try {
            await this.services.chat.sendSyncRoomMessage(roomId, State.user.id, `[reaction:${type}]`);
        } catch (err) {
            console.error('Quick reaction error:', err);
        }
    }

    async sendStreamReaction(streamId, type) {
        const emojis = { like: '👍', heat: '🔥', wild: '🦁', mindblown: '🤯', admire: '✨' };
        const emoji = emojis[type] || '👍';
        
        // Show floating animation
        const container = document.getElementById(`floating-reactions-${streamId}`);
        if (container) {
            const floatEl = document.createElement('span');
            floatEl.className = 'floating-reaction';
            floatEl.innerText = emoji;
            floatEl.style.left = Math.random() * 80 + 10 + '%';
            container.appendChild(floatEl);
            setTimeout(() => floatEl.remove(), 2000);
        }
        
        this.showToast(`Reacted ${emoji}`);
    }

    getCommunitiesHTML(communities, trending = [], suggested = []) {
        return `
            <div class="view-header animate-fade" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:15px">
                <div>
                    <h1 class="view-title">Vibe Rooms</h1>
                    <p class="text-dim">Find your frequency. Join the energy.</p>
                </div>
                <button class="btn-primary create-room-btn" onclick="window.App.showCreateRoomModal()">
                    <span class="btn-icon">+</span> Create Room
                </button>
            </div>
            
            <!-- Trending Section -->
            ${trending.length > 0 ? `
                <div class="vibe-rooms-section">
                    <h3 class="section-title">
                        <span class="title-icon">🔥</span> Trending Now
                    </h3>
                    <div class="vibe-rooms-grid">
                        ${trending.map(room => this.getVibeRoomCard(room)).join('')}
                    </div>
                </div>
            ` : ''}
            
            <!-- Suggested Section -->
            ${suggested.length > 0 ? `
                <div class="vibe-rooms-section">
                    <h3 class="section-title">
                        <span class="title-icon">✨</span> Your Vibe Matches
                    </h3>
                    <div class="vibe-rooms-grid">
                        ${suggested.map(room => this.getVibeRoomCard(room)).join('')}
                    </div>
                </div>
            ` : ''}
            
            <!-- All Rooms -->
            <div class="vibe-rooms-section">
                <h3 class="section-title">
                    <span class="title-icon">🌊</span> All Vibe Rooms
                </h3>
                <div class="vibe-rooms-grid">
                    ${communities && communities.length > 0
                        ? communities.map(room => this.getVibeRoomCard(room)).join('')
                        : `<div class="empty-state">
                               <span style="font-size:3rem">🌊</span>
                               <p>No vibe rooms yet. Be the first to create one!</p>
                               <button class="btn-primary" onclick="window.App.showCreateRoomModal()" style="margin-top:15px">
                                   Create Vibe Room
                               </button>
                           </div>`
                    }
                </div>
            </div>`;
    }

    getVibeRoomCard(room) {
        const energyLevel = room.energy_score > 1000 ? 'high' : room.energy_score > 500 ? 'medium' : 'low';
        const isActive = room.active_count > 5;
        
        return `
            <div class="vibe-room-card glass-panel animate-slide-up energy-${energyLevel}" 
                 onclick="window.App.openVibeRoom('${room.id}')"
                 style="background-image: ${room.cover_image_url ? `url(${room.cover_image_url})` : 'none'}">
                <div class="vibe-room-card-overlay"></div>
                <div class="vibe-room-content">
                    <div class="vibe-room-header">
                        <span class="vibe-room-emoji">${room.emoji_banner || '🌊'}</span>
                        ${isActive ? '<span class="active-indicator">● Live</span>' : ''}
                    </div>
                    <h3 class="vibe-room-name">${room.name}</h3>
                    <p class="vibe-room-description">${room.description || 'Join the energy.'}</p>
                    <div class="vibe-room-tags">
                        ${(room.vibe_tags || []).slice(0, 3).map(tag => `
                            <span class="vibe-tag">${tag}</span>
                        `).join('')}
                    </div>
                    <div class="vibe-room-stats">
                        <span class="stat">
                            <span class="stat-icon">👥</span> ${room.member_count || 0}
                        </span>
                        <span class="stat">
                            <span class="stat-icon">⚡</span> ${room.energy_score || 0}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    getDebatesListHTML(debates) {
        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">Debate Rooms</h1>
                <p class="text-dim">Challenge perspectives. Shape the discourse.</p>
            </div>
            <div class="debates-list">
                ${debates && debates.length > 0
                    ? debates.map(d => `
                        <div class="debate-card glass-panel animate-slide-up" onclick="window.App.openDebateRoom('${d.id}')">
                            <div class="debate-header">
                                <h3>${d.title || 'Untitled Debate'}</h3>
                                <div style="display:flex;align-items:center;gap:8px">
                                    <span class="debate-status ${d.status}">${d.status}</span>
                                    ${d.created_by?.id === window.App?.getCurrentUser?.()?.id ? `<button class="btn-danger btn-small" onclick="event.stopPropagation(); window.App.closeDebateRoom('${d.id}')" title="Close Debate" style="font-size:0.7rem;padding:2px 8px">Close</button>` : ''}
                                </div>
                            </div>
                            <p>${d.description || 'Join the discussion.'}</p>
                            <div class="debate-stats">
                                <span>👥 ${d.participant_count || 0} participants</span>
                                <span>💬 ${d.comment_count || 0} arguments</span>
                            </div>
                            <div class="debate-sides">
                                <span class="side-a">${d.side_a_label || 'Side A'}</span>
                                <span class="vs">VS</span>
                                <span class="side-b">${d.side_b_label || 'Side B'}</span>
                            </div>
                        </div>`).join('')
                    : `<div class="empty-state">
                           <span style="font-size:3rem">🗳️</span>
                           <p>No active debates. Start one!</p>
                           <button class="btn-primary" onclick="window.App.showToast('Create debate feature coming soon!')">Start a Debate</button>
                       </div>`
                }
            </div>`;
    }

    async openCommunity(communityId) {
        const container = document.getElementById('view-container');
        if (!container) return;

        container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';

        try {
            const community = await this.services.data.getCommunityDetails(communityId);
            if (!community) {
                container.innerHTML = '<div class="empty-state"><p>Community not found.</p></div>';
                return;
            }

            const isMember = await this.services.data.isCommunityMember(communityId, State.user?.id);
            
            container.innerHTML = this.getCommunityDetailHTML(community, isMember);
            this.attachCommunityEvents(communityId);
        } catch (err) {
            container.innerHTML = '<div class="empty-state"><p>Could not load community.</p></div>';
        }
    }

    getCommunityDetailHTML(community, isMember) {
        const postsHTML = community.posts?.length > 0
            ? community.posts.map(p => `
                <div class="post-card glass-panel">
                    <div class="post-header">
                        <img src="${p.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + p.userId}" class="post-avatar" onclick="window.App.navigate('profile', '${p.userId}')" style="cursor: pointer;">
                        <div>
                            <strong onclick="window.App.navigate('profile', '${p.userId}')" style="cursor: pointer;">${p.displayName || p.handle || 'User'}</strong>
                            <span class="text-dim">@${p.user?.username || 'user'}</span>
                        </div>
                    </div>
                    <p class="post-content">${p.content}</p>
                </div>
            `).join('')
            : '<div class="empty-state"><p>No posts yet. Be the first to post!</p></div>';

        return `
            <div class="view-header animate-fade">
                <button class="btn-secondary" onclick="window.App.navigate('communities')" style="margin-bottom:10px">← Back</button>
                <div class="community-header-main">
                    <span class="community-icon-large">${community.emoji_banner || '👥'}</span>
                    <div>
                        <h1 class="view-title">${community.name}</h1>
                        <p class="text-dim">${community.description || ''}</p>
                        <span class="community-category">${community.category || 'General'}</span>
                        <span class="text-dim" style="margin-left:10px">${community.memberCount || 0} members</span>
                    </div>
                </div>
                ${isMember 
                    ? `<button class="btn-secondary" onclick="window.App.leaveCommunity('${community.id}')">Leave</button>`
                    : `<button class="btn-primary" onclick="window.App.joinCommunity('${community.id}')">Join Community</button>`
                }
            </div>
            ${isMember ? `
                <div class="post-composer glass-panel" style="margin-bottom:20px;padding:15px">
                    <textarea id="community-post-input" placeholder="Post to ${community.name}..." rows="3" style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:12px;color:var(--text-primary);resize:none"></textarea>
                    <button class="btn-primary" onclick="window.App.postToCommunity('${community.id}')" style="margin-top:10px">Post</button>
                </div>
            ` : '<div class="glass-panel" style="padding:20px;text-align:center;margin-bottom:20px"><p>Join this community to post and interact!</p></div>'}
            <div class="community-posts">
                ${postsHTML}
            </div>`;
    }

    attachCommunityEvents(communityId) {
        // Events handled via onclick
    }

    async joinCommunity(communityId) {
        try {
            await this.services.data.joinCommunity(communityId, State.user.id);
            this.showToast('Welcome to the community! 🎉');
            await this.openCommunity(communityId);
        } catch (err) {
            this.showToast('Could not join: ' + err.message);
        }
    }

    async leaveCommunity(communityId) {
        if (!confirm('Leave this community?')) return;
        try {
            await this.services.data.leaveCommunity(communityId, State.user.id);
            this.showToast('You left the community.');
            this.navigate('communities');
        } catch (err) {
            this.showToast('Could not leave: ' + err.message);
        }
    }

    async postToCommunity(communityId) {
        const input = document.getElementById('community-post-input');
        const content = input?.value?.trim();
        
        if (!content) {
            this.showToast('Write something first!');
            return;
        }

        try {
            await this.services.data.postToCommunity(communityId, State.user.id, content);
            input.value = '';
            this.showToast('Posted to community! ✨');
            await this.openCommunity(communityId);
        } catch (err) {
            this.showToast('Could not post: ' + err.message);
        }
    }

    // ============================================
    // VIBE ROOMS - ENHANCED COMMUNITIES
    // ============================================

    showCreateRoomModal() {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        
        content.innerHTML = `
            <div class="create-room-modal">
                <div class="modal-header">
                    <h2>Create Vibe Room</h2>
                    <button class="modal-close" onclick="window.App.closeModal()">×</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Room Name</label>
                        <input type="text" id="room-name" class="login-input" placeholder="Give your room a name..." maxlength="50">
                    </div>
                    
                    <div class="form-group">
                        <label>Description</label>
                        <textarea id="room-description" class="login-input" placeholder="What's the vibe?" rows="3" maxlength="200"></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label>Emoji</label>
                        <input type="text" id="room-emoji" class="login-input" placeholder="🌊" maxlength="2" value="🌊">
                    </div>
                    
                    <div class="form-group">
                        <label>Vibe Tags (comma separated)</label>
                        <input type="text" id="room-tags" class="login-input" placeholder="chill, music, art...">
                    </div>
                    
                    <div class="form-group">
                        <label>Cover Image URL (optional)</label>
                        <input type="text" id="room-cover" class="login-input" placeholder="https://...">
                    </div>
                    
                    <div class="form-group">
                        <label>Privacy</label>
                        <select id="room-privacy" class="login-input">
                            <option value="false">Public - Anyone can join</option>
                            <option value="true">Private - Request to join</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Rules (optional)</label>
                        <textarea id="room-rules" class="login-input" placeholder="Set the tone for your room..." rows="3"></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="window.App.closeModal()">Cancel</button>
                    <button class="btn-primary" onclick="window.App.createVibeRoom()">Create Room</button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    async createVibeRoom() {
        const name = document.getElementById('room-name')?.value?.trim();
        const description = document.getElementById('room-description')?.value?.trim();
        const emoji = document.getElementById('room-emoji')?.value?.trim() || '🌊';
        const tagsInput = document.getElementById('room-tags')?.value?.trim();
        const coverImage = document.getElementById('room-cover')?.value?.trim();
        const isPrivate = document.getElementById('room-privacy')?.value === 'true';
        const rules = document.getElementById('room-rules')?.value?.trim();
        
        if (!name) {
            this.showToast('Please enter a room name');
            return;
        }
        
        const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(t => t) : [];
        
        try {
            const room = await this.services.vibeRooms.createVibeRoom(State.user.id, {
                name,
                description,
                emoji,
                tags,
                coverImage,
                isPrivate,
                rules
            });
            
            this.closeModal();
            this.showToast('Vibe Room created! 🎉');
            this.openVibeRoom(room.id);
        } catch (err) {
            console.error('Error creating room:', err);
            this.showToast('Could not create room: ' + err.message);
        }
    }

    async openVibeRoom(roomId) {
        const container = document.getElementById('view-container');
        if (!container) return;

        container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';

        try {
            const room = await this.services.vibeRooms.getRoomDetails(roomId);
            if (!room) {
                container.innerHTML = '<div class="empty-state"><p>Vibe Room not found.</p></div>';
                return;
            }

            const userRole = await this.services.vibeRooms.isRoomMember(roomId, State.user?.id);
            const isMember = !!userRole;
            const isOwner = userRole === 'owner';
            
            // Track activity
            if (isMember) {
                this.services.vibeRooms.trackActivity(roomId, State.user.id);
            }
            
            container.innerHTML = this.getVibeRoomDetailHTML(room, isMember, isOwner, userRole);
            this.attachVibeRoomEvents(roomId, isMember);
            
            // Load initial tab content
            if (isMember) {
                this.loadVibeRoomTab(roomId, 'feed');
            }
        } catch (err) {
            console.error('Error opening vibe room:', err);
            container.innerHTML = '<div class="empty-state"><p>Could not load Vibe Room.</p></div>';
        }
    }

    getVibeRoomDetailHTML(room, isMember, isOwner, userRole) {
        const coverStyle = room.cover_image_url ? 
            `background-image: linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.8)), url(${room.cover_image_url})` :
            'background: linear-gradient(135deg, var(--primary-purple), var(--primary-orange))';
        
        return `
            <div class="vibe-room-container" data-room-id="${room.id}">
                <!-- Room Header -->
                <div class="vibe-room-header" style="${coverStyle}">
                    <button class="btn-back" onclick="window.App.navigate('communities')">← Back</button>
                    
                    <div class="vibe-room-identity">
                        <span class="room-emoji">${room.emoji_banner || '🌊'}</span>
                        <h1 class="room-name">${room.name}</h1>
                        <p class="room-description">${room.description || ''}</p>
                        
                        <div class="room-tags">
                            ${(room.vibe_tags || []).map(tag => `<span class="vibe-tag-large">${tag}</span>`).join('')}
                        </div>
                        
                        <div class="room-stats-bar">
                            <span class="stat"><span class="stat-icon">👥</span> ${room.member_count || 0} members</span>
                            <span class="stat"><span class="stat-icon">⚡</span> ${room.energy_score || 0} energy</span>
                            ${room.is_private ? '<span class="stat private">🔒 Private</span>' : '<span class="stat public">🌐 Public</span>'}
                        </div>
                    </div>
                    
                    <div class="room-actions">
                        ${isMember 
                            ? `
                                <button class="btn-secondary" onclick="window.App.leaveVibeRoom('${room.id}')">Leave</button>
                                ${isOwner ? `<button class="btn-secondary" onclick="window.App.showRoomSettings('${room.id}')">Settings</button>` : ''}
                            `
                            : `<button class="btn-primary join-room-btn" onclick="window.App.joinVibeRoom('${room.id}')">Join Room</button>`
                        }
                    </div>
                </div>
                
                ${isMember ? `
                    <!-- Room Tabs -->
                    <div class="vibe-room-tabs">
                        <button class="room-tab active" data-tab="feed" onclick="window.App.switchVibeRoomTab('${room.id}', 'feed')">
                            <span class="tab-icon">📝</span> Feed
                        </button>
                        <button class="room-tab" data-tab="chat" onclick="window.App.switchVibeRoomTab('${room.id}', 'chat')">
                            <span class="tab-icon">💬</span> Chat
                        </button>
                        <button class="room-tab" data-tab="media" onclick="window.App.switchVibeRoomTab('${room.id}', 'media')">
                            <span class="tab-icon">🎵</span> Media
                        </button>
                        <button class="room-tab" data-tab="members" onclick="window.App.switchVibeRoomTab('${room.id}', 'members')">
                            <span class="tab-icon">👥</span> Members
                        </button>
                    </div>
                    
                    <!-- Tab Content -->
                    <div class="vibe-room-content" id="vibe-room-content">
                        <div class="loader-view"><div class="spinner"></div></div>
                    </div>
                ` : `
                    <div class="join-prompt glass-panel">
                        <p>Join this Vibe Room to see the feed, chat, and connect with members.</p>
                        <button class="btn-primary" onclick="window.App.joinVibeRoom('${room.id}')">Join Now</button>
                    </div>
                `}
            </div>
        `;
    }

    async loadVibeRoomTab(roomId, tab) {
        const contentContainer = document.getElementById('vibe-room-content');
        if (!contentContainer) return;
        
        contentContainer.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
        
        try {
            let content = '';
            
            switch(tab) {
                case 'feed':
                    content = await this.getVibeRoomFeed(roomId);
                    break;
                case 'chat':
                    content = await this.getVibeRoomChat(roomId);
                    break;
                case 'media':
                    content = await this.getVibeRoomMedia(roomId);
                    break;
                case 'members':
                    content = await this.getVibeRoomMembers(roomId);
                    break;
                default:
                    content = await this.getVibeRoomFeed(roomId);
            }
            
            contentContainer.innerHTML = content;
            
            // Start chat polling if on chat tab
            if (tab === 'chat') {
                this.startChatPolling(roomId);
            } else {
                this.stopChatPolling();
            }
        } catch (err) {
            console.error('Error loading tab:', err);
            contentContainer.innerHTML = '<div class="empty-state"><p>Could not load content.</p></div>';
        }
    }

    async switchVibeRoomTab(roomId, tab) {
        // Update tab UI
        document.querySelectorAll('.room-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tab);
        });
        
        await this.loadVibeRoomTab(roomId, tab);
    }

    async getVibeRoomFeed(roomId) {
        const posts = await this.services.vibeRooms.getRoomPosts(roomId, 50);
        
        if (posts.length === 0) {
            return `
                <div class="empty-state">
                    <span style="font-size:3rem">📝</span>
                    <p>No posts yet. Start the conversation!</p>
                </div>
                <div class="post-composer glass-panel">
                    <textarea id="room-post-input" class="login-input" placeholder="Share your vibe..." rows="3"></textarea>
                    <button class="btn-primary" onclick="window.App.postToVibeRoom('${roomId}')">Post</button>
                </div>
            `;
        }
        
        return `
            <div class="vibe-room-feed">
                <div class="post-composer glass-panel">
                    <textarea id="room-post-input" class="login-input" placeholder="Share your vibe..." rows="3"></textarea>
                    <button class="btn-primary" onclick="window.App.postToVibeRoom('${roomId}')">Post</button>
                </div>
                
                ${posts.map((post, index) => `
                    <div class="room-post-card glass-panel energy-${post.energy > 100 ? 'high' : post.energy > 50 ? 'medium' : 'low'}" style="--post-rank: ${index}">
                        ${index < 3 ? `<div class="trending-badge">🔥 Trending #${index + 1}</div>` : ''}
                        <div class="post-header">
                            <img src="${post.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + post.userId}" class="post-avatar" onclick="window.App.navigate('profile', '${post.userId}')" style="cursor: pointer;">
                            <div class="post-meta">
                                <strong onclick="window.App.navigate('profile', '${post.userId}')" style="cursor: pointer;">${post.displayName || post.handle}</strong>
                                <span class="text-dim">@${post.user?.username}</span>
                            </div>
                            <span class="post-energy">⚡ ${post.energy}</span>
                        </div>
                        <p class="post-content">${post.content}</p>
                        ${post.media_url ? `<img src="${post.media_url}" class="post-media">` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }

    async getVibeRoomChat(roomId) {
        const messages = await this.services.vibeRooms.getChatMessages(roomId, 50);
        
        return `
            <div class="vibe-room-chat">
                <div class="chat-messages" id="chat-messages">
                    ${messages.length === 0 
                        ? '<div class="chat-empty">No messages yet. Say hi! 👋</div>'
                        : messages.map(msg => `
                            <div class="chat-message">
                                <img src="${msg.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + msg.userId}" class="chat-avatar" onclick="window.App.navigate('profile', '${msg.userId}')" style="cursor: pointer;">
                                <div class="chat-content">
                                    <div class="chat-header">
                                        <strong onclick="window.App.navigate('profile', '${msg.userId}')" style="cursor: pointer;">${msg.displayName || msg.handle}</strong>
                                        <span class="chat-time">${new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p class="chat-text">${msg.content}</p>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
                <div class="chat-input-area glass-panel">
                    <input type="text" id="chat-input" class="login-input" placeholder="Type a message..." onkeypress="if(event.key==='Enter')window.App.sendChatMessage('${roomId}')">
                    <button class="btn-primary" onclick="window.App.sendChatMessage('${roomId}')">Send</button>
                </div>
            </div>
        `;
    }

    async getVibeRoomMedia(roomId) {
        const media = await this.services.vibeRooms.getRoomMedia(roomId, 50);
        
        return `
            <div class="vibe-room-media">
                <div class="media-upload glass-panel">
                    <button class="btn-secondary" onclick="window.App.showAddMediaModal('${roomId}')">+ Add Media</button>
                </div>
                
                ${media.length === 0
                    ? '<div class="empty-state"><span style="font-size:3rem">🎵</span><p>No media yet. Add some vibes!</p></div>'
                    : `<div class="media-grid">
                        ${media.map(m => `
                            <div class="media-card glass-panel">
                                ${m.embed_url 
                                    ? `<div class="media-embed">${m.embed_url}</div>`
                                    : `<div class="media-preview ${m.media_type}">${m.media_type === 'video' ? '▶️' : m.media_type === 'audio' ? '🎵' : '🖼️'}</div>`
                                }
                                <div class="media-info">
                                    <h4>${m.title || 'Untitled'}</h4>
                                    <p>by ${m.user?.name || m.user?.username}</p>
                                    <span class="media-votes">▲ ${m.vote_count}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>`
                }
            </div>
        `;
    }

    async getVibeRoomMembers(roomId) {
        const members = await this.services.vibeRooms.getRoomMembers(roomId, 100);
        
        return `
            <div class="vibe-room-members">
                <div class="members-grid">
                    ${members.map(m => {
                        const badge = this.services.vibeRooms.getReputationBadge(m.reputation_score);
                        return `
                            <div class="member-card glass-panel">
                                <img src="${m.user?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + m.user.id}" class="member-avatar" onclick="window.App.navigate('profile', '${m.user.id}')" style="cursor: pointer;">
                                <div class="member-info">
                                    <strong onclick="window.App.navigate('profile', '${m.user.id}')" style="cursor: pointer;">${m.user?.name || m.user?.username}</strong>
                                    <span class="member-role ${m.role}">${m.role}</span>
                                    <span class="reputation-badge ${badge.class}">${badge.icon} ${badge.label} (${m.reputation_score})</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    startChatPolling(roomId) {
        // Poll every 5 seconds
        this.chatPollInterval = setInterval(async () => {
            const messages = await this.services.vibeRooms.getChatMessages(roomId, 50);
            this.updateChatDisplay(messages);
        }, 5000);
    }

    stopChatPolling() {
        if (this.chatPollInterval) {
            clearInterval(this.chatPollInterval);
            this.chatPollInterval = null;
        }
    }

    updateChatDisplay(messages) {
        const container = document.getElementById('chat-messages');
        if (!container) return;
        
        // Only update if new messages
        const currentCount = container.querySelectorAll('.chat-message').length;
        if (messages.length !== currentCount) {
            container.innerHTML = messages.map(msg => `
                <div class="chat-message">
                    <img src="${msg.user?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + msg.user.id}" class="chat-avatar" onclick="window.App.navigate('profile', '${msg.user.id}')" style="cursor: pointer;">
                    <div class="chat-content">
                        <div class="chat-header">
                            <strong onclick="window.App.navigate('profile', '${msg.user.id}')" style="cursor: pointer;">${msg.user?.name || msg.user?.username}</strong>
                            <span class="chat-time">${new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p class="chat-text">${msg.content}</p>
                    </div>
                </div>
            `).join('');
            
            // Scroll to bottom
            container.scrollTop = container.scrollHeight;
        }
    }

    async sendChatMessage(roomId) {
        const input = document.getElementById('chat-input');
        const content = input?.value?.trim();
        
        if (!content) return;
        
        try {
            await this.services.vibeRooms.sendChatMessage(roomId, State.user.id, content);
            input.value = '';
            
            // Refresh chat immediately
            const messages = await this.services.vibeRooms.getChatMessages(roomId, 50);
            this.updateChatDisplay(messages);
        } catch (err) {
            this.showToast('Could not send message');
        }
    }

    async postToVibeRoom(roomId) {
        const input = document.getElementById('room-post-input');
        const content = input?.value?.trim();
        
        if (!content) {
            this.showToast('Write something first!');
            return;
        }
        
        try {
            await this.services.data.postToCommunity(roomId, State.user.id, content);
            input.value = '';
            this.showToast('Posted! ✨');
            
            // Refresh feed
            this.loadVibeRoomTab(roomId, 'feed');
            
            // Update reputation
            await this.services.vibeRooms.updateReputation(State.user.id, roomId);
        } catch (err) {
            this.showToast('Could not post: ' + err.message);
        }
    }

    async joinVibeRoom(roomId) {
        try {
            await this.services.vibeRooms.joinRoom(roomId, State.user.id);
            this.showToast('Welcome to the Vibe Room! 🎉');
            this.openVibeRoom(roomId);
        } catch (err) {
            this.showToast('Could not join: ' + err.message);
        }
    }

    async leaveVibeRoom(roomId) {
        if (!confirm('Leave this Vibe Room?')) return;
        
        try {
            await this.services.vibeRooms.leaveRoom(roomId, State.user.id);
            this.showToast('You left the room.');
            this.navigate('communities');
        } catch (err) {
            this.showToast('Could not leave: ' + err.message);
        }
    }

    showRoomSettings(roomId) {
        this.showToast('Room settings coming soon!');
    }

    showAddMediaModal(roomId) {
        this.showToast('Add media feature coming soon!');
    }

    attachVibeRoomEvents(roomId, isMember) {
        // Clean up polling when leaving
        window.addEventListener('beforeunload', () => {
            this.stopChatPolling();
        });
    }

    getSearchHTML() {
        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">Search</h1>
                <p class="text-dim">Find minds, vibes, and frequencies.</p>
            </div>
            <div class="search-view">
                <div class="search-bar-large glass-panel">
                    <input type="text" id="search-input-main" class="login-input" placeholder="Search users, posts, hashtags..." style="margin:0;width:100%">
                    <button class="btn-primary" id="search-execute-btn" style="margin-top:10px;width:100%">🔍 Search</button>
                </div>
                <div id="search-results" class="search-results" style="margin-top:20px"></div>
            </div>`;
    }

    /**
     * Applications directory.
     *
     * The Yamassee ecosystem apps below are separate, independently hosted web
     * applications (each with its own optional WebView wrapper). VibeHub links
     * to them with plain HTTPS navigation and never touches their routing,
     * sessions, auth, PWA behaviour or headers.
     *
     * Links deliberately avoid `target="_blank"` inside embedded WebViews,
     * because many Android WebView hosts silently drop new-window requests —
     * which would make the app button look broken.
     */
    getApplicationsHTML() {
        const embedded = isEmbeddedOrStandalone();
        const externalTarget = embedded ? '_self' : '_blank';

        const ecosystem = [
            {
                name: 'SalonGo',
                url: 'https://salongo.org',
                tag: '💈 BOOKING',
                accent: 'rgba(255, 120, 180, 0.45)',
                gradient: 'linear-gradient(135deg, #7b1e4b, #ff9ec7)',
                emoji: '💈',
                description: 'Book and manage salon appointments, services and client schedules on the go.'
            },
            {
                name: 'ServicesGuru',
                url: 'https://servicesguru.org',
                tag: '🛠️ SERVICES',
                accent: 'rgba(90, 200, 250, 0.45)',
                gradient: 'linear-gradient(135deg, #0f3d5c, #6fd6ff)',
                emoji: '🛠️',
                description: 'Discover, offer and manage professional services with providers and clients in one place.'
            },
            {
                name: 'One Dollar Dynasty',
                url: 'https://onedollardynasty.win',
                tag: '💵 COMMERCE',
                accent: 'rgba(120, 230, 150, 0.45)',
                gradient: 'linear-gradient(135deg, #10421f, #7bea9b)',
                emoji: '💵',
                description: 'Access affordable everyday deals and micro-commerce experiences from the Dynasty network.'
            },
            {
                name: 'Yamassee',
                url: 'https://yamassee.cc',
                tag: '🌐 ECOSYSTEM',
                accent: 'rgba(200, 150, 255, 0.45)',
                gradient: 'linear-gradient(135deg, #2b1055, #b07bff)',
                emoji: '🌐',
                description: 'The Yamassee ecosystem home — explore the full network of community sites and services.'
            }
        ];

        const externalCards = ecosystem.map(app => `
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative; background: #110e1a;">
                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; background: ${app.gradient};">
                            ${app.emoji}
                        </div>
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid ${app.accent};">
                            ${app.tag}
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">${app.name}</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            ${app.description}
                        </p>
                        <a href="${app.url}"
                           class="btn-primary app-launch-link"
                           target="${externalTarget}"
                           rel="noopener noreferrer"
                           style="text-align: center; text-decoration: none; padding: 10px; margin-top: 10px; display: block; border-radius: 8px;">
                            Open ${app.name} ↗
                        </a>
                    </div>
                </div>`).join('');

        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">Apps</h1>
                <p class="text-dim">Launch ecosystem applications, premium extensions and interactive experiences built around VibeHub.</p>
            </div>
            <h2 class="section-title" style="margin-top:6px">Yamassee Ecosystem</h2>
            <div class="apps-grid animate-fade" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; padding: 10px 0;">
                ${externalCards}
            </div>

            <h2 class="section-title" style="margin-top:20px">VibeHub Originals</h2>
            <div class="apps-grid animate-fade" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; padding: 10px 0;">

                <!-- Grimoire App -->
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative;">
                        <img src="Applications/Grimoire%20App%201/cover.png" alt="Grimoire Cover" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='vibehub-os-wallpaper.png'">
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid rgba(157, 80, 187, 0.4);">
                            📖 HERBAL SCIENCE
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">The Grimoire of Herbal Science</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            Explore a premium herbal grimoire application featuring deep scientific knowledge, tarot card draws, astrological connections, and interactive herb mixing calculations.
                        </p>
                        <a href="Applications/Grimoire%20App%201/index.html" target="${externalTarget}" rel="noopener noreferrer" class="btn-primary app-launch-link" style="text-align: center; text-decoration: none; padding: 10px; margin-top: 10px; display: block; border-radius: 8px;">
                            Launch Application ✦
                        </a>
                    </div>
                </div>

                <!-- Shatterbound -->
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative; background: #110e1a;">
                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; background: linear-gradient(135deg, #4b1248, #f0c27b);">
                            ⚔️
                        </div>
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid rgba(255, 100, 50, 0.4);">
                            🎮 VIBEHUB ORIGINAL
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">SHATTERBOUND — Nexus Crawler</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            Dive into Shatterbound, an original VibeHub side-project game. Build your character, traverse the mysterious Nexus grid, unlock upgrades, and defeat digital threats.
                        </p>
                        <a href="vibehub-shatterbound-v1.html" target="${externalTarget}" rel="noopener noreferrer" class="btn-primary app-launch-link" style="text-align: center; text-decoration: none; padding: 10px; margin-top: 10px; display: block; border-radius: 8px;">
                            Play Standalone ✦
                        </a>
                    </div>
                </div>

                <!-- GameHub -->
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative; background: #0c1a1e;">
                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);">
                            🎮
                        </div>
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid rgba(0, 180, 216, 0.4);">
                            👥 MULTIPLAYER
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">GameHub Lobby</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            Connect with other users in the multiplayer game lobby. Enjoy in-app voice, real-time chat, and start multiplayer lobby sessions.
                        </p>
                        <button onclick="window.App.navigate('gameroom')" class="btn-primary" style="padding: 10px; margin-top: 10px; border: none; border-radius: 8px; cursor: pointer; width: 100%;">
                            Enter Lobby ✦
                        </button>
                    </div>
                </div>

            </div>`;
    }

    getNotificationsHTML(notifications = []) {
        const notificationsList = notifications.length > 0
            ? notifications.map(n => `
                <div class="notification-item ${n.is_read ? '' : 'unread'}" data-id="${n.id}">
                    <div class="notification-icon">${this.getNotificationIcon(n.type)}</div>
                    <div class="notification-content">
                        <strong>${n.title}</strong>
                        <p>${n.message || ''}</p>
                        <span class="notification-time">${this.formatTimeAgo(n.created_at)}</span>
                    </div>
                    <button class="notification-dismiss" onclick="window.App.dismissNotification('${n.id}')">✕</button>
                </div>
            `).join('')
            : `<div class="empty-state">
                <span style="font-size:3rem">🔔</span>
                <p>No new signals detected.</p>
               </div>`;

        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">Alerts</h1>
                <p class="text-dim">Signals from the neural network.</p>
                ${notifications.some(n => !n.is_read) ? '<button class="btn-secondary" onclick="window.App.markAllNotificationsRead()">Mark All Read</button>' : ''}
            </div>
            <div class="notifications-list">
                ${notificationsList}
            </div>`;
    }

    getNotificationIcon(type) {
        const icons = {
            friend_request: '🤝',
            friend_accepted: '✨',
            comment: '💬',
            message: '✉️',
            like: '❤️',
            mention: '@'
        };
        return icons[type] || '🔔';
    }

    async dismissNotification(notificationId) {
        try {
            await this.services.notifications.markAsRead(notificationId, State.user.id);
            this.navigate('notifications');
        } catch (err) {
            console.error('Error dismissing notification:', err);
        }
    }

    async markAllNotificationsRead() {
        try {
            await this.services.notifications.markAllAsRead(State.user.id);
            this.showToast('All notifications marked as read');
            this.navigate('notifications');
        } catch (err) {
            console.error('Error marking all as read:', err);
        }
    }

    formatTimeAgo(dateStr) {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
        if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
        if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
        return date.toLocaleDateString();
    }

    getMessagesHTML(conversations = []) {
        const hasConversations = conversations.length > 0;
        
        return `
            <div class="view-header animate-fade" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:15px">
                <div>
                    <h1 class="view-title">Messages</h1>
                    <p class="text-dim">Direct neural transmissions.</p>
                </div>
                <button class="btn-primary new-message-btn" onclick="window.App.showNewMessageDialog()">
                    <span>+</span> New Message
                </button>
            </div>
            <div class="messages-layout">
                <div class="conversations-list glass-panel">
                    <div class="conversations-header">
                        <h3>Chats</h3>
                        <span class="conversation-count">${conversations.length}</span>
                    </div>
                    <div class="conversations-scroll">
                        ${hasConversations 
                            ? conversations.map(c => {
                                const other = c.participants[0] || {};
                                const isOnline = this.onlineUsers?.has(other.id);
                                const isGroup = c.participants.length > 1;
                                const displayName = isGroup ? (c.title || 'Group Chat') : (other.name || other.username || 'User');
                                const avatarUrl = isGroup 
                                    ? 'https://api.dicebear.com/7.x/identicon/svg?seed=' + c.id
                                    : (other.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + other.id);
                                
                                return `
                                    <div class="conversation-item ${c.unreadCount > 0 ? 'unread' : ''}" 
                                         data-id="${c.id}" 
                                         onclick="window.App.openConversation('${c.id}')">
                                        <div class="conversation-avatar-container">
                                            <img src="${avatarUrl}" class="conversation-avatar">
                                            ${!isGroup && isOnline ? '<span class="online-indicator"></span>' : ''}
                                        </div>
                                        <div class="conversation-info">
                                            <div class="conversation-name-row">
                                                <strong>${displayName}</strong>
                                                ${c.unreadCount > 0 ? `<span class="unread-badge">${c.unreadCount}</span>` : ''}
                                            </div>
                                            <p class="conversation-preview ${!c.lastMessage?.isRead && !c.lastMessage?.isMine ? 'unread-text' : ''}">
                                                ${c.lastMessage?.isMine ? 'You: ' : ''}
                                                ${c.lastMessage?.mediaType === 'voice' ? '🎙️ Voice message' : (c.lastMessage?.content || 'No messages yet')}
                                            </p>
                                            <span class="conversation-time">${c.lastMessage ? this.formatMessageTime(c.lastMessage.createdAt) : ''}</span>
                                        </div>
                                    </div>
                                `;
                            }).join('')
                            : `
                                <div class="empty-conversations">
                                    <span style="font-size:3rem">💬</span>
                                    <p class="text-dim">No conversations yet.</p>
                                    <button class="btn-secondary" onclick="window.App.showNewMessageDialog()" style="margin-top:15px">
                                        Start a conversation
                                    </button>
                                </div>
                            `
                        }
                    </div>
                </div>
                <div class="conversation-view glass-panel" id="conversation-view">
                    <div class="empty-state">
                        <div class="empty-state-icon">💬</div>
                        <h3>Your Messages</h3>
                        <p>Select a conversation to start messaging,<br>or start a new one.</p>
                        <button class="btn-primary" onclick="window.App.showNewMessageDialog()" style="margin-top:20px">
                            New Message
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="new-message-modal" class="modal-overlay" style="display:none">
                <div class="modal-content glass-panel" style="max-width:500px">
                    <div class="modal-header">
                        <h3>New Message</h3>
                        <button class="modal-close" onclick="window.App.closeNewMessageDialog()">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="new-message-search">
                            <input type="text" 
                                   id="new-message-search" 
                                   class="login-input" 
                                   placeholder="Search for friends..."
                                   oninput="window.App.searchMessageRecipients(this.value)">
                        </div>
                        <div id="new-message-results" class="new-message-results">
                            <p class="text-dim" style="padding:20px;text-align:center">Type to search for friends</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="voice-record-modal" class="modal-overlay" style="display:none">
                <div class="modal-content glass-panel voice-modal">
                    <div class="voice-recording-container">
                        <div class="voice-waveform" id="voice-waveform">
                            ${Array(20).fill(0).map(() => '<div class="waveform-bar" style="height:' + (Math.random() * 40 + 10) + 'px"></div>').join('')}
                        </div>
                        <div class="voice-timer" id="voice-timer">00:00</div>
                        <p class="voice-status">Recording...</p>
                        <div class="voice-actions">
                            <button class="voice-btn cancel" onclick="window.App.cancelVoiceRecording()">
                                <span>✕</span>
                            </button>
                            <button class="voice-btn record" id="voice-record-btn" onclick="window.App.stopVoiceRecording()">
                                <span>⏹</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
    }

    attachMessagesEvents() {
        this.subscribeToPresence();
    }

    subscribeToPresence() {
        if (this.presenceUnsubscribe) {
            this.presenceUnsubscribe();
        }
        
        this.presenceUnsubscribe = this.services.messaging.subscribeToPresence((onlineUsers) => {
            this.onlineUsers = onlineUsers;
            this.updateOnlineIndicators();
        });
    }

    updateOnlineIndicators() {
        document.querySelectorAll('.conversation-item').forEach(item => {
            const indicator = item.querySelector('.online-indicator');
            if (indicator) {
                const conversationId = item.dataset.id;
            }
        });
    }

    showNewMessageDialog() {
        const modal = document.getElementById('new-message-modal');
        if (modal) {
            modal.style.display = 'flex';
            document.getElementById('new-message-search')?.focus();
        }
    }

    closeNewMessageDialog() {
        const modal = document.getElementById('new-message-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    async searchMessageRecipients(query) {
        const resultsContainer = document.getElementById('new-message-results');
        
        if (!query || query.length < 2) {
            resultsContainer.innerHTML = '<p class="text-dim" style="padding:20px;text-align:center">Type at least 2 characters to search</p>';
            return;
        }
        
        resultsContainer.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
        
        try {
            const friends = await this.services.friends.getFriends(State.user.id);
            const matches = friends.filter(f => 
                f.name?.toLowerCase().includes(query.toLowerCase()) || 
                f.username?.toLowerCase().includes(query.toLowerCase())
            );
            
            if (matches.length === 0) {
                resultsContainer.innerHTML = '<p class="text-dim" style="padding:20px;text-align:center">No friends found</p>';
                return;
            }
            
            resultsContainer.innerHTML = matches.map(friend => `
                <div class="recipient-item" onclick="window.App.startConversationWith('${friend.friendId}')">
                    <img src="${friend.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + friend.friendId}" 
                         class="recipient-avatar">
                    <div class="recipient-info">
                        <strong>${friend.name || friend.username}</strong>
                        <span class="text-dim">@${friend.username}</span>
                    </div>
                </div>
            `).join('');
        } catch (err) {
            resultsContainer.innerHTML = '<p class="text-dim" style="padding:20px;text-align:center">Error searching</p>';
        }
    }

    async startConversationWith(userId) {
        this.closeNewMessageDialog();
        
        try {
            const conversationId = await this.services.messaging.startConversation(State.user.id, userId);
            this.renderView('messages');
            setTimeout(() => this.openConversation(conversationId), 100);
        } catch (err) {
            this.showToast('Could not start conversation: ' + err.message);
        }
    }

    selectConversation(conversationId) {
        this.openConversation(conversationId);
    }

    async openConversation(conversationId) {
        const view = document.getElementById('conversation-view');
        if (!view) return;

        view.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
        this.currentConversationId = conversationId;

        try {
            const conversation = await this.services.messaging.getConversation(conversationId, State.user.id);
            if (!conversation) {
                view.innerHTML = '<div class="empty-state"><p>Conversation not found.</p></div>';
                return;
            }

            await this.services.messaging.markAsRead(conversationId, State.user.id);
            
            const otherParticipants = conversation.participants.filter(p => p.id !== State.user.id);
            const isGroup = otherParticipants.length > 1 || conversation.participants.length > 2;
            const displayName = isGroup 
                ? (conversation.title || 'Group (' + conversation.participants.length + ')')
                : (otherParticipants[0]?.name || otherParticipants[0]?.username || 'User');
            
            const isOnline = !isGroup && this.onlineUsers?.has(otherParticipants[0]?.id);
            
            view.innerHTML = `
                <div class="conversation-header">
                    <div class="conversation-header-info">
                        <img src="${isGroup 
                            ? 'https://api.dicebear.com/7.x/identicon/svg?seed=' + conversationId
                            : (otherParticipants[0]?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + otherParticipants[0]?.id)}" 
                             class="conversation-avatar-small">
                        <div class="conversation-header-text">
                            <strong>${displayName}</strong>
                            ${!isGroup ? '<span class="online-status ' + (isOnline ? 'online' : 'offline') + '">' + (isOnline ? '● Online' : 'Offline') + '</span>' : ''}
                        </div>
                    </div>
                    <button class="conversation-menu-btn" onclick="window.App.showConversationMenu('${conversationId}')">
                        ⋮
                    </button>
                </div>
                
                <div class="messages-scroll" id="messages-scroll">
                    ${conversation.messages.length === 0 
                        ? '<div class="messages-empty"><p>No messages yet. Say hello! 👋</p></div>'
                        : conversation.messages.map((m, index) => {
                            const showAvatar = !m.isMine && (index === 0 || conversation.messages[index - 1].senderId !== m.senderId);
                            const reactions = m.reactions || [];
                            
                            return `
                                <div class="message ${m.isMine ? 'message-sent' : 'message-received'}" data-id="${m.id}">
                                    ${!m.isMine && showAvatar 
                                        ? '<img src="' + (m.senderAvatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + m.senderId) + '" class="message-avatar" onclick="window.App.navigate(\'profile\', \'' + m.senderId + '\')" style="cursor: pointer;">' 
                                        : '<div class="message-avatar-placeholder"></div>'
                                    }
                                    <div class="message-content">
                                        ${m.replyTo ? `
                                            <div class="message-reply">
                                                <span class="reply-line"></span>
                                                <span class="reply-text">${m.replyToContent || 'Replying to message'}</span>
                                            </div>
                                        ` : ''}
                                        <div class="message-bubble" onclick="window.App.showMessageActions('${m.id}', '${m.isMine}')">
                                            ${m.mediaType === 'voice' 
                                                ? '<div class="voice-message" onclick="event.stopPropagation();window.App.playVoiceMessage(' + "'" + m.id + "', '" + m.mediaUrl + "')" + '">' +
                                                    '<button class="voice-play-btn" id="play-btn-' + m.id + '">▶</button>' +
                                                    '<div class="voice-waveform-mini">' +
                                                        Array(15).fill(0).map(() => '<div class="waveform-mini-bar" style="height:' + (Math.random() * 20 + 5) + 'px"></div>').join('') +
                                                    '</div>' +
                                                    '<span class="voice-duration">' + (m.duration || '0:00') + '</span>' +
                                                  '</div>'
                                                : '<p>' + this.escapeHtml(m.content) + '</p>'
                                            }
                                            <div class="message-meta">
                                                <span class="message-time">${this.formatMessageTime(m.createdAt)}</span>
                                                ${m.isMine ? `
                                                    <span class="read-status ${m.readBy?.length > 1 ? 'read' : 'sent'}">
                                                        ${m.readBy?.length > 1 ? '✓✓' : '✓'}
                                                    </span>
                                                ` : ''}
                                                ${m.isEdited ? '<span class="edited-tag">edited</span>' : ''}
                                            </div>
                                        </div>
                                        ${reactions.length > 0 ? `
                                            <div class="message-reactions">
                                                ${reactions.map(r => '<span class="reaction-badge" title="' + (r.user?.name || 'Someone') + '">' + r.reaction_type + '</span>').join('')}
                                            </div>
                                        ` : ''}
                                    </div>
                                </div>
                            `;
                        }).join('')
                    }
                    <div id="typing-indicator" class="typing-indicator" style="display:none">
                        <div class="typing-dots">
                            <span></span><span></span><span></span>
                        </div>
                        <span class="typing-text">typing...</span>
                    </div>
                </div>
                
                <div class="message-input-area">
                    <button class="message-attach-btn" onclick="window.App.showAttachMenu()">
                        <span>+</span>
                    </button>
                    <div class="message-input-container">
                        <input type="text" 
                               id="message-input" 
                               placeholder="Type a message..." 
                               onkeydown="window.App.handleMessageKeydown(event, '${conversationId}')"
                               oninput="window.App.handleTyping('${conversationId}')">
                        <button class="voice-record-btn" onclick="window.App.startVoiceRecording('${conversationId}')">
                            🎙️
                        </button>
                    </div>
                    <button class="message-send-btn" onclick="window.App.sendMessage('${conversationId}')">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                        </svg>
                    </button>
                </div>
            `;

            const scrollEl = document.getElementById('messages-scroll');
            if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
            
            this.subscribeToConversation(conversationId);
            
        } catch (err) {
            console.error('Error opening conversation:', err);
            view.innerHTML = '<div class="empty-state"><p>Could not load conversation.</p></div>';
        }
    }

    subscribeToConversation(conversationId) {
        if (this.messageSubscription) {
            this.messageSubscription();
        }
        if (this.typingSubscription) {
            this.typingSubscription();
        }
        
        this.messageSubscription = this.services.messaging.subscribeToMessages(conversationId, (newMessage) => {
            if (newMessage.sender_id !== State.user.id) {
                this.appendMessage(newMessage);
            }
        });
        
        this.typingSubscription = this.services.messaging.subscribeToTyping(conversationId, (typingData) => {
            this.showTypingIndicator(typingData);
        });
    }

    appendMessage(message) {
        const scrollEl = document.getElementById('messages-scroll');
        if (!scrollEl) return;
        
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) typingIndicator.style.display = 'none';
        
        const messageHTML = `
            <div class="message message-received" data-id="${message.id}">
                <img src="${message.sender?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + message.sender_id}" class="message-avatar" onclick="window.App.navigate('profile', '${message.sender_id}')" style="cursor: pointer;">
                <div class="message-content">
                    <div class="message-bubble">
                        <p>${this.escapeHtml(message.content)}</p>
                        <div class="message-meta">
                            <span class="message-time">${this.formatMessageTime(message.created_at)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        scrollEl.insertAdjacentHTML('beforeend', messageHTML);
        scrollEl.scrollTop = scrollEl.scrollHeight;
    }

    showTypingIndicator(typingData) {
        const indicator = document.getElementById('typing-indicator');
        if (!indicator) return;
        
        if (typingData.is_typing && typingData.user_id !== State.user.id) {
            indicator.style.display = 'flex';
            const scrollEl = document.getElementById('messages-scroll');
            if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
        } else {
            indicator.style.display = 'none';
        }
    }

    handleTyping(conversationId) {
        if (this.typingTimeout) clearTimeout(this.typingTimeout);
        
        this.services.messaging.sendTypingStatus(conversationId, true);
        
        this.typingTimeout = setTimeout(() => {
            this.services.messaging.sendTypingStatus(conversationId, false);
        }, 3000);
    }

    handleMessageKeydown(event, conversationId) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.sendMessage(conversationId);
        }
    }

    async sendMessage(conversationId) {
        const input = document.getElementById('message-input');
        const content = input?.value?.trim();
        
        if (!content) return;

        try {
            await this.services.messaging.sendMessage(conversationId, State.user.id, content);
            input.value = '';
            
            const scrollEl = document.getElementById('messages-scroll');
            if (scrollEl) {
                const tempMessage = {
                    id: 'temp-' + Date.now(),
                    content: content,
                    created_at: new Date().toISOString(),
                    isMine: true,
                    sender_id: State.user.id
                };
                
                const messageHTML = `
                    <div class="message message-sent" data-id="${tempMessage.id}">
                        <div class="message-avatar-placeholder"></div>
                        <div class="message-content">
                            <div class="message-bubble">
                                <p>${this.escapeHtml(content)}</p>
                                <div class="message-meta">
                                    <span class="message-time">${this.formatMessageTime(tempMessage.created_at)}</span>
                                    <span class="read-status sent">✓</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                
                scrollEl.insertAdjacentHTML('beforeend', messageHTML);
                scrollEl.scrollTop = scrollEl.scrollHeight;
            }
            
            this.services.messaging.sendTypingStatus(conversationId, false);
            if (this.typingTimeout) clearTimeout(this.typingTimeout);
            
        } catch (err) {
            this.showToast('Could not send message: ' + err.message);
        }
    }

    startVoiceRecording(conversationId) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.showToast('Voice recording not supported in your browser');
            return;
        }
        
        this.voiceConversationId = conversationId;
        this.voiceRecording = true;
        this.voiceStartTime = Date.now();
        
        const modal = document.getElementById('voice-record-modal');
        if (modal) modal.style.display = 'flex';
        
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                this.voiceStream = stream;
                this.voiceRecorder = new MediaRecorder(stream);
                this.voiceChunks = [];
                
                this.voiceRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) this.voiceChunks.push(e.data);
                };
                
                this.voiceRecorder.start();
                this.startVoiceTimer();
                this.animateVoiceWaveform();
            })
            .catch(err => {
                console.error('Error accessing microphone:', err);
                this.showToast('Could not access microphone');
                this.cancelVoiceRecording();
            });
    }

    startVoiceTimer() {
        const timerEl = document.getElementById('voice-timer');
        this.voiceTimerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.voiceStartTime) / 1000);
            const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const secs = (elapsed % 60).toString().padStart(2, '0');
            if (timerEl) timerEl.textContent = mins + ':' + secs;
        }, 1000);
    }

    animateVoiceWaveform() {
        const bars = document.querySelectorAll('#voice-waveform .waveform-bar');
        this.waveformInterval = setInterval(() => {
            bars.forEach(bar => {
                bar.style.height = Math.random() * 50 + 10 + 'px';
            });
        }, 100);
    }

    stopVoiceRecording() {
        if (!this.voiceRecorder || this.voiceRecorder.state === 'inactive') return;
        
        this.voiceRecorder.stop();
        this.voiceStream.getTracks().forEach(track => track.stop());
        
        clearInterval(this.voiceTimerInterval);
        clearInterval(this.waveformInterval);
        
        const duration = Math.floor((Date.now() - this.voiceStartTime) / 1000);
        
        this.voiceRecorder.onstop = async () => {
            const audioBlob = new Blob(this.voiceChunks, { type: 'audio/webm' });
            
            try {
                await this.services.messaging.sendVoiceMessage(this.voiceConversationId, audioBlob, duration);
                this.showToast('Voice message sent');
                this.openConversation(this.voiceConversationId);
            } catch (err) {
                this.showToast('Could not send voice message');
            }
            
            this.closeVoiceModal();
        };
    }

    cancelVoiceRecording() {
        if (this.voiceRecorder && this.voiceRecorder.state !== 'inactive') {
            this.voiceRecorder.stop();
            this.voiceStream.getTracks().forEach(track => track.stop());
        }
        
        clearInterval(this.voiceTimerInterval);
        clearInterval(this.waveformInterval);
        
        this.closeVoiceModal();
    }

    closeVoiceModal() {
        const modal = document.getElementById('voice-record-modal');
        if (modal) modal.style.display = 'none';
        
        this.voiceRecording = false;
        this.voiceChunks = [];
    }

    playVoiceMessage(messageId, audioUrl) {
        const btn = document.getElementById('play-btn-' + messageId);
        if (!btn) return;
        
        if (this.currentAudio && this.currentAudio.src === audioUrl) {
            if (this.currentAudio.paused) {
                this.currentAudio.play();
                btn.textContent = '⏸';
            } else {
                this.currentAudio.pause();
                btn.textContent = '▶';
            }
            return;
        }
        
        if (this.currentAudio) {
            this.currentAudio.pause();
            document.querySelectorAll('.voice-play-btn').forEach(b => b.textContent = '▶');
        }
        
        this.currentAudio = new Audio(audioUrl);
        this.currentAudio.play();
        btn.textContent = '⏸';
        
        this.currentAudio.onended = () => {
            btn.textContent = '▶';
            this.currentAudio = null;
        };
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

showAttachMenu() {
        if (!this.currentConversationId) return;

        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,video/*';
        input.style.display = 'none';
        document.body.appendChild(input);

        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) { input.remove(); return; }

            if (file.size > 10 * 1024 * 1024) {
                this.showToast('File too large (max 10MB)');
                input.remove();
                return;
            }

            this.showToast('Uploading media...');
            try {
                const preview = file.type.startsWith('image/') ? 'Image' : 'Video';
                await this.services.messaging.sendMessage(
                    this.currentConversationId,
                    State.user.id,
                    preview,
                    file
                );
                this.showToast('Media sent');
                this.openConversation(this.currentConversationId);
            } catch (err) {
                console.error('Error sending media:', err);
                this.showToast('Could not send media');
            }
            input.remove();
        };

        input.click();
    }

    showMessageActions(messageId, isMine) {
        console.log('Message actions:', messageId, isMine);
    }

    showConversationMenu(conversationId) {
        console.log('Conversation menu:', conversationId);
    }

    formatMessageTime(dateStr) {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
        if (diff < 86400000) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }

    getSettingsHTML() {
        const user = State.user;
        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">Settings</h1>
                <p class="text-dim">Tune your neural interface.</p>
            </div>
            <div class="settings-sections">
                <div class="settings-section glass-panel">
                    <h3>Profile</h3>
                    <div class="settings-row">
                        <label>Display Name</label>
                        <input type="text" id="settings-name" class="login-input" value="${user?.name || ''}" style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Username</label>
                        <input type="text" id="settings-username" class="login-input" value="${user?.username || ''}" style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Bio</label>
                        <textarea id="settings-bio" class="login-input" style="margin:5px 0;height:80px;resize:none">${user?.bio || ''}</textarea>
                    </div>
                    <div class="settings-row">
                        <label>Banner Image URL</label>
                        <input type="text" id="settings-banner" class="login-input" value="${user?.banner_url || ''}" placeholder="https://..." style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Background Image URL</label>
                        <input type="text" id="settings-background" class="login-input" value="${user?.background_url || ''}" placeholder="https://..." style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Profile Music URL (MP3)</label>
                        <input type="text" id="settings-music" class="login-input" value="${user?.music_url || ''}" placeholder="https://..." style="margin:5px 0">
                    </div>
                    <button class="btn-primary" id="save-settings-btn">Save Changes</button>
                </div>

                <div class="settings-section glass-panel" style="margin-top:15px">
                    <h3>Privacy & Messaging</h3>
                    <div class="settings-row">
                        <label>Who can message you?</label>
                        <select id="settings-messaging" class="login-input" style="margin:5px 0">
                            <option value="everyone">Everyone</option>
                            <option value="friends_only">Friends Only</option>
                            <option value="nobody">Nobody</option>
                        </select>
                        <p class="settings-hint">Control who can send you direct messages</p>
                    </div>
                    <div class="settings-row">
                        <label>Who can send friend requests?</label>
                        <select id="settings-friend-requests" class="login-input" style="margin:5px 0">
                            <option value="everyone">Everyone</option>
                            <option value="friends_of_friends">Friends of Friends</option>
                            <option value="nobody">Nobody</option>
                        </select>
                        <p class="settings-hint">Control who can add you as a friend</p>
                    </div>
                    <div class="settings-row">
                        <label class="settings-checkbox-label">
                            <input type="checkbox" id="settings-online-status" checked>
                            <span>Show online status</span>
                        </label>
                        <p class="settings-hint">Let others see when you're online</p>
                    </div>
                    <div class="settings-row">
                        <label class="settings-checkbox-label">
                            <input type="checkbox" id="settings-read-receipts" checked>
                            <span>Show read receipts</span>
                        </label>
                        <p class="settings-hint">Let others know when you've read their messages</p>
                    </div>
                    <div class="settings-row">
                        <label class="settings-checkbox-label">
                            <input type="checkbox" id="settings-last-seen" checked>
                            <span>Show last seen</span>
                        </label>
                        <p class="settings-hint">Display when you were last active</p>
                    </div>
                    <button class="btn-primary" id="save-privacy-btn" style="margin-top:10px">Save Privacy Settings</button>
                </div>

                <div class="settings-section glass-panel" style="margin-top:15px">
                    <h3>Account</h3>
                    <p class="text-dim">${user?.email || ''}</p>
                    <button class="btn-secondary" style="margin-top:10px"
                        onclick="window.App.handleLogout()">
                        Logout
                    </button>
                </div>
            </div>`;
    }

    getRulesHTML() {
        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">📜 Community Guidelines</h1>
                <p class="text-dim">Welcome to VibeHub. Let's keep the vibes positive.</p>
            </div>
            <div class="rules-container">
                <div class="rule-section glass-panel">
                    <h2>🎯 Core Values</h2>
                    <ul>
                        <li><strong>Be Authentic</strong> - Be yourself. Fake vibes get exposed.</li>
                        <li><strong>Spread Positive Energy</strong> - Lift others up, don't tear them down.</li>
                        <li><strong>Respect Everyone</strong> - Different vibes welcome here.</li>
                        <li><strong>Engage Genuinely</strong> - Real interactions over empty engagement.</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>🚫 What's Not Allowed</h2>
                    <ul>
                        <li>Hate speech, harassment, or bullying</li>
                        <li>Spam or artificial engagement boosting</li>
                        <li>Impersonating others</li>
                        <li>Sharing harmful or illegal content</li>
                        <li>Threats or violent content</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>⚡ Reaction Guidelines</h2>
                    <ul>
                        <li><strong>👍 Like</strong> - You enjoy or agree with content</li>
                        <li><strong>🔥 Heat</strong> - Content is exciting or trending</li>
                        <li><strong>✨ Admire</strong> - You respect or look up to the creator</li>
                        <li><strong>🦁 Thats Wild</strong> - Something surprising or bold</li>
                        <li><strong>🧢 Cap</strong> - You think it's exaggerated or untrue</li>
                        <li><strong>🥶 Cold</strong> - Lacking energy or unimpressive</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>💬 Communication Norms</h2>
                    <ul>
                        <li>Keep messages and comments respectful</li>
                        <li>Use audio/video responses for quick reactions</li>
                        <li>Sync Rooms are for live conversation - be present</li>
                        <li>Report behavior that violates community standards</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>🔒 Privacy & Safety</h2>
                    <ul>
                        <li>Don't share personal information of others</li>
                        <li>Keep your account secure</li>
                        <li>Report suspicious behavior to moderators</li>
                        <li>Minors: Be careful about what you share online</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel disclaimer">
                    <h2>⚠️ Disclaimer</h2>
                    <p>VibeHub is a platform for social interaction. All content is user-generated. We reserve the right to remove content and suspend accounts that violate these guidelines. By using VibeHub, you agree to these terms.</p>
                    <p style="margin-top:15px"><strong>Questions?</strong> Contact support or use the Report feature.</p>
                </div>
            </div>`;
    }

    async getFriendsData() {
        if (!State.user) return { friends: [], requests: [], sent: [] };
        
        try {
            const [friends, requests, sent] = await Promise.all([
                this.services.friends.getFriends(State.user.id),
                this.services.friends.getPendingRequests(State.user.id),
                this.services.friends.getSentRequests(State.user.id)
            ]);
            return { friends, requests, sent };
        } catch (err) {
            console.error('Error loading friends data:', err);
            return { friends: [], requests: [], sent: [] };
        }
    }

    getFriendsHTML(data) {
        const { friends, requests, sent } = data;
        return `
            <div class="view-header animate-fade" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:15px">
                <div>
                    <h1 class="view-title">Connections</h1>
                    <p class="text-dim">Your neural network.</p>
                </div>
                <div class="friends-stats">
                    <span class="stat-pill">${friends.length} Friends</span>
                    ${requests.length > 0 ? `<span class="stat-pill requests">${requests.length} Pending</span>` : ''}
                </div>
            </div>
            <div class="friends-container">
                <div class="friends-header">
                    <button class="friends-tab active" data-tab="friends">Friends (${friends.length})</button>
                    <button class="friends-tab" data-tab="requests">Requests (${requests.length})</button>
                    <button class="friends-tab" data-tab="suggestions">People You May Know</button>
                    <button class="friends-tab" data-tab="search">Find Friends</button>
                </div>
                
                <div id="friends-content">
                    ${friends.length > 0 
                        ? this.getEnhancedFriendsList(friends)
                        : '<div class="empty-state"><span style="font-size:2rem">🤝</span><p>No connections yet.</p></div>'
                    }
                </div>
            </div>`;
    }

    getEnhancedFriendsList(friends) {
        const onlineFriends = friends.filter(f => this.onlineUsers?.has(f.friendId));
        const offlineFriends = friends.filter(f => !this.onlineUsers?.has(f.friendId));
        
        return `
            ${onlineFriends.length > 0 ? `
                <div class="friends-section">
                    <h4 class="friends-section-title">
                        <span class="online-dot"></span>
                        Online (${onlineFriends.length})
                    </h4>
                    <div class="friends-grid">
                        ${onlineFriends.map(f => this.getEnhancedFriendCard(f, true)).join('')}
                    </div>
                </div>
            ` : ''}
            ${offlineFriends.length > 0 ? `
                <div class="friends-section">
                    <h4 class="friends-section-title">Offline (${offlineFriends.length})</h4>
                    <div class="friends-grid">
                        ${offlineFriends.map(f => this.getEnhancedFriendCard(f, false)).join('')}
                    </div>
                </div>
            ` : ''}
        `;
    }

    getEnhancedFriendCard(friend, isOnline) {
        return `
            <div class="friend-card glass-panel" data-id="${friend.friendId}">
                <div class="friend-avatar-container">
                    <img src="${friend.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + friend.friendId}" 
                         class="friend-avatar" 
                         alt="${friend.name || friend.username}"
                         onclick="window.App.navigate('profile', '${friend.friendId}')">
                    ${isOnline ? '<span class="online-indicator large"></span>' : ''}
                </div>
                <div class="friend-info">
                    <strong class="friend-name" onclick="window.App.navigate('profile', '${friend.friendId}')">
                        ${friend.name || friend.username}
                    </strong>
                    <span class="friend-username">@${friend.username}</span>
                    ${friend.vibeType ? `<span class="friend-vibe vibe-${friend.vibeType}">${friend.vibeType}</span>` : ''}
                </div>
                <div class="friend-actions">
                    <button class="friend-action-btn message" 
                            onclick="window.App.startMessage('${friend.friendId}')"
                            title="Send Message">
                        💬
                    </button>
                    <button class="friend-action-btn more" 
                            onclick="window.App.showFriendMenu('${friend.friendId}')"
                            title="More Options">
                        ⋮
                    </button>
                </div>
            </div>
        `;
    }

    attachFriendsEvents() {
        document.querySelectorAll('.friends-tab').forEach(tab => {
            tab.addEventListener('click', async (e) => {
                document.querySelectorAll('.friends-tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                
                const tab = e.target.dataset.tab;
                await this.loadFriendsTab(tab);
            });
        });
    }

    getVibeMatchHTML(matches = []) {
        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">⚡ Vibe Match</h1>
                <p class="text-dim">People with compatible vibes.</p>
            </div>
            <div class="vibe-matches-grid">
                ${matches.length > 0 
                    ? matches.map(m => `
                        <div class="vibe-match-card glass-panel animate-slide-up">
                            <div class="vibe-match-badge">${m.vibeMatch}% Match</div>
                            <img src="${m.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + m.id}" 
                                 class="vibe-match-avatar" alt="${m.name}"
                                 onclick="window.App.navigate('profile', '${m.id}')"
                                 style="cursor: pointer;">
                            <h3 onclick="window.App.navigate('profile', '${m.id}')" style="cursor: pointer;">${m.name || m.username}</h3>
                            <p class="text-dim">@${m.username}</p>
                            <p class="vibe-match-bio">${m.bio || ''}</p>
                            <div class="vibe-match-actions">
                                <button class="btn-vibe" onclick="window.App.sendVibeSignal('${m.id}')">⚡ Send Vibe</button>
                                <button class="btn-primary" onclick="window.App.startMessage('${m.id}')">Message</button>
                            </div>
                        </div>
                    `).join('')
                    : `<div class="empty-state">
                        <span style="font-size:3rem">⚡</span>
                        <p>No vibe matches found yet.</p>
                       </div>`
                }
            </div>`;
    }

    async loadFriendsTab(tab) {
        const content = document.getElementById('friends-content');
        if (!content) return;

        if (tab === 'friends') {
            const friends = await this.services.friends.getFriends(State.user.id);
            content.innerHTML = friends.length > 0 
                ? this.getEnhancedFriendsList(friends)
                : '<div class="empty-state"><span style="font-size:2rem">🤝</span><p>No connections yet.</p></div>';
        } else if (tab === 'requests') {
            const requests = await this.services.friends.getPendingRequests(State.user.id);
            content.innerHTML = requests.length > 0
                ? `<div class="requests-grid">${requests.map(r => this.getRequestCard(r)).join('')}</div>`
                : '<div class="empty-state"><span style="font-size:2rem">📬</span><p>No pending requests.</p></div>';
        } else if (tab === 'suggestions') {
            content.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
            this.loadPeopleYouMayKnow();
        } else if (tab === 'search') {
            content.innerHTML = `
                <div class="search-bar-large glass-panel" style="margin-bottom:20px">
                    <input type="text" id="friend-search-input" class="login-input" placeholder="Search users by username..." style="margin:0;width:100%">
                    <button class="btn-primary" id="friend-search-btn" style="margin-top:10px;width:100%">🔍 Search</button>
                </div>
                <div id="friend-search-results">
                    <p class="text-dim" style="text-align:center;padding:20px">Search for users by username</p>
                </div>
            `;
            document.getElementById('friend-search-btn')?.addEventListener('click', () => this.searchFriends());
            document.getElementById('friend-search-input')?.addEventListener('keydown', e => {
                if (e.key === 'Enter') this.searchFriends();
            });
        }
    }

    getRequestCard(request) {
        return `
            <div class="request-card glass-panel">
                <div class="request-info">
                    <img src="${request.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + request.requestId}" 
                         class="request-avatar"
                         onclick="window.App.navigate('profile', '${request.requestId}')"
                         style="cursor: pointer;">
                    <div class="request-details">
                        <strong onclick="window.App.navigate('profile', '${request.requestId}')" style="cursor: pointer;">${request.name || request.username}</strong>
                        <span class="text-dim">@${request.username}</span>
                        <span class="request-time">${this.formatMessageTime(request.requestedAt)}</span>
                    </div>
                </div>
                <div class="request-actions">
                    <button class="btn-primary" onclick="window.App.acceptFriendRequest('${request.requestId}')">
                        Accept
                    </button>
                    <button class="btn-secondary" onclick="window.App.rejectFriendRequest('${request.requestId}')">
                        Decline
                    </button>
                </div>
            </div>
        `;
    }

    async loadPeopleYouMayKnow() {
        const content = document.getElementById('friends-content');
        if (!content) return;

        try {
            const suggestions = await this.services.friends.getFriendSuggestions(State.user.id, 10);
            
            if (suggestions.length === 0) {
                content.innerHTML = `
                    <div class="empty-state">
                        <span style="font-size:3rem">🌟</span>
                        <p>No suggestions yet.</p>
                        <span class="text-dim">Connect with more friends to get suggestions!</span>
                    </div>
                `;
                return;
            }

            content.innerHTML = `
                <div class="suggestions-header">
                    <p class="text-dim">Based on mutual connections</p>
                </div>
                <div class="suggestions-grid">
                    ${suggestions.map(s => this.getSuggestionCard(s)).join('')}
                </div>
            `;
        } catch (err) {
            console.error('Error loading suggestions:', err);
            content.innerHTML = '<div class="empty-state"><p>Could not load suggestions.</p></div>';
        }
    }

    getSuggestionCard(suggestion) {
        return `
            <div class="suggestion-card glass-panel">
                <div class="suggestion-mutuals">
                    <span class="mutual-count">${suggestion.mutual_count} mutual friend${suggestion.mutual_count !== 1 ? 's' : ''}</span>
                </div>
                <img src="${suggestion.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + suggestion.id}" 
                     class="suggestion-avatar"
                     onclick="window.App.navigate('profile', '${suggestion.id}')">
                <div class="suggestion-info">
                    <strong onclick="window.App.navigate('profile', '${suggestion.id}')">${suggestion.name || suggestion.username}</strong>
                    <span class="text-dim">@${suggestion.username}</span>
                    ${suggestion.vibe_type ? `<span class="suggestion-vibe vibe-${suggestion.vibe_type}">${suggestion.vibe_type}</span>` : ''}
                </div>
                <button class="btn-primary suggestion-add-btn" onclick="window.App.addFriend('${suggestion.id}')">
                    + Add Friend
                </button>
            </div>
        `;
    }

    async acceptFriendRequest(userId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        try {
            await this.services.friends.acceptFriendRequest(State.user.id, userId);
            this.showToast('Friend request accepted! 🤝');
            this.renderView('friends');
        } catch (err) {
            this.showToast('Could not accept request: ' + err.message);
        }
    }

    async rejectFriendRequest(userId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        try {
            await this.services.friends.rejectFriendRequest(State.user.id, userId);
            this.showToast('Friend request declined');
            this.renderView('friends');
        } catch (err) {
            this.showToast('Could not decline request: ' + err.message);
        }
    }

    async addFriend(userId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        try {
            await this.services.friends.sendFriendRequest(State.user.id, userId);
            this.showToast('Friend request sent! 📤');
        } catch (err) {
            this.showToast(err.message);
        }
    }

    showFriendMenu(friendId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        // Show friend options (remove, block, etc)
        if (confirm('Remove this friend?')) {
            this.services.friends.unfriend(State.user.id, friendId)
                .then(() => {
                    this.showToast('Friend removed');
                    this.renderView('friends');
                })
                .catch(err => this.showToast('Could not remove friend: ' + err.message));
        }
    }

    async loadSuggestedUsers() {
        if (!State.user) return;
        
        const container = document.getElementById('suggested-users-list');
        if (!container) return;

        try {
            const suggested = await this.services.data.getSuggestedUsers(State.user.id, 10);
            container.innerHTML = suggested.length > 0
                ? suggested.map(u => Components.userSearchCard(u)).join('')
                : '<p class="text-dim">No suggestions available.</p>';
        } catch (err) {
            container.innerHTML = '<p class="text-dim">Could not load suggestions.</p>';
        }
    }

    async searchFriends() {
        const input = document.getElementById('friend-search-input');
        const results = document.getElementById('friend-search-results');
        const query = input?.value?.trim();
        
        if (!query || !results) return;
        
        results.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
        
        try {
            const users = await this.services.data.searchUsers(query);
            const friends = await this.services.friends.getFriends(State.user.id);
            const friendIds = friends.map(f => f.friendId);
            
            const filtered = users.filter(u => u.id !== State.user.id && !friendIds.includes(u.id));
            
            results.innerHTML = `
                <div class="section-title" style="margin-bottom:15px">Search Results</div>
                ${filtered.length > 0
                    ? filtered.map(u => Components.userSearchCard(u)).join('')
                    : '<div class="empty-state"><p>No users found.</p></div>'
                }
            `;
        } catch (err) {
            results.innerHTML = '<div class="empty-state"><p>Search failed.</p></div>';
        }
    }

    async sendFriendRequest(friendId) {
        try {
            await this.services.friends.sendFriendRequest(State.user.id, friendId);
            this.showToast('Friend request sent! ✨');
            await this.loadFriendsTab('search');
        } catch (err) {
            this.showToast(err.message);
        }
    }

    async acceptFriend(requestId) {
        try {
            await this.services.friends.acceptFriendRequest(State.user.id, requestId);
            this.showToast('Friend added! 🤝');
            await this.loadFriendsTab('requests');
        } catch (err) {
            this.showToast('Error: ' + err.message);
        }
    }

    async rejectFriend(requestId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        try {
            await this.services.friends.rejectFriendRequest(State.user.id, requestId);
            this.showToast('Request declined.');
            await this.loadFriendsTab('requests');
        } catch (err) {
            this.showToast('Error: ' + err.message);
        }
    }

    async unfriend(friendId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        if (!confirm('Remove this connection?')) return;
        try {
            await this.services.friends.unfriend(State.user.id, friendId);
            this.showToast('Connection removed.');
            await this.loadFriendsTab('friends');
        } catch (err) {
            this.showToast('Error: ' + err.message);
        }
    }

    async startMessage(friendId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        try {
            const conversationId = await this.services.messaging.startConversation(State.user.id, friendId);
            this.navigate('messages');
            setTimeout(() => this.openConversation(conversationId), 100);
        } catch (err) {
            this.showToast('Could not start conversation: ' + err.message);
        }
    }

    async sendVibeSignal(toUserId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        try {
            await this.services.vibeSignals.sendVibeSignal(State.user.id, toUserId);
            this.showToast('⚡ Vibe sent! ✨');
        } catch (err) {
            this.showToast(err.message || 'Could not send vibe');
        }
    }

    navigateToProfile(userId) {
        this.navigate('profile', userId);
    }

    async renderHomeFeed(activeTab = 'vibeline') {
        const container = document.getElementById('view-container');
        if (!container) return;
        
        // Store active tab in state
        State.currentHomeTab = activeTab;
        
        // Show loading
        container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
        
        try {
            // Fetch posts based on active tab
            let posts = [];
            switch(activeTab) {
                case 'vibeline':
                    posts = await this.getVibelineFeed();
                    break;
                case 'trending':
                    posts = await this.getTrendingFeed();
                    break;
                case 'wevibin':
                    posts = await this.getWeVibinFeed();
                    break;
                case 'friends':
                    posts = await this.getFriendsFeed();
                    break;
                default:
                    posts = await this.getVibelineFeed();
            }
            
            // Small delay for smooth transition
            await new Promise(r => setTimeout(r, 100));
            
            // Render home with tabs
            container.innerHTML = this.getHomeHTMLWithTabs(posts, activeTab);
            
            // Attach event listeners
            this.attachPostReactionEvents();
            this.attachMoodGlowEvents();
            this.attachHomeTabSwipe();
            
        } catch (err) {
            console.error('Error rendering home feed:', err);
            container.innerHTML = `
                <div class="view-header animate-fade">
                    <h1 class="view-title">The Pulse</h1>
                    <p class="text-dim">Connect minds. Share vibes. Elevate consciousness.</p>
                </div>
                <div class="empty-state">
                    <span style="font-size:3rem">⚠️</span>
                    <p>Could not load feed. Please try again.</p>
                    <button class="btn-primary" onclick="window.App.renderHomeFeed('${activeTab}')">Retry</button>
                </div>`;
        }
    }
    
    getHomeHTMLWithTabs(posts, activeTab) {
        const postsHTML = posts && posts.length > 0 
            ? posts.map(p => Components.post(p)).join('')
            : '<div class="empty-state"><p>No posts in this feed yet.</p></div>';
        
        return `
            <div class="view-header animate-fade">
                <h1 class="view-title">The Pulse</h1>
                <p class="text-dim">Connect minds. Share vibes. Elevate consciousness.</p>
            </div>
            
            <!-- Timeline Tabs -->
            <div class="timeline-tabs-container">
                <div class="timeline-tabs" id="timeline-tabs">
                    <button class="timeline-tab ${activeTab === 'vibeline' ? 'active' : ''}" 
                            data-tab="vibeline"
                            onclick="window.App.switchHomeTab('vibeline')">
                        <span class="tab-icon">🌊</span>
                        <span class="tab-label">Vibeline</span>
                    </button>
                    <button class="timeline-tab ${activeTab === 'trending' ? 'active' : ''}" 
                            data-tab="trending"
                            onclick="window.App.switchHomeTab('trending')">
                        <span class="tab-icon">🔥</span>
                        <span class="tab-label">Trending</span>
                    </button>
                    <button class="timeline-tab ${activeTab === 'wevibin' ? 'active' : ''}" 
                            data-tab="wevibin"
                            onclick="window.App.switchHomeTab('wevibin')">
                        <span class="tab-icon">💫</span>
                        <span class="tab-label">We Vibin'</span>
                    </button>
                    <button class="timeline-tab ${activeTab === 'friends' ? 'active' : ''}" 
                            data-tab="friends"
                            onclick="window.App.switchHomeTab('friends')">
                        <span class="tab-icon">👥</span>
                        <span class="tab-label">Friends</span>
                    </button>
                </div>
                <div class="tab-indicator" id="tab-indicator"></div>
            </div>
            
            <div class="trending-bar glass-panel">
                <span class="trending-label">🔥 Trending:</span>
                <span class="trending-topic">#Vibes</span>
                <span class="trending-topic">#Live</span>
                <span class="trending-topic">#SyncRooms</span>
            </div>
            
            <div id="post-feed" class="home-feed-${activeTab}">
                ${postsHTML}
            </div>
            
            <div class="swipe-hint ${posts && posts.length > 0 ? '' : 'hidden'}">
                <span>👆 Swipe to switch feeds</span>
            </div>
        `;
    }
    
    async switchHomeTab(tab) {
        if (State.currentHomeTab === tab) return;
        await this.renderHomeFeed(tab);
    }
    
    // Feed algorithms
    async getVibelineFeed() {
        // All posts from all users, chronological
        try {
            const posts = await this.services.data.getPosts(50);
            return posts || [];
        } catch (err) {
            console.error('Error getting Vibeline feed:', err);
            return [];
        }
    }
    
    async getTrendingFeed() {
        // Posts with high engagement in last 24 hours
        try {
            const posts = await this.services.data.getTrendingPosts(24, 50);
            return posts || [];
        } catch (err) {
            console.error('Error getting Trending feed:', err);
            return [];
        }
    }
    
    async getWeVibinFeed() {
        // Posts matching user's vibe/interests
        try {
            if (!State.user) return await this.getVibelineFeed();
            
            // Get user's dominant vibe
            const userVibe = await this.calculateUserVibe(State.user.id);
            
            // Get posts with similar vibe
            const posts = await this.services.data.getPostsByVibe(userVibe.type, 50);
            return posts || [];
        } catch (err) {
            console.error('Error getting We Vibin feed:', err);
            return [];
        }
    }
    
    async getFriendsFeed() {
        // Posts from mutual connections only
        try {
            if (!State.user) return [];
            
            const posts = await this.services.data.getFriendsPosts(State.user.id, 50);
            return posts || [];
        } catch (err) {
            console.error('Error getting Friends feed:', err);
            return [];
        }
    }
    
    attachHomeTabSwipe() {
        const tabs = ['vibeline', 'trending', 'wevibin', 'friends'];
        const feedContainer = document.getElementById('post-feed');
        if (!feedContainer) return;
        
        let touchStartX = 0;
        let touchEndX = 0;
        const minSwipeDistance = 100;
        
        feedContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        feedContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
        
        const handleSwipe = () => {
            const swipeDistance = touchEndX - touchStartX;
            const currentTab = State.currentHomeTab || 'vibeline';
            const currentIndex = tabs.indexOf(currentTab);
            
            if (Math.abs(swipeDistance) > minSwipeDistance) {
                if (swipeDistance < 0 && currentIndex < tabs.length - 1) {
                    // Swipe left - next tab
                    this.switchHomeTab(tabs[currentIndex + 1]);
                } else if (swipeDistance > 0 && currentIndex > 0) {
                    // Swipe right - previous tab
                    this.switchHomeTab(tabs[currentIndex - 1]);
                }
            }
        };
    }

    getAuthHTML(mode) {
        const isLogin = mode === 'login';
        return `
            <div class="login-content glass-panel">
                <h2>${isLogin ? 'Login' : 'Join'} Vibehub</h2>
                ${!isLogin ? `<input type="text" id="signup-name" class="login-input" placeholder="Display Name">` : ''}
                <div class="login-form">
                    <input type="email" id="${isLogin ? 'login-email' : 'signup-email'}" class="login-input" placeholder="Email Address">
                    <input type="password" id="${isLogin ? 'login-password' : 'signup-password'}" class="login-input" placeholder="Password">
                    <button class="login-submit" onclick="window.App.handle${isLogin ? 'Login' : 'Register'}()">${isLogin ? 'Enter The Pulse' : 'Create Identity'}</button>
                    <div class="login-footer">
                        <a href="javascript:void(0)" onclick="event.preventDefault(); ${isLogin ? 'window.App?.showSignupForm()' : 'window.App?.showLoginForm()'};">${isLogin ? 'Need an account? Register' : 'Already linked? Login'}</a>
                    </div>
                </div>
            </div>`;
    }

    async handleRegister() {
        // Rapid-click guard
        if (this._registerInProgress) return;

        const name = document.getElementById('signup-name')?.value?.trim();
        const username = document.getElementById('signup-username')?.value?.trim().replace(/\s+/g, '');
        const email = document.getElementById('signup-email')?.value?.trim();
        const password = document.getElementById('signup-password')?.value;

        if (!name || !username || !email || !password) {
            this.showToast('Please fill in all fields');
            return;
        }

        // Network check
        if (!navigator.onLine) {
            this.showToast('No internet connection. Please check your network. 📵');
            return;
        }

        // Email validation
        const emailCheck = validateEmail(email);
        if (!emailCheck.valid) {
            this.showToast(emailCheck.error);
            return;
        }

        // Username validation
        const usernameCheck = validateUsername(username);
        if (!usernameCheck.valid) {
            this.showToast(usernameCheck.error);
            return;
        }

        // Password validation
        const passwordCheck = validatePassword(password);
        if (!passwordCheck.valid) {
            this.showToast(passwordCheck.error);
            return;
        }

        this._registerInProgress = true;
        const btn = document.querySelector('#signup-form-view .login-submit');
        if (btn) { btn.disabled = true; btn.innerHTML = '<span>⏳</span> Creating...'; }

        try {
            // Check username availability
            const available = await this.services.auth.checkUsernameAvailable(username);
            if (!available) {
                this.showToast('Username already taken. Try another.');
                return;
            }

            this.showToast('Creating your identity... 🚀');
            const result = await this.services.auth.signUp(email, password, name, username);

            if (result.user) {
                // Auto-login after signup
                try {
                    const profile = await this.services.auth.login(email, password);
                    State.user = profile;
                    this.showToast('Welcome to the Pulse! ✨');
                    this.transitionToApp();
                } catch (loginErr) {
                    // Fallback: if auto-login fails, send user to login form
                    this.showLoginForm();
                    this.showToast('Account created! Please log in.');
                }
            } else {
                this.showLoginForm();
                this.showToast('Account created! Please log in.');
            }
        } catch (err) {
            const msg = err?.message || 'Something went wrong';
            if (msg.includes('already registered') || msg.includes('already been registered')) {
                this.showToast('An account with this email already exists. Try logging in.');
            } else {
                this.showToast('Registration failed: ' + msg);
            }
        } finally {
            this._registerInProgress = false;
            if (btn) { btn.disabled = false; btn.innerHTML = '<span>🚀</span> Create Identity'; }
        }
    }

    async getProfileHTML(user, isOwnProfile = true) {
        if (!user) return '<div class="error-view"><h2>Not Authenticated</h2></div>';
        
        const bannerStyle = user.banner_url ? `background-image: url(${user.banner_url});` : '';
        const bgStyle = user.background_url ? `background-image: url(${user.background_url}); background-size: cover; background-position: center;` : '';
        
        // Get top 2 vibes (reaction titles)
        const topVibes = await this.getUserTopVibes(user.id);
        
        // Generate badges based on user stats (500 threshold)
        const badges = this.generateUserBadges(user);
        
        // Get enhanced stats (no friend count)
        const stats = await this.getUserStats(user.id);
        
        // Get Top 8 with interaction data
        const topEightData = await this.getTopEightWithGlow(user.id, user.top_eight || []);
        
        // Get vibe likes count and check if current user has liked
        const vibeLikesCount = await this.services.profile.getVibeLikesCount(user.id);
        const hasLikedVibe = !isOwnProfile && State.user ? await this.services.profile.hasVibeLiked(State.user.id, user.id) : false;
        
        // Get friendship status for visitor view
        const friendshipStatus = !isOwnProfile && State.user ? await this.services.profile.getFriendshipStatus(State.user.id, user.id) : null;
        
        // Get pinned post if exists
        const pinnedPost = user.pinned_post_id ? await this.services.data.getPostById(user.pinned_post_id) : null;
        
        // Build Top 8 slots (always 8, fill empty for owner view)
        const topEightSlots = this.buildTopEightSlots(topEightData, isOwnProfile);
        
        // Build mobile Top Friends scroll HTML
        const mobileTopFriendsHTML = this.buildMobileTopFriendsHTML(topEightData, isOwnProfile);
        
        return `
            <!-- MOBILE PROFILE LAYOUT -->
            <div class="mobile-profile-container" data-user-id="${user.id}">
                <!-- Immersive Header with Banner -->
                <div class="mobile-profile-header">
                    <div class="mobile-profile-banner ${user.banner_url ? 'has-image' : ''}" style="${bannerStyle}">
                        <div class="mobile-profile-banner-overlay"></div>
                    </div>
                </div>
                
                <!-- Profile Avatar (overlapping banner) -->
                <div class="mobile-profile-avatar-section">
                    <div class="mobile-profile-avatar-wrapper" onclick="window.App.showAvatarModal && window.App.showAvatarModal()">
                        <img src="${user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id}" 
                             class="mobile-profile-avatar" 
                             alt="${user.name}">
                    </div>
                </div>
                
                <!-- Identity Section -->
                <div class="mobile-profile-identity">
                    <div class="mobile-profile-name-row">
                        <h1 class="mobile-profile-name">${user.name || user.username || 'VibeUser'}</h1>
                        ${user.role === 'admin' ? '<span class="mobile-profile-badge-admin">Admin</span>' : ''}
                    </div>
                    <p class="mobile-profile-handle">@${user.username || 'user'}</p>
                    <p class="mobile-profile-bio">${user.bio || 'New Mind on VibeHub'}</p>
                    
                    ${topVibes.length > 0 ? `
                        <div class="mobile-profile-vibe-titles">
                            ${topVibes.map((vibe) => `
                                <span class="mobile-vibe-title ${vibe.vibe_type}">
                                    ${this.getVibeEmoji(vibe.vibe_type)} ${this.getVibeLabel(vibe.vibe_type)}
                                </span>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
                
                <!-- Stats Section - Full Width -->
                <div class="mobile-profile-stats-section">
                    <div class="mobile-profile-stats-row">
                        <div class="mobile-stat-item">
                            <span class="mobile-stat-value">${stats.posts || 0}</span>
                            <span class="mobile-stat-label">Posts</span>
                        </div>
                        <div class="mobile-stat-item">
                            <span class="mobile-stat-value">${stats.vibeHits || 0}</span>
                            <span class="mobile-stat-label">Vibe Hits</span>
                        </div>
                        <div class="mobile-stat-item">
                            <span class="mobile-stat-value vibe-likes-count">${vibeLikesCount}</span>
                            <span class="mobile-stat-label">Vibe Likes</span>
                        </div>
                    </div>
                </div>
                
                <!-- Badges Section -->
                ${badges.length > 0 ? `
                    <div class="mobile-profile-badges-section">
                        <div class="mobile-profile-badges-row">
                            ${badges.map(badge => `
                                <span class="mobile-profile-badge ${badge.class}" title="${badge.description}">
                                    <span class="badge-icon">${badge.icon}</span>
                                    <span class="badge-name">${badge.label}</span>
                                </span>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- Action Buttons -->
                <div class="mobile-profile-actions">
                    ${isOwnProfile ? `
                        <button class="mobile-profile-btn mobile-profile-btn-primary" onclick="window.App.showEditProfileModal()">
                            <span>✏️</span> Edit Profile
                        </button>
                        <button class="mobile-profile-btn mobile-profile-btn-secondary" onclick="window.App.navigate('settings')">
                            <span>⚙️</span> Settings
                        </button>
                    ` : `
                        <button class="mobile-profile-btn mobile-btn-vibe-like ${hasLikedVibe ? 'liked' : ''}" 
                                onclick="window.App.toggleVibeLike('${user.id}')" 
                                id="mobile-vibe-like-btn-${user.id}">
                            <span class="vibe-heart">${hasLikedVibe ? '❤️' : '🤍'}</span>
                            <span>${hasLikedVibe ? 'Liked' : "I Like Your Vibe"}</span>
                        </button>
                        <div class="mobile-action-row">
                            ${this.getMobileFriendButtonHTML(user.id, friendshipStatus)}
                            <button class="mobile-profile-btn mobile-profile-btn-secondary" onclick="window.App.startMessage && window.App.startMessage('${user.id}')">
                                <span>💬</span> Message
                            </button>
                        </div>
                    `}
                </div>
                
                <!-- Top Vibes Section (Horizontal Scroll) -->
                <div class="mobile-top-friends-section">
                    <div class="mobile-top-friends-header">
                        <h3>Top Vibes</h3>
                    </div>
                    <div class="mobile-top-friends-scroll">
                        ${mobileTopFriendsHTML}
                    </div>
                </div>
                
                <!-- Music Player Section -->
                ${user.music_url ? `
                    <div class="mobile-music-player-section">
                        <div class="mobile-music-player">
                            <div class="mobile-music-album-art">🎵</div>
                            <div class="mobile-music-info">
                                <p class="mobile-music-track">Profile Vibe Track</p>
                                <p class="mobile-music-artist">Click to play</p>
                            </div>
                            <button class="mobile-music-play-btn" onclick="window.App.toggleProfileMusicEnhanced && window.App.toggleProfileMusicEnhanced()">
                                ▶
                            </button>
                        </div>
                        <audio id="profile-music-audio" src="${user.music_url}" preload="metadata"></audio>
                    </div>
                ` : ''}
                
                <div class="mobile-section-spacer"></div>
                
                <!-- Profile Tabs -->
                <div class="profile-tabs-container">
                    <div class="profile-tabs" id="profile-tabs">
                        <button class="profile-tab active" data-tab="vibes" onclick="window.App.switchProfileTab('vibes', '${user.id}')">
                            <span class="tab-icon">📝</span>
                            <span class="tab-label">Vibes</span>
                        </button>
                        <button class="profile-tab" data-tab="media" onclick="window.App.switchProfileTab('media', '${user.id}')">
                            <span class="tab-icon">🖼️</span>
                            <span class="tab-label">Media</span>
                        </button>
                        <button class="profile-tab" data-tab="reactions" onclick="window.App.switchProfileTab('reactions', '${user.id}')">
                            <span class="tab-icon">❤️</span>
                            <span class="tab-label">Reactions</span>
                        </button>
                        <button class="profile-tab" data-tab="about" onclick="window.App.switchProfileTab('about', '${user.id}')">
                            <span class="tab-icon">ℹ️</span>
                            <span class="tab-label">About</span>
                        </button>
                    </div>
                    
                    <!-- Tab Content Container -->
                    <div class="profile-tab-content" id="profile-tab-content">
                        ${await this.renderProfileTabContent('vibes', user.id, pinnedPost)}
                    </div>
                </div>
            </div>
            
            <!-- DESKTOP PROFILE LAYOUT (hidden on mobile) -->
            <div class="profile-container animate-fade-in desktop-only" ${bgStyle} data-user-id="${user.id}">
                <!-- Cover Section -->
                <div class="profile-cover" style="${bannerStyle}">
                    <div class="profile-cover-overlay"></div>
                </div>
                
                <!-- Profile Header -->
                <div class="profile-header-section glass-panel">
                    <!-- Avatar -->
                    <div class="profile-avatar-wrapper">
                        <div class="profile-avatar-container">
                            <img src="${user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id}" 
                                 class="profile-avatar-large" 
                                 alt="${user.name}"
                                 id="profile-avatar">
                        </div>
                    </div>
                    
                    <!-- Identity Section -->
                    <div class="profile-identity">
                        <div class="profile-name-row">
                            <h1 class="profile-name">${user.name || user.username || 'VibeUser'}</h1>
                            ${user.role === 'admin' ? '<span class="profile-badge-admin">Admin</span>' : ''}
                            ${user.verified ? '<span class="profile-badge-verified">✓</span>' : ''}
                        </div>
                        <p class="profile-handle">@${user.username || 'user'}</p>
                        <p class="profile-bio">${user.bio || 'New Mind on VibeHub'}</p>
                        
                        <!-- Top 2 Vibe Titles -->
                        ${topVibes.length > 0 ? `
                            <div class="profile-vibe-titles">
                                ${topVibes.map((vibe, index) => `
                                    <span class="vibe-title ${vibe.vibe_type}" style="--vibe-index: ${index}">
                                        ${this.getVibeEmoji(vibe.vibe_type)} ${this.getVibeLabel(vibe.vibe_type)}
                                    </span>
                                `).join('')}
                            </div>
                        ` : ''}
                        
                        <!-- Badges -->
                        ${badges.length > 0 ? `
                            <div class="profile-badges">
                                ${badges.map(badge => `
                                    <span class="profile-badge ${badge.class}" title="${badge.description}">
                                        ${badge.icon} ${badge.label}
                                    </span>
                                `).join('')}
                            </div>
                        ` : ''}
                        
                        <!-- Stats Row (NO friend count) -->
                        <div class="profile-stats-row">
                            <div class="stat-item">
                                <span class="stat-value" id="post-count">${stats.posts || 0}</span>
                                <span class="stat-label">Posts</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value">${stats.vibeHits || 0}</span>
                                <span class="stat-label">Vibe Hits</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value vibe-likes-count">${vibeLikesCount}</span>
                                <span class="stat-label">Vibe Likes</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Action Buttons -->
                    <div class="profile-actions">
                        ${isOwnProfile ? `
                            <button class="btn-primary profile-action-btn" onclick="window.App.showEditProfileModal()">
                                <span class="action-icon">✏️</span> Edit Profile
                            </button>
                            <button class="btn-secondary profile-action-btn" onclick="window.App.navigate('settings')">
                                <span class="action-icon">⚙️</span> Settings
                            </button>
                        ` : `
                            ${this.getFriendButtonHTML(user.id, friendshipStatus)}
                            <button class="btn-secondary profile-action-btn" onclick="window.App.startMessage('${user.id}')">
                                <span class="action-icon">💬</span> Message
                            </button>
                            <button class="btn-vibe-like ${hasLikedVibe ? 'liked' : ''}" onclick="window.App.toggleVibeLike('${user.id}')" id="vibe-like-btn-${user.id}">
                                <span class="vibe-heart">${hasLikedVibe ? '❤️' : '🤍'}</span>
                                <span class="vibe-like-text">${hasLikedVibe ? 'Liked' : "I Like Your Vibe"}</span>
                            </button>
                        `}
                    </div>
                </div>
                
                <!-- Top 8 Friends Section -->
                <div class="profile-top-eight glass-panel">
                    <div class="top-eight-header">
                        <h3>Top Eight</h3>
                        ${isOwnProfile ? '<button class="top-eight-edit-btn" onclick="window.App.toggleTopEightEdit()">✏️ Edit</button>' : ''}
                    </div>
                    <div class="top-eight-container ${isOwnProfile ? 'editable' : ''}" id="top-eight-container">
                        ${topEightSlots}
                    </div>
                </div>
                
                ${user.music_url ? `
                    <div class="profile-music-player glass-panel">
                        <div class="music-player-content">
                            <button class="music-play-btn" id="music-play-btn" onclick="window.App.toggleProfileMusicEnhanced()">
                                <span class="play-icon">▶</span>
                            </button>
                            <div class="music-info">
                                <p class="music-label">🎵 Profile Vibe Track</p>
                                <div class="music-progress-container">
                                    <div class="music-progress-bar" id="music-progress-bar"></div>
                                </div>
                            </div>
                        </div>
                        <div class="music-visualizer" id="music-visualizer">
                            ${Array(12).fill(0).map(() => '<div class="music-bar" style="height: 5px"></div>').join('')}
                        </div>
                        <audio id="profile-music-audio" src="${user.music_url}" preload="metadata"></audio>
                    </div>
                ` : ''}
                
                <!-- Profile Tabs -->
                <div class="profile-tabs-container">
                    <div class="profile-tabs" id="profile-tabs">
                        <button class="profile-tab active" data-tab="vibes" onclick="window.App.switchProfileTab('vibes', '${user.id}')">
                            <span class="tab-icon">📝</span>
                            <span class="tab-label">Vibes</span>
                        </button>
                        <button class="profile-tab" data-tab="media" onclick="window.App.switchProfileTab('media', '${user.id}')">
                            <span class="tab-icon">🖼️</span>
                            <span class="tab-label">Media</span>
                        </button>
                        <button class="profile-tab" data-tab="reactions" onclick="window.App.switchProfileTab('reactions', '${user.id}')">
                            <span class="tab-icon">❤️</span>
                            <span class="tab-label">Reactions</span>
                        </button>
                        <button class="profile-tab" data-tab="about" onclick="window.App.switchProfileTab('about', '${user.id}')">
                            <span class="tab-icon">ℹ️</span>
                            <span class="tab-label">About</span>
                        </button>
                    </div>
                    
                    <!-- Tab Content Container -->
                    <div class="profile-tab-content" id="profile-tab-content">
                        ${await this.renderProfileTabContent('vibes', user.id, pinnedPost)}
                    </div>
                </div>
            </div>`;
    }
    
    async calculateUserVibe(userId) {
        try {
            // Get user's posts from last 30 days
            const posts = await this.services.data.getUserPosts(userId, 30);
            
            // Aggregate reactions
            const reactionCounts = {};
            posts.forEach(post => {
                const reactions = post.reactions || {};
                Object.entries(reactions).forEach(([type, count]) => {
                    reactionCounts[type] = (reactionCounts[type] || 0) + (parseInt(count) || 0);
                });
            });
            
            // Find dominant reaction
            let dominantType = 'like';
            let maxCount = 0;
            
            Object.entries(reactionCounts).forEach(([type, count]) => {
                if (count > maxCount) {
                    maxCount = count;
                    dominantType = type;
                }
            });
            
            // Vibe definitions
            const vibes = {
                like: { emoji: '👍', label: 'Like', descriptor: 'Genuine & Appreciated', color: '#3b82f6' },
                dislike: { emoji: '👎', label: 'Dislike', descriptor: 'Bold & Honest', color: '#ef4444' },
                gross: { emoji: '🤢', label: 'Gross', descriptor: 'Raw & Unfiltered', color: '#22c55e' },
                heat: { emoji: '🔥', label: 'Heat', descriptor: 'Radiating Positive Energy', color: '#f97316' },
                cold: { emoji: '🥶', label: 'Cold', descriptor: 'Cool & Calculated', color: '#06b6d4' },
                wild: { emoji: '🦁', label: 'Wild', descriptor: 'Untamed Creative Force', color: '#a855f7' },
                mindblown: { emoji: '🤯', label: 'Mind Blown', descriptor: 'Mind-Expanding', color: '#8b5cf6' },
                respect: { emoji: '🙏', label: 'Respect', descriptor: 'Highly Respected', color: '#eab308' },
                relate: { emoji: '💯', label: 'Relate', descriptor: 'Deeply Connected', color: '#14b8a6' },
                cap: { emoji: '🧢', label: 'Cap', descriptor: 'Keeping It Real', color: '#dc2626' },
                laugh: { emoji: '😂', label: 'Laugh', descriptor: 'Joy-Bringer', color: '#facc15' },
                admire: { emoji: '✨', label: 'Admire', descriptor: 'Inspiring Presence', color: '#ec4899' }
            };
            
            return {
                type: dominantType,
                ...vibes[dominantType],
                counts: reactionCounts
            };
        } catch (err) {
            console.error('Error calculating vibe:', err);
            return { type: 'like', emoji: '👍', label: 'Like', descriptor: 'Genuine & Appreciated', color: '#3b82f6', counts: {} };
        }
    }
    
    async getUserStats(userId) {
        try {
            const [posts, connections, vibeHits] = await Promise.all([
                this.services.data.getUserPostCount(userId),
                this.services.friends.getFriendsCount(userId),
                this.services.data.getUserVibeHits(userId)
            ]);
            
            return {
                posts: posts || 0,
                connections: connections || 0,
                vibeHits: vibeHits || 0
            };
        } catch (err) {
            console.error('Error getting user stats:', err);
            return { posts: 0, connections: 0, vibeHits: 0 };
        }
    }
    
    calculateVibeScore(stats) {
        const base = 100;
        const fromPosts = (stats.posts || 0) * 5;
        const fromReactions = (stats.vibeHits || 0) * 2;
        const fromConnections = (stats.connections || 0) * 10;
        
        return base + fromPosts + fromReactions + fromConnections;
    }
    
    async getTopEightWithGlow(userId, topEightIds) {
        if (!topEightIds || topEightIds.length === 0) return [];
        
        try {
            const friends = await Promise.all(
                topEightIds.map(id => this.services.data.getUserById(id))
            );
            
            // Calculate interaction frequency for each
            const friendsWithGlow = await Promise.all(
                friends.map(async friend => {
                    if (!friend) return null;
                    
                    const interactionScore = await this.calculateInteractionScore(userId, friend.id);
                    
                    let glowIntensity = 'dim';
                    if (interactionScore > 150) glowIntensity = 'bright';
                    else if (interactionScore > 50) glowIntensity = 'medium';
                    
                    return {
                        ...friend,
                        glowIntensity
                    };
                })
            );
            
            return friendsWithGlow.filter(f => f !== null);
        } catch (err) {
            console.error('Error getting Top Eight:', err);
            return [];
        }
    }
    
    async calculateInteractionScore(userId, friendId) {
        try {
            let score = 0;
            
            // Check comments exchanged (last 30 days)
            const comments = await this.services.data.getCommentsBetweenUsers(userId, friendId, 30);
            score += (comments || 0) * 10;
            
            // Check messages (last 30 days)
            const messages = await this.services.messaging.getMessageCount(userId, friendId, 30);
            score += (messages || 0) * 20;
            
            // Check reactions on each other's posts (last 30 days)
            const reactions = await this.services.data.getReactionsBetweenUsers(userId, friendId, 30);
            score += (reactions || 0) * 5;
            
            return score;
        } catch (err) {
            return 0;
        }
    }

    // ============================================
    // PROFILE ENHANCED METHODS
    // ============================================

    async getUserTopVibes(userId) {
        try {
            const vibes = await this.services.profile.getUserTopVibes(userId);
            return vibes || [];
        } catch (err) {
            console.error('Error getting user top vibes:', err);
            return [];
        }
    }

    getVibeEmoji(vibeType) {
        const emojis = {
            like: '👍',
            dislike: '👎',
            gross: '🤢',
            heat: '🔥',
            cold: '🥶',
            wild: '🦁',
            mindblown: '🤯',
            respect: '🙏',
            relate: '💯',
            cap: '🧢',
            laugh: '😂',
            admire: '✨'
        };
        return emojis[vibeType] || '💫';
    }

    getVibeLabel(vibeType) {
        const labels = {
            like: 'Chill',
            dislike: 'Critical',
            gross: 'Gross',
            heat: 'Hot',
            cold: 'Cold',
            wild: 'Wild',
            mindblown: 'Mind Blown',
            respect: 'Respected',
            relate: 'Relatable',
            cap: 'Cap',
            laugh: 'Funny',
            admire: 'Admired'
        };
        return labels[vibeType] || vibeType;
    }

    getFriendButtonHTML(userId, status) {
        switch(status) {
            case 'friends':
                return `
                    <button class="btn-friends profile-action-btn" onclick="window.App.showFriendOptions('${userId}')">
                        <span class="action-icon">🤝</span> Friends ✓
                    </button>
                `;
            case 'pending_sent':
                return `
                    <button class="btn-pending profile-action-btn" disabled>
                        <span class="action-icon">⏳</span> Pending...
                    </button>
                `;
            case 'pending_received':
                return `
                    <div class="friend-request-actions">
                        <button class="btn-accept profile-action-btn" onclick="window.App.acceptFriendRequestFromProfile('${userId}')">
                            <span class="action-icon">✓</span> Accept
                        </button>
                        <button class="btn-decline profile-action-btn" onclick="window.App.rejectFriendRequestFromProfile('${userId}')">
                            <span class="action-icon">✕</span> Decline
                        </button>
                    </div>
                `;
            default:
                return `
                    <button class="btn-add-friend profile-action-btn" onclick="window.App.sendFriendRequest('${userId}')">
                        <span class="action-icon">+</span> Add Friend
                    </button>
                `;
        }
    }

    buildTopEightSlots(topEightData, isOwnProfile) {
        const slots = [];
        
        // Add existing friends
        for (let i = 0; i < 8; i++) {
            const friend = topEightData[i];
            if (friend) {
                slots.push(`
                    <div class="top-eight-slot ${isOwnProfile ? 'draggable' : ''}" 
                         data-friend-id="${friend.id}" 
                         data-index="${i}"
                         ${isOwnProfile ? 'draggable="true"' : ''}>
                        <div class="top-eight-avatar-ring ${friend.glowIntensity}">
                            <img src="${friend.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + friend.id}" 
                                 class="top-eight-avatar" 
                                 alt="${friend.name}"
                                 onclick="window.App.navigate('profile', '${friend.id}')">
                        </div>
                        <span class="top-eight-name">${friend.name || friend.username}</span>
                        ${isOwnProfile ? `<button class="top-eight-remove" onclick="window.App.removeFromTopEight('${friend.id}')">×</button>` : ''}
                    </div>
                `);
            } else if (isOwnProfile) {
                // Empty slot for owner
                slots.push(`
                    <div class="top-eight-slot empty" data-index="${i}" onclick="window.App.showAddToTopEight()">
                        <div class="top-eight-avatar-ring empty-ring">
                            <span class="add-icon">+</span>
                        </div>
                        <span class="top-eight-name">Add</span>
                    </div>
                `);
            } else {
                // Empty slot for visitor (show placeholder)
                slots.push(`
                    <div class="top-eight-slot empty-visitor" data-index="${i}">
                        <div class="top-eight-avatar-ring empty-ring">
                            <span class="empty-dot"></span>
                        </div>
                        <span class="top-eight-name">-</span>
                    </div>
                `);
            }
        }
        
        return slots.join('');
    }

    // Mobile Top Friends HTML Builder - Horizontal Scroll
    buildMobileTopFriendsHTML(topEightData, isOwnProfile) {
        const items = [];
        
        // Add existing friends
        for (let i = 0; i < 8; i++) {
            const friend = topEightData[i];
            if (friend) {
                items.push(`
                    <div class="mobile-top-friend-item">
                        <div class="mobile-top-friend-avatar-wrapper ${friend.glowIntensity}">
                            <img src="${friend.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + friend.id}" 
                                 class="mobile-top-friend-avatar" 
                                 alt="${friend.name}"
                                 onclick="window.App.navigate('profile', '${friend.id}')">
                        </div>
                        <span class="mobile-top-friend-name">${friend.name || friend.username}</span>
                    </div>
                `);
            } else if (isOwnProfile) {
                // Empty slot for owner
                items.push(`
                    <div class="mobile-top-friend-item" onclick="window.App.showAddToTopEight()">
                        <div class="mobile-top-friend-empty">+</div>
                        <span class="mobile-top-friend-name">Add</span>
                    </div>
                `);
            } else {
                // Empty slot for visitor (show placeholder)
                items.push(`
                    <div class="mobile-top-friend-item">
                        <div class="mobile-top-friend-empty">·</div>
                        <span class="mobile-top-friend-name">-</span>
                    </div>
                `);
            }
        }
        
        return items.join('');
    }

    // Mobile Friend Button HTML
    getMobileFriendButtonHTML(userId, status) {
        switch(status) {
            case 'friends':
                return `
                    <button class="mobile-profile-btn mobile-profile-btn-secondary" onclick="window.App.showFriendOptions('${userId}')">
                        <span>🤝</span> Friends
                    </button>
                `;
            case 'pending_sent':
                return `
                    <button class="mobile-profile-btn mobile-profile-btn-secondary" disabled>
                        <span>⏳</span> Pending
                    </button>
                `;
            case 'pending_received':
                return `
                    <button class="mobile-profile-btn mobile-profile-btn-primary" onclick="window.App.acceptFriendRequestFromProfile('${userId}')">
                        <span>✓</span> Accept
                    </button>
                `;
            default:
                return `
                    <button class="mobile-profile-btn mobile-profile-btn-primary" onclick="window.App.sendFriendRequest('${userId}')">
                        <span>+</span> Add Friend
                    </button>
                `;
        }
    }

    async toggleVibeLike(userId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        
        const btn = document.getElementById(`vibe-like-btn-${userId}`);
        if (!btn) return;
        
        try {
            const hasLiked = btn.classList.contains('liked');
            
            if (hasLiked) {
                await this.services.profile.removeVibeLike(State.user.id, userId);
                btn.classList.remove('liked');
                btn.innerHTML = '<span class="vibe-heart">🤍</span><span class="vibe-like-text">I Like Your Vibe</span>';
            } else {
                await this.services.profile.addVibeLike(State.user.id, userId);
                btn.classList.add('liked');
                btn.innerHTML = '<span class="vibe-heart">❤️</span><span class="vibe-like-text">Liked</span>';
                
                // Heart animation
                this.animateHeart(btn);
            }
            
            // Update count
            const newCount = await this.services.profile.getVibeLikesCount(userId);
            const countEl = document.querySelector('.vibe-likes-count');
            if (countEl) countEl.textContent = newCount;
            
        } catch (err) {
            console.error('Error toggling vibe like:', err);
            this.showToast('Could not update vibe like');
        }
    }

    animateHeart(btn) {
        btn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 200);
    }

    async toggleProfileMusicEnhanced() {
        const audio = document.getElementById('profile-music-audio');
        const playBtn = document.getElementById('music-play-btn');
        const visualizer = document.getElementById('music-visualizer');
        const player = document.querySelector('.profile-music-player');
        
        if (!audio || !playBtn) return;
        
        if (audio.paused) {
            audio.play();
            playBtn.innerHTML = '<span class="play-icon">⏸</span>';
            player.classList.add('playing');
            this.startMusicVisualizer(visualizer, player);
        } else {
            audio.pause();
            playBtn.innerHTML = '<span class="play-icon">▶</span>';
            player.classList.remove('playing');
            this.stopMusicVisualizer();
        }
    }

    startMusicVisualizer(visualizer, player) {
        if (!visualizer) return;
        
        const bars = visualizer.querySelectorAll('.music-bar');
        
        this.visualizerInterval = setInterval(() => {
            bars.forEach((bar, index) => {
                // Simulate audio visualization with random heights
                const height = Math.random() * 30 + 5;
                bar.style.height = `${height}px`;
                
                // Color based on "tempo" (simulated by height)
                if (height > 20) {
                    // Fast tempo = orange
                    bar.style.background = 'var(--primary-orange)';
                    player.style.boxShadow = '0 0 30px rgba(255, 157, 0, 0.5)';
                } else {
                    // Slow tempo = purple
                    bar.style.background = 'var(--primary-purple)';
                    player.style.boxShadow = '0 0 30px rgba(157, 80, 187, 0.5)';
                }
            });
        }, 100);
        
        // Update progress bar
        this.updateMusicProgress();
    }

    stopMusicVisualizer() {
        if (this.visualizerInterval) {
            clearInterval(this.visualizerInterval);
            this.visualizerInterval = null;
        }
        
        // Reset visualizer bars
        const visualizer = document.getElementById('music-visualizer');
        if (visualizer) {
            const bars = visualizer.querySelectorAll('.music-bar');
            bars.forEach(bar => {
                bar.style.height = '5px';
                bar.style.background = 'var(--text-muted)';
            });
        }
        
        const player = document.querySelector('.profile-music-player');
        if (player) {
            player.style.boxShadow = 'none';
        }
    }

    updateMusicProgress() {
        const audio = document.getElementById('profile-music-audio');
        const progressBar = document.getElementById('music-progress-bar');
        
        if (!audio || !progressBar) return;
        
        this.progressInterval = setInterval(() => {
            if (audio.paused) {
                clearInterval(this.progressInterval);
                return;
            }
            
            const progress = (audio.currentTime / audio.duration) * 100;
            progressBar.style.width = `${progress}%`;
        }, 1000);
    }

    async toggleTopEightEdit() {
        const container = document.getElementById('top-eight-container');
        if (!container) return;
        
        container.classList.toggle('editing');
        
        if (container.classList.contains('editing')) {
            this.initDragAndDrop();
            this.showToast('Drag to reorder your Top 8');
        } else {
            this.destroyDragAndDrop();
        }
    }

    initDragAndDrop() {
        const container = document.getElementById('top-eight-container');
        if (!container) return;
        
        const slots = container.querySelectorAll('.top-eight-slot.draggable');
        
        slots.forEach(slot => {
            slot.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', slot.dataset.friendId);
                slot.classList.add('dragging');
            });
            
            slot.addEventListener('dragend', () => {
                slot.classList.remove('dragging');
            });
            
            slot.addEventListener('dragover', (e) => {
                e.preventDefault();
                const afterElement = this.getDragAfterElement(container, e.clientY);
                const draggable = document.querySelector('.dragging');
                if (afterElement == null) {
                    container.appendChild(draggable);
                } else {
                    container.insertBefore(draggable, afterElement);
                }
            });
        });
    }

    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.top-eight-slot.draggable:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    destroyDragAndDrop() {
        // Save new order
        this.saveTopEightOrder();
    }

    async saveTopEightOrder() {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        
        const container = document.getElementById('top-eight-container');
        if (!container) return;
        
        const slots = container.querySelectorAll('.top-eight-slot');
        const newOrder = [];
        
        slots.forEach(slot => {
            if (slot.dataset.friendId) {
                newOrder.push(slot.dataset.friendId);
            }
        });
        
        try {
            await this.services.friends.updateTopEight(State.user.id, newOrder);
            this.showToast('Top 8 updated!');
        } catch (err) {
            console.error('Error saving Top 8 order:', err);
            this.showToast('Could not save changes');
        }
    }

    async removeFromTopEight(friendId) {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }
        
        if (!confirm('Remove this friend from your Top 8?')) return;
        
        try {
            const currentTopEight = State.user.top_eight || [];
            const newTopEight = currentTopEight.filter(id => id !== friendId);
            
            await this.services.friends.updateTopEight(State.user.id, newTopEight);
            
            // Update local state
            State.user.top_eight = newTopEight;
            
            // Refresh profile
            this.renderView('profile');
            this.showToast('Friend removed from Top 8');
        } catch (err) {
            console.error('Error removing from Top 8:', err);
            this.showToast('Could not remove friend');
        }
    }

showAddToTopEight() {
        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }

        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        content.innerHTML = '<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:20px;text-align:center"><div class="spinner"></div><p style="margin-top:10px">Loading friends...</p></div>';
        modal.classList.remove('hidden');
        this.openModal();
        modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());

        this.loadAddToTopEightContent();
    }

    async loadAddToTopEightContent() {
        const content = document.getElementById('modal-content');
        if (!content) return;

        try {
            const friends = await this.services.friends.getFriends(State.user.id);
            const currentTopEight = State.user.top_eight || [];
            const availableFriends = friends.filter(f => !currentTopEight.includes(f.friendId));
            const slotsLeft = 8 - currentTopEight.length;

            if (availableFriends.length === 0) {
                content.innerHTML = '<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>No available friends to add.</p><p class="text-dim">Make more friends to fill your Top 8!</p></div>';
                return;
            }

            const cardsHTML = availableFriends.map(f => {
                const avatar = f.avatarUrl || ('https://api.dicebear.com/7.x/avataaars/svg?seed=' + f.friendId);
                const name = this.escapeHtml(f.name || f.username);
                const username = this.escapeHtml(f.username || 'user');
                return '<div class="friend-card glass-panel" style="display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px;cursor:pointer" onclick="window.App.addToTopEight(\'' + f.friendId + '\');window.App.closeModal()">' +
                    '<img src="' + avatar + '" style="width:44px;height:44px;border-radius:50%;object-fit:cover" alt="">' +
                    '<div style="flex:1">' +
                    '<strong>' + name + '</strong>' +
                    '<p class="text-dim">@' + username + '</p>' +
                    '</div>' +
                    '<span style="color:var(--primary-purple);font-size:1.2rem">+</span>' +
                    '</div>';
            }).join('');

            content.innerHTML =
                '<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div>' +
                '<p style="padding:0 20px;color:var(--text-dim)">' + slotsLeft + ' slot' + (slotsLeft !== 1 ? 's' : '') + ' available</p>' +
                '<div style="padding:10px 20px 20px;max-height:400px;overflow-y:auto">' +
                cardsHTML +
                '</div>';
        } catch (err) {
            console.error('Error loading friends for Top 8:', err);
            content.innerHTML = '<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>Could not load friends.</p></div>';
        }
    }

    async addToTopEight(friendId) {
        if (!State.user) return;

        try {
            const currentTopEight = State.user.top_eight || [];
            if (currentTopEight.length >= 8) {
                this.showToast('Top 8 is full! Remove someone first.');
                return;
            }
            if (currentTopEight.includes(friendId)) {
                this.showToast('Already in your Top 8');
                return;
            }

            const newTopEight = [...currentTopEight, friendId];
            await this.services.friends.updateTopEight(State.user.id, newTopEight);
            State.user.top_eight = newTopEight;
            this.showToast('Added to Top 8!');

            if (State.currentView === 'profile') {
                this.renderView('profile');
            }
        } catch (err) {
            console.error('Error adding to Top 8:', err);
            this.showToast('Could not add to Top 8: ' + err.message);
        }
    }

    async acceptFriendRequestFromProfile(userId) {
        try {
            await this.services.friends.acceptFriendRequest(State.user.id, userId);
            this.showToast('Friend request accepted! 🤝');
            this.renderView('profile');
        } catch (err) {
            console.error('Error accepting friend request:', err);
            this.showToast('Could not accept request');
        }
    }

    async rejectFriendRequestFromProfile(userId) {
        try {
            await this.services.friends.rejectFriendRequest(State.user.id, userId);
            this.showToast('Friend request declined');
            this.renderView('profile');
        } catch (err) {
            console.error('Error rejecting friend request:', err);
            this.showToast('Could not decline request');
        }
    }

    showFriendOptions(userId) {
        if (confirm('Remove this friend?')) {
            this.services.friends.unfriend(State.user.id, userId)
                .then(() => {
                    this.showToast('Friend removed');
                    this.renderView('profile');
                })
                .catch(err => {
                    console.error('Error removing friend:', err);
                    this.showToast('Could not remove friend');
                });
        }
    }
    
    async renderProfileTabContent(tab, userId, pinnedPost = null) {
        try {
            switch(tab) {
                case 'vibes':
                    return await this.renderVibesTab(userId, pinnedPost);
                case 'media':
                    return await this.renderMediaTab(userId);
                case 'reactions':
                    return await this.renderReactionsTab(userId);
                case 'about':
                    return await this.renderAboutTab(userId);
                default:
                    return await this.renderVibesTab(userId, pinnedPost);
            }
        } catch (err) {
            console.error('Error rendering tab:', err);
            return '<div class="empty-state"><p>Could not load content.</p></div>';
        }
    }

    async renderVibesTab(userId, pinnedPost) {
        // Vibes tab = user's posts
        const posts = await this.services.data.getUserPosts(userId, 50);
        
        let html = '<div class="profile-posts-feed">';
        
        // Show pinned post first
        if (pinnedPost) {
            html += `
                <div class="pinned-post-container">
                    <div class="pinned-label">📌 Pinned</div>
                    ${Components.post(pinnedPost)}
                </div>
            `;
        }
        
        // Filter out pinned post from regular list
        const regularPosts = posts.filter(p => !pinnedPost || p.id !== pinnedPost.id);
        
        if (regularPosts.length === 0) {
            html += '<div class="empty-state"><p>No vibes posted yet.</p></div>';
        } else {
            html += regularPosts.map(p => Components.post(p)).join('');
        }
        
        html += '</div>';
        return html;
    }

    async renderReactionsTab(userId) {
        // Reactions tab = posts user reacted to
        const reactedPosts = await this.services.profile.getUserReactedPosts(userId, 50);
        
        if (!reactedPosts || reactedPosts.length === 0) {
            return '<div class="empty-state"><p>No reactions yet. Go explore and vibe with some posts!</p></div>';
        }
        
        return `
            <div class="profile-reactions-feed">
                ${reactedPosts.map(post => `
                    <div class="reacted-post-card glass-panel" onclick="window.App.viewPost('${post.id}')">
                        <div class="reacted-post-header">
                            <img src="${post.user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + post.user.id}" 
                                 class="reacted-author-avatar">
                            <div class="reacted-author-info">
                                <strong>${post.user.name || post.user.username}</strong>
                                <span class="text-dim">@${post.user.username}</span>
                            </div>
                            <span class="user-reaction-badge">${this.getVibeEmoji(post.userReaction)}</span>
                        </div>
                        <div class="reacted-post-content">
                            ${post.media_url ? `<img src="${post.media_url}" class="reacted-post-media">` : ''}
                            <p>${post.content?.substring(0, 200)}${post.content?.length > 200 ? '...' : ''}</p>
                        </div>
                        <div class="reacted-post-footer">
                            <span class="reacted-time">${this.formatMessageTime(post.reactedAt)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    async renderAboutTab(userId) {
        const user = await this.services.data.getUserById(userId);
        
        if (!user) {
            return '<div class="empty-state"><p>Could not load profile info.</p></div>';
        }
        
        return `
            <div class="profile-about-section">
                <div class="about-card glass-panel">
                    <h3>About</h3>
                    <p class="about-bio">${user.bio || 'No bio yet.'}</p>
                </div>
                
                <div class="about-card glass-panel">
                    <h3>Info</h3>
                    <div class="about-info-grid">
                        <div class="about-info-item">
                            <span class="info-label">Joined</span>
                            <span class="info-value">${new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                        </div>
                        ${user.location ? `
                            <div class="about-info-item">
                                <span class="info-label">Location</span>
                                <span class="info-value">${user.location}</span>
                            </div>
                        ` : ''}
                        ${user.website ? `
                            <div class="about-info-item">
                                <span class="info-label">Website</span>
                                <a href="${user.website}" target="_blank" class="info-value link">${user.website}</a>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }
    
    async renderPostsTab(userId, pinnedPost) {
        const posts = await this.services.data.getUserPosts(userId, 50);
        
        let html = '<div class="profile-posts-feed">';
        
        // Show pinned post first
        if (pinnedPost) {
            html += `
                <div class="pinned-post-container">
                    <div class="pinned-label">📌 Pinned</div>
                    ${Components.post(pinnedPost)}
                </div>
            `;
        }
        
        // Filter out pinned post from regular list
        const regularPosts = posts.filter(p => !pinnedPost || p.id !== pinnedPost.id);
        
        if (regularPosts.length === 0) {
            html += '<div class="empty-state"><p>No posts yet.</p></div>';
        } else {
            html += regularPosts.map(p => Components.post(p)).join('');
        }
        
        html += '</div>';
        return html;
    }
    
    async renderRepliesTab(userId) {
        const replies = await this.services.data.getUserReplies(userId, 50);
        
        if (!replies || replies.length === 0) {
            return '<div class="empty-state"><p>No replies yet.</p></div>';
        }
        
        return `
            <div class="profile-replies-feed">
                ${replies.map(reply => `
                    <div class="reply-card glass-panel" onclick="window.App.viewPost('${reply.post_id}')">
                        <div class="reply-context">
                            <span class="reply-label">💬 Replied to ${reply.post_author}'s post</span>
                            <span class="reply-time">${reply.timestamp}</span>
                        </div>
                        <div class="reply-preview">"${reply.content.substring(0, 100)}${reply.content.length > 100 ? '...' : ''}"</div>
                        <div class="reply-post-preview">${reply.post_preview}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    async renderMediaTab(userId) {
        const media = await this.services.data.getUserMedia(userId, 100);
        
        if (!media || media.length === 0) {
            return '<div class="empty-state"><p>No media yet.</p></div>';
        }
        
        return `
            <div class="profile-media-grid">
                <div class="media-filter-tabs">
                    <button class="media-filter active" data-filter="all">All</button>
                    <button class="media-filter" data-filter="images">Images</button>
                    <button class="media-filter" data-filter="videos">Videos</button>
                </div>
                <div class="media-grid">
                    ${media.map(item => `
                        <div class="media-grid-item ${item.type}" onclick="window.App.openMediaLightbox('${item.url}', '${item.type}')">
                            ${item.type === 'video' ? '<span class="video-indicator">▶</span>' : ''}
                            <img src="${item.thumbnail || item.url}" loading="lazy" alt="Media">
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    async renderLikedTab(userId) {
        const likedPosts = await this.services.data.getUserLikedPosts(userId, 50);
        
        if (!likedPosts || likedPosts.length === 0) {
            return '<div class="empty-state"><p>No liked posts yet.</p></div>';
        }
        
        return `
            <div class="profile-liked-feed">
                ${likedPosts.map(item => `
                    <div class="liked-post-card" data-reaction="${item.reaction_type}">
                        ${Components.post(item.post)}
                        <div class="liked-indicator">
                            <span class="reaction-badge">${this.getReactionEmoji(item.reaction_type)}</span>
                            <span class="liked-text">You reacted ${item.reaction_type}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    getReactionEmoji(type) {
        const emojis = {
            like: '👍', dislike: '👎', gross: '🤢', heat: '🔥',
            cold: '🥶', wild: '🦁', mindblown: '🤯', respect: '🙏',
            relate: '💯', cap: '🧢', laugh: '😂', admire: '✨'
        };
        return emojis[type] || '👍';
    }
    
    async switchProfileTab(tab) {
        // Update tab UI
        document.querySelectorAll('.profile-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tab);
        });
        
        // Get user ID from container
        const container = document.querySelector('.profile-container');
        const userId = container?.dataset.userId;
        
        if (!userId) return;
        
        // Show loading
        const contentContainer = document.getElementById('profile-tab-content');
        contentContainer.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
        
        // Load new content
        const content = await this.renderProfileTabContent(tab, userId);
        contentContainer.innerHTML = content;
        
        // Re-attach event listeners
        this.attachPostReactionEvents();
        this.attachMoodGlowEvents();
    }
    
    showQuickPreview(userId) {
        // Implementation for quick preview modal
        this.services.data.getUserById(userId).then(user => {
            if (!user) {
                this.showToast('User not found');
                return;
            }
            
            const modal = document.getElementById('modal-container');
            const content = document.getElementById('modal-content');
            
            content.innerHTML = `
                <div class="quick-preview-modal">
                    <div class="preview-header">
                        <img src="${user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id}" class="preview-avatar">
                        <h3>${user.name || user.username}</h3>
                        <p class="preview-handle">@${user.username}</p>
                        <p class="preview-bio">${user.bio || 'No bio yet'}</p>
                    </div>
                    <div class="preview-stats">
                        <span>${user.posts_count || 0} Posts</span>
                        <span>${user.friends_count || 0} Connections</span>
                    </div>
                    <div class="preview-actions">
                        <button class="btn-primary" onclick="window.App.viewProfile('${user.id}'); window.App.closeModal();">View Profile</button>
                        <button class="btn-secondary" onclick="window.App.startMessage('${user.id}'); window.App.closeModal();">Message</button>
                        <button class="btn-secondary like-vibe-btn" onclick="window.App.sendVibeSignal('${user.id}'); window.App.closeModal();">
                            <span class="heart-icon">🤍</span> I Like Your Vibe
                        </button>
                    </div>
                    <button class="close-preview" onclick="window.App.closeModal()">✕</button>
                </div>
            `;
            
            modal.classList.remove('hidden');
        });
    }
    
    async pinPost(postId) {
        if (!State.user) return;
        
        try {
            await this.services.data.updateUserProfile(State.user.id, { pinned_post_id: postId });
            State.user.pinned_post_id = postId;
            this.showToast('Post pinned to profile! 📌');
            this.renderView('profile', false);
        } catch (err) {
            this.showToast('Could not pin post: ' + err.message);
        }
    }
    
    async unpinPost() {
        if (!State.user) return;
        
        try {
            await this.services.data.updateUserProfile(State.user.id, { pinned_post_id: null });
            State.user.pinned_post_id = null;
            this.showToast('Post unpinned');
            this.renderView('profile', false);
        } catch (err) {
            this.showToast('Could not unpin post: ' + err.message);
        }
    }
    
    generateUserBadges(user) {
        const badges = [];
        const stats = user.reaction_stats || {};
        
        // ALL BADGES REQUIRE 500+ TO UNLOCK
        
        // Heat Master: 500+ heat reactions
        if (stats.heat >= 500) {
            badges.push({
                icon: '🔥',
                label: 'Heat Master',
                class: 'heat-badge',
                description: 'Received 500+ Heat reactions'
            });
        }
        
        // Wild Child: 500+ wild reactions
        if (stats.wild >= 500) {
            badges.push({
                icon: '🦁',
                label: 'Wild Child',
                class: 'wild-badge',
                description: 'Received 500+ Wild reactions'
            });
        }
        
        // Respected: 500+ respect reactions
        if (stats.respect >= 500) {
            badges.push({
                icon: '🙏',
                label: 'Respected',
                class: 'respect-badge',
                description: 'Received 500+ Respect reactions'
            });
        }
        
        // Mind Blown: 500+ mindblown reactions
        if (stats.mindblown >= 500) {
            badges.push({
                icon: '🤯',
                label: 'Mind Blown',
                class: 'mindblown-badge',
                description: 'Received 500+ Mind Blown reactions'
            });
        }
        
        // Vibe Creator: 500+ posts
        if (user.posts_count >= 500) {
            badges.push({
                icon: '✨',
                label: 'Vibe Creator',
                class: 'creator-badge',
                description: 'Posted 500+ vibes'
            });
        }
        
        // Social Butterfly: 500+ friends
        if (user.friends_count >= 500) {
            badges.push({
                icon: '🦋',
                label: 'Social Butterfly',
                class: 'social-badge',
                description: 'Connected with 500+ minds'
            });
        }
        
        return badges.slice(0, 3); // Show max 3 badges
    }

    toggleProfileMusic(btn) {
        const audio = document.getElementById('profile-music');
        const icon = btn?.querySelector('.play-icon');
        
        if (audio) {
            if (audio.paused) {
                audio.play();
                if (icon) icon.innerText = '⏸';
            } else {
                audio.pause();
                if (icon) icon.innerText = '▶';
            }
        }
    }
    
    showEditProfileModal() {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content || !State.user) return;
        
        content.innerHTML = `
            <div class="modal-header">
                <h2>Edit Profile</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div class="edit-profile-form" style="padding:20px;max-height:70vh;overflow-y:auto">
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Display Name</label>
                    <input type="text" id="edit-name" value="${State.user.name || ''}" 
                        style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);font-family:inherit">
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Username</label>
                    <input type="text" id="edit-username" value="${State.user.username || ''}" 
                        style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);font-family:inherit">
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Bio</label>
                    <textarea id="edit-bio" rows="3" 
                        style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);font-family:inherit;resize:vertical">${State.user.bio || ''}</textarea>
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Profile Photo</label>
                    <div style="display:flex;gap:15px;align-items:center;margin-bottom:10px">
                        <img src="${State.user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + State.user.id}" 
                            style="width:60px;height:60px;border-radius:50%;object-fit:cover" id="edit-avatar-preview">
                        <label class="btn-secondary" style="cursor:pointer">
                            📷 Upload Photo
                            <input type="file" id="edit-avatar" accept="image/*" style="display:none" onchange="window.App.previewImage(this, 'edit-avatar-preview')">
                        </label>
                    </div>
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Banner Image</label>
                    <div style="background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;padding:10px;margin-bottom:10px;height:100px;overflow:hidden" id="edit-banner-preview">
                        ${State.user.banner_url ? `<img src="${State.user.banner_url}" style="width:100%;height:100%;object-fit:cover">` : '<p style="text-align:center;color:var(--text-dim);margin:0;line-height:80px">No banner set</p>'}
                    </div>
                    <label class="btn-secondary" style="cursor:pointer;display:inline-block">
                        🖼️ Upload Banner
                        <input type="file" id="edit-banner" accept="image/*" style="display:none" onchange="window.App.previewBanner(this, 'edit-banner-preview')">
                    </label>
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Profile Music</label>
                    <label class="btn-secondary" style="cursor:pointer;display:inline-block">
                        🎵 Upload Music
                        <input type="file" id="edit-music" accept="audio/*" style="display:none">
                    </label>
                    <span id="edit-music-name" style="margin-left:10px;color:var(--text-dim);font-size:0.9rem">${State.user.music_url ? 'Music set' : 'No music'}</span>
                </div>
                
                <button class="btn-primary" style="width:100%;margin-top:10px" onclick="window.App.saveProfileChanges()">Save Changes</button>
            </div>
        `;
        
        modal.classList.remove('hidden');
        modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());
        
        // Handle music file selection
        document.getElementById('edit-music')?.addEventListener('change', (e) => {
            const name = e.target.files[0]?.name;
            if (name) document.getElementById('edit-music-name').innerText = name;
        });
    }
    
    previewImage(input, previewId) {
        const file = input.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.getElementById(previewId);
                if (preview) preview.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }
    
    previewBanner(input, previewId) {
        const file = input.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.getElementById(previewId);
                if (preview) {
                    preview.innerHTML = `<img src="${e.target.result}" style="width:100%;height:100%;object-fit:cover">`;
                }
            };
            reader.readAsDataURL(file);
        }
    }
    
    async saveProfileChanges() {
        const name = document.getElementById('edit-name')?.value?.trim();
        const username = document.getElementById('edit-username')?.value?.trim();
        const bio = document.getElementById('edit-bio')?.value?.trim();
        const avatarFile = document.getElementById('edit-avatar')?.files[0];
        const bannerFile = document.getElementById('edit-banner')?.files[0];
        const musicFile = document.getElementById('edit-music')?.files[0];
        
        if (!State.user) return;
        
        this.showToast('Saving profile...');
        
        try {
            const updates = {};
            if (name) updates.name = name;
            if (username) updates.username = username;
            if (bio !== undefined) updates.bio = bio;
            
            // Upload files if selected
            if (avatarFile) {
                const avatarUrl = await this.uploadProfileFile(avatarFile, 'avatars');
                if (avatarUrl) updates.avatar_url = avatarUrl;
            }
            
            if (bannerFile) {
                const bannerUrl = await this.uploadProfileFile(bannerFile, 'banners');
                if (bannerUrl) updates.banner_url = bannerUrl;
            }
            
            if (musicFile) {
                const musicUrl = await this.uploadProfileFile(musicFile, 'music');
                if (musicUrl) updates.music_url = musicUrl;
            }
            
            // Update profile
            await this.services.data.updateProfile(State.user.id, updates);
            
            // Update local state
            Object.assign(State.user, updates);
            
            this.showToast('Profile updated! ✨');
            this.closeModal();
            
            // Refresh profile view
            this.renderView('profile', false);
        } catch (err) {
            console.error('Profile update error:', err);
            this.showToast('Could not update profile: ' + err.message);
        }
    }
    
    async uploadProfileFile(file, folder) {
        try {
            const fileName = `${Date.now()}_${file.name}`;
            const { data, error } = await this.services.data.supabase.storage
                .from('profile-assets')
                .upload(`${folder}/${State.user.id}/${fileName}`, file);
            
            if (error) throw error;
            
            // Get public URL
            const { data: urlData } = this.services.data.supabase.storage
                .from('profile-assets')
                .getPublicUrl(`${folder}/${State.user.id}/${fileName}`);
            
            return urlData?.publicUrl;
        } catch (err) {
            console.error('File upload error:', err);
            return null;
        }
    }

    viewProfile(userId) {
        State.viewingUserId = userId;
        State.viewData = userId;
        // Force re-render even if already on profile view
        State.currentView = 'invalid'; // Reset to force navigate
        this.navigate('profile', userId);
    }

    navigateToOwnProfile() {
        State.viewingUserId = null;
        this.navigate('profile', userId);
    }

    // --- EVENT ATTACHMENT HELPERS ---

    attachPostReactionEvents() {
        document.querySelectorAll('.reaction-btn[data-type]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const postCard = e.target.closest('.post-card');
                const postId = postCard?.dataset.id;
                const type = btn.dataset.type;
                if (!postId || !type) return;
                this.handleReaction(postId, type, btn, e);
            });
        });
    }

    // --- MOOD GLOW SYSTEM ---
    // Activates glow on any post interaction - only one post glows at a time
    
    attachMoodGlowEvents() {
        const postsContainer = document.getElementById('post-feed') || document.getElementById('user-posts-feed') || document.getElementById('view-container');
        if (!postsContainer) return;
        
        // Use event delegation for performance
        postsContainer.addEventListener('click', (e) => {
            const postCard = e.target.closest('.post-card');
            if (postCard) {
                this.activatePostGlow(postCard);
            }
        });
        
        // Also activate on focus for accessibility
        postsContainer.addEventListener('focusin', (e) => {
            const postCard = e.target.closest('.post-card');
            if (postCard) {
                this.activatePostGlow(postCard);
            }
        });
        
        // Touch support for mobile
        postsContainer.addEventListener('touchstart', (e) => {
            const postCard = e.target.closest('.post-card');
            if (postCard) {
                this.activatePostGlow(postCard);
            }
        }, { passive: true });
    }
    
    activatePostGlow(postCard) {
        const postId = postCard.dataset.id;
        if (!postId) return;
        
        // Clear any existing timeout
        if (this.glowTimeout) {
            clearTimeout(this.glowTimeout);
        }
        
        // Remove glow from previous post
        if (this.activeGlowPostId && this.activeGlowPostId !== postId) {
            const prevPost = document.querySelector(`.post-card[data-id="${this.activeGlowPostId}"]`);
            if (prevPost) {
                prevPost.classList.remove('active-glow', 'glow-enter');
                prevPost.classList.add('glow-exit');
                setTimeout(() => {
                    prevPost.classList.remove('glow-exit');
                    prevPost.removeAttribute('data-active-glow');
                }, 300);
            }
        }
        
        // Set new active post
        this.activeGlowPostId = postId;
        
        // Determine glow color based on reactions on this post
        const reactionTypes = this.getPostReactionTypes(postCard);
        const glowType = this.determineGlowType(reactionTypes);
        
        // Apply glow
        postCard.setAttribute('data-active-glow', glowType);
        postCard.classList.remove('glow-exit');
        postCard.classList.add('active-glow', 'glow-enter');
        
        // Apply blended glow for multiple reactions
        if (reactionTypes.length > 1) {
            this.applyBlendedGlow(postCard, reactionTypes);
        }
        
        // Remove enter animation class after animation completes
        setTimeout(() => {
            postCard.classList.remove('glow-enter');
        }, 400);
        
        // Auto-remove glow after 5 seconds of inactivity
        this.glowTimeout = setTimeout(() => {
            this.deactivatePostGlow(postId);
        }, 5000);
    }
    
    deactivatePostGlow(postId) {
        const postCard = document.querySelector(`.post-card[data-id="${postId}"]`);
        if (postCard && this.activeGlowPostId === postId) {
            postCard.classList.remove('active-glow', 'glow-enter');
            postCard.classList.add('glow-exit');
            setTimeout(() => {
                postCard.classList.remove('glow-exit');
                postCard.removeAttribute('data-active-glow');
            }, 300);
            this.activeGlowPostId = null;
        }
    }
    
    getPostReactionTypes(postCard) {
        const types = [];
        const activeButtons = postCard.querySelectorAll('.reaction-btn.active');
        activeButtons.forEach(btn => {
            const type = btn.dataset.type;
            if (type) types.push(type);
        });
        return types;
    }
    
    determineGlowType(reactionTypes) {
        if (reactionTypes.length === 0) return 'like'; // Default
        if (reactionTypes.length === 1) return reactionTypes[0];
        
        // For multiple reactions, return 'mixed' for CSS handling
        // The actual blended color will be applied via inline style
        return 'mixed';
    }
    
    applyBlendedGlow(postCard, reactionTypes) {
        if (reactionTypes.length <= 1) return;
        
        // Calculate blended color
        const blendedColor = this.blendReactionColors(reactionTypes);
        
        // Apply as CSS custom property for dynamic glow
        postCard.style.setProperty('--blended-glow-color', blendedColor);
        postCard.classList.add('blended-glow');
        
        // Update the glow effect with blended color
        const glowElement = postCard.querySelector('::before');
        if (glowElement) {
            postCard.style.boxShadow = `
                0 0 40px ${blendedColor},
                0 0 80px ${blendedColor}80,
                inset 0 0 20px ${blendedColor}20
            `;
        }
    }

    attachProfileEvents() {
        const feedEl = document.getElementById('user-posts-feed');
        const postCountEl = document.getElementById('post-count');
        const friendCountEl = document.getElementById('friend-count');
        
        if (!feedEl || !State.user) return;

        // Load post count
        this.services.data.getUserPosts(State.user.id).then(userPosts => {
            if (postCountEl) postCountEl.innerText = userPosts.length;
            
            // Remove the "My Vibes" heading since it's already in the HTML
            const postsHtml = userPosts.length > 0
                ? userPosts.map(p => Components.post(p)).join('')
                : '<div class="empty-state"><p>No vibes posted yet.</p></div>';
            feedEl.innerHTML = postsHtml;
            this.attachPostReactionEvents();
            this.attachMoodGlowEvents();
        }).catch(() => {
            if (postCountEl) postCountEl.innerText = '0';
            feedEl.innerHTML = '<div class="empty-state"><p>Could not load posts.</p></div>';
        });

        // Load friend count
        if (friendCountEl) {
            this.services.friends.getFriends(State.user.id).then(friends => {
                friendCountEl.innerText = friends.length;
            }).catch(() => {
                friendCountEl.innerText = '0';
            });
        }
    }

    async loadMutualFriends(userId) {
        const container = document.getElementById('mutuals-list');
        const countEl = document.getElementById('mutuals-count');
        
        if (!container || !State.user) return;
        
        try {
            const mutuals = await this.services.friends.getMutualFriends(State.user.id, userId);
            
            if (countEl) {
                countEl.textContent = mutuals.length + ' mutual' + (mutuals.length !== 1 ? 's' : '');
            }
            
            if (mutuals.length === 0) {
                container.innerHTML = '<p class="text-dim" style="padding:20px;text-align:center">No mutual connections yet</p>';
                return;
            }
            
            container.innerHTML = `
                <div class="mutuals-avatars">
                    ${mutuals.slice(0, 5).map(m => `
                        <img src="${m.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + m.id}" 
                             class="mutual-avatar" 
                             alt="${m.name || m.username}"
                             onclick="window.App.navigate('profile', '${m.id}')"
                             title="${m.name || m.username}">
                    `).join('')}
                    ${mutuals.length > 5 ? `
                        <div class="mutual-avatar more" onclick="window.App.showAllMutuals('${userId}')">
                            +${mutuals.length - 5}
                        </div>
                    ` : ''}
                </div>
                <p class="mutuals-names">
                    ${mutuals.slice(0, 3).map(m => m.name || m.username).join(', ')}
                    ${mutuals.length > 3 ? ` and ${mutuals.length - 3} others` : ''}
                </p>
            `;
        } catch (err) {
            console.error('Error loading mutual friends:', err);
            container.innerHTML = '<p class="text-dim" style="padding:20px;text-align:center">Could not load mutual connections</p>';
        }
    }

showAllMutuals(userId) {
        if (!State.user) return;

        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        content.innerHTML = '<div class="modal-header"><h2>Mutual Friends</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><div class="spinner"></div><p style="margin-top:10px">Loading mutual friends...</p></div>';
        modal.classList.remove('hidden');
        this.openModal();
        modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());

        this.loadAllMutuals(userId);
    }

    async loadAllMutuals(userId) {
        const content = document.getElementById('modal-content');
        if (!content) return;

        try {
            const mutuals = await this.services.friends.getMutualFriends(State.user.id, userId);

            if (!mutuals || mutuals.length === 0) {
                content.innerHTML = '<div class="modal-header"><h2>Mutual Friends</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>No mutual friends found.</p></div>';
                return;
            }

            const cardsHTML = mutuals.map(m => {
                const avatar = m.avatar_url || ('https://api.dicebear.com/7.x/avataaars/svg?seed=' + m.id);
                const name = this.escapeHtml(m.name || m.username || 'User');
                const username = this.escapeHtml(m.username || 'user');
                const navClick = `window.App.navigate('profile','${m.id}');window.App.closeModal()`;
                const msgClick = `event.stopPropagation();window.App.startMessage('${m.id}');window.App.closeModal()`;
                return '<div class="friend-card glass-panel" style="display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px">' +
                    '<img src="' + avatar + '" style="width:44px;height:44px;border-radius:50%;object-fit:cover;cursor:pointer" onclick="' + navClick + '" alt="">' +
                    '<div style="flex:1;cursor:pointer" onclick="' + navClick + '">' +
                    '<strong>' + name + '</strong>' +
                    '<p class="text-dim">@' + username + '</p>' +
                    '</div>' +
                    '<button class="btn-primary btn-small" onclick="' + msgClick + '">Message</button>' +
                    '</div>';
            }).join('');

            content.innerHTML =
                '<div class="modal-header"><h2>Mutual Friends (' + mutuals.length + ')</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div>' +
                '<div style="padding:10px 20px 20px;max-height:450px;overflow-y:auto">' +
                cardsHTML +
                '</div>';
        } catch (err) {
            console.error('Error loading mutual friends:', err);
            content.innerHTML = '<div class="modal-header"><h2>Mutual Friends</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>Could not load mutual friends.</p></div>';
        }
    }

    attachSettingsEvents() {
        const saveBtn = document.getElementById('save-settings-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.handleSaveSettings());
        }
        
        // Attach privacy settings events
        const savePrivacyBtn = document.getElementById('save-privacy-btn');
        if (savePrivacyBtn) {
            savePrivacyBtn.addEventListener('click', () => this.savePrivacySettings());
        }
        
        // Load current privacy settings
        this.loadPrivacySettings();
    }

    async loadPrivacySettings() {
        try {
            const settings = await this.services.privacy?.getSettings(State.user.id);
            if (settings) {
                const messagingSelect = document.getElementById('settings-messaging');
                const friendRequestsSelect = document.getElementById('settings-friend-requests');
                const onlineStatusCheckbox = document.getElementById('settings-online-status');
                const readReceiptsCheckbox = document.getElementById('settings-read-receipts');
                const lastSeenCheckbox = document.getElementById('settings-last-seen');
                
                if (messagingSelect) messagingSelect.value = settings.who_can_message || 'everyone';
                if (friendRequestsSelect) friendRequestsSelect.value = settings.who_can_friend_request || 'everyone';
                if (onlineStatusCheckbox) onlineStatusCheckbox.checked = settings.show_online_status !== false;
                if (readReceiptsCheckbox) readReceiptsCheckbox.checked = settings.show_read_receipts !== false;
                if (lastSeenCheckbox) lastSeenCheckbox.checked = settings.show_last_seen !== false;
            }
        } catch (err) {
            console.error('Error loading privacy settings:', err);
        }
    }

    async savePrivacySettings() {
        const messagingSelect = document.getElementById('settings-messaging');
        const friendRequestsSelect = document.getElementById('settings-friend-requests');
        const onlineStatusCheckbox = document.getElementById('settings-online-status');
        const readReceiptsCheckbox = document.getElementById('settings-read-receipts');
        const lastSeenCheckbox = document.getElementById('settings-last-seen');
        
        const settings = {
            who_can_message: messagingSelect?.value || 'everyone',
            who_can_friend_request: friendRequestsSelect?.value || 'everyone',
            show_online_status: onlineStatusCheckbox?.checked ?? true,
            show_read_receipts: readReceiptsCheckbox?.checked ?? true,
            show_last_seen: lastSeenCheckbox?.checked ?? true
        };
        
        try {
            await this.services.privacy?.updateSettings(State.user.id, settings);
            this.showToast('Privacy settings saved successfully');
        } catch (err) {
            console.error('Error saving privacy settings:', err);
            this.showToast('Could not save privacy settings');
        }
    }

    attachSearchEvents() {
        const searchBtn = document.getElementById('search-execute-btn');
        const searchInput = document.getElementById('search-input-main');
        const execute = () => {
            const query = searchInput?.value?.trim();
            if (query) this.executeSearch(query);
        };
        if (searchBtn) searchBtn.addEventListener('click', execute);
        if (searchInput) searchInput.addEventListener('keydown', e => e.key === 'Enter' && execute());
    }

    attachViewEvents() {
        if (State.currentView === 'vibestream') {
            const videos = document.querySelectorAll('.vibe-video-card video');
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => entry.isIntersecting
                    ? entry.target.play().catch(() => {})
                    : entry.target.pause());
            }, { threshold: 0.8 });
            videos.forEach(v => observer.observe(v));
        }
    }

    // --- ACTION HANDLERS ---

    async handleLogin() {
        // Rapid-click guard
        if (this._loginInProgress) return;

        const email = document.getElementById('login-email')?.value?.trim();
        const password = document.getElementById('login-password')?.value;

        if (!email || !password) {
            this.showToast('Please fill in all fields');
            return;
        }

        // Network check
        if (!navigator.onLine) {
            this.showToast('No internet connection. Please check your network. 📵');
            return;
        }

        // Email format validation
        const emailCheck = validateEmail(email);
        if (!emailCheck.valid) {
            this.showToast(emailCheck.error);
            return;
        }

        this._loginInProgress = true;
        const btn = document.querySelector('#login-form-view .login-submit');
        if (btn) { btn.disabled = true; btn.innerHTML = '<span>⏳</span> Connecting...'; }

        try {
            const profile = await this.services.auth.login(email, password);
            State.user = profile;
            // Clear form fields after successful login
            ['login-email', 'login-password'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
            this.showToast(profile.role === 'admin' ? 'Welcome, Admin! 🎉' : 'Welcome to the Pulse! ✨');
            this.transitionToApp();
        } catch (err) {
            const msg = err?.message || 'Something went wrong';
            if (msg.includes('Invalid login')) {
                this.showToast('Invalid email or password. Please try again.');
            } else {
                this.showToast('Login failed: ' + msg);
            }
        } finally {
            this._loginInProgress = false;
            if (btn) { btn.disabled = false; btn.innerHTML = '<span>✨</span> Enter The Pulse'; }
        }
    }

    // --- AUTH FORM TOGGLE ---
    showSignupForm() {
        const loginView = document.getElementById('login-form-view');
        const signupView = document.getElementById('signup-form-view');
        if (loginView) loginView.style.display = 'none';
        if (signupView) signupView.style.display = 'block';
        // Clear fields
        ['signup-name','signup-username','signup-email','signup-password'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    }

    showLoginForm() {
        const loginView = document.getElementById('login-form-view');
        const signupView = document.getElementById('signup-form-view');
        if (loginView) loginView.style.display = 'block';
        if (signupView) signupView.style.display = 'none';
        // Clear login fields
        ['login-email', 'login-password'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    }

    async handleReaction(postId, type, buttonEl, event) {
        if (!State.user) {
            this.showToast('Login to react');
            return;
        }

        const countEl = buttonEl.querySelector('span');
        const current = parseInt(countEl?.innerText || '0');

        // Get click/touch coordinates for animation
        let clickX, clickY;
        if (event) {
            clickX = event.clientX || (event.touches && event.touches[0]?.clientX) || 0;
            clickY = event.clientY || (event.touches && event.touches[0]?.clientY) || 0;
        } else {
            // Fallback to button center if no event
            const rect = buttonEl.getBoundingClientRect();
            clickX = rect.left + rect.width / 2;
            clickY = rect.top + rect.height / 2;
        }

        // Optimistic UI update
        if (countEl) countEl.innerText = current + 1;

        // Debounce rapid clicks
        if (buttonEl.dataset.processing === 'true') return;
        buttonEl.dataset.processing = 'true';

        try {
            // Use the new toggleReaction method from DataService
            const result = await this.services.data.toggleReaction(postId, State.user.id, type);
            
            // Update UI based on result
            if (countEl) {
                if (result.added) {
                    countEl.innerText = current + 1;
                } else {
                    countEl.innerText = Math.max(0, current - 1);
                }
            }

            // Toggle active class on button
            buttonEl.classList.toggle('active', result.added);

            // Trigger enhanced reaction popup with coordinates
            const emojis = { 
                like: '👍', dislike: '👎', gross: '🤢', heat: '🔥', 
                cold: '🥶', wild: '🦁', mindblown: '🤯', respect: '🙏',
                relate: '💯', cap: '🧢', laugh: '😂', admire: '✨' 
            };
            this.triggerReactionPopup(clickX, clickY, emojis[type] || '✨', type);

            // Add haptic feedback on mobile
            if (navigator.vibrate && window.matchMedia('(pointer: coarse)').matches) {
                navigator.vibrate(50);
            }

        } catch (err) {
            console.error('Reaction error:', err);
            if (countEl) countEl.innerText = current; // Revert
            this.showToast('Could not react: ' + err.message);
        } finally {
            // Release debounce after 150ms
            setTimeout(() => {
                buttonEl.dataset.processing = 'false';
            }, 150);
        }
    }

    // FIXED: showCreatePostModal was wired to button but never defined
    showCreatePostModal() {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        content.innerHTML = `
            <div class="modal-header">
                <h2>Create a Vibe</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div class="post-composer">
                <div style="display:flex;gap:12px;align-items:flex-start">
                    <img src="${State.user?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}"
                        style="width:40px;height:40px;border-radius:50%;object-fit:cover" alt="You">
                    <textarea id="post-text-input" placeholder="What's your vibe right now?"
                        style="flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:var(--text-primary);border-radius:12px;padding:12px;min-height:100px;resize:none;font-family:inherit"></textarea>
                </div>
                <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                    <label class="btn-secondary" style="cursor:pointer">
                        📷 Add Image
                        <input type="file" id="post-media-input" accept="image/*,video/*" style="display:none">
                    </label>
                    <span id="post-media-name" class="text-dim" style="font-size:0.8rem"></span>
                    <button class="btn-primary" id="submit-post-btn">Broadcast Vibe ✨</button>
                </div>
            </div>`;

        modal.classList.remove('hidden');
        this.openModal();
        modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());

        document.getElementById('post-media-input')?.addEventListener('change', (e) => {
            const name = e.target.files[0]?.name;
            if (name) document.getElementById('post-media-name').innerText = name;
        });

        document.getElementById('submit-post-btn')?.addEventListener('click', () => this.submitPost());
    }

    // FIXED: showPostMenu was wired in components but never defined
    showPostMenu(postId) {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        // Get post data
        const postCard = document.querySelector(`.post-card[data-id="${postId}"]`);
        const isOwnPost = postCard && postCard.dataset.userId === State.user?.id;
        const isAdmin = State.user?.role === 'admin';

        content.innerHTML = `
            <div class="modal-header">
                <h2>Post Options</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div style="padding:20px;display:flex;flex-direction:column;gap:12px">
                ${isOwnPost ? `
                    <button class="btn-primary" onclick="window.App.editPost('${postId}')">✏️ Edit Post</button>
                    <button class="btn-danger" onclick="window.App.deletePost('${postId}')">🗑️ Delete Post</button>
                ` : ''}
                ${isAdmin ? `
                    <button class="btn-warning" onclick="window.App.handleDeletePost('${postId}')">🗑️ Admin: Delete Post</button>
                    <button class="btn-secondary" onclick="window.App.handleBanUser('${postId}')">🚫 Admin: Ban User</button>
                ` : ''}
                ${!isOwnPost && !isAdmin ? `
                    <button class="btn-secondary" onclick="window.App.reportPost('${postId}')">🚩 Report Post</button>
                ` : ''}
            </div>
        `;
        modal.classList.remove('hidden');
        modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());
    }

    async editPost(postId) {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        try {
            // Get post data
            const post = await this.services.data.getPostById(postId);
            if (!post) {
                this.showToast('Post not found');
                return;
            }

            content.innerHTML = `
                <div class="modal-header">
                    <h2>Edit Your Vibe</h2>
                    <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
                </div>
                <div class="post-composer" style="padding:20px">
                    <textarea id="edit-post-text" placeholder="What's your vibe?" style="width:100%;min-height:120px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:12px;padding:12px;color:var(--text-main);font-family:inherit;resize:vertical">${post.text || ''}</textarea>
                    <div style="margin-top:15px;display:flex;justify-content:flex-end;gap:10px">
                        <button class="btn-secondary" onclick="window.App.closeModal()">Cancel</button>
                        <button class="btn-primary" onclick="window.App.savePostEdit('${postId}')">Save Changes</button>
                    </div>
                </div>
            `;
        } catch (err) {
            console.error('Error loading post for edit:', err);
            this.showToast('Could not load post');
        }
    }

    async savePostEdit(postId) {
        const textEl = document.getElementById('edit-post-text');
        const text = textEl?.value?.trim();

        if (!text) {
            this.showToast('Post cannot be empty');
            return;
        }

        try {
            await this.services.data.updatePost(postId, { text });
            this.showToast('Post updated! ✨');
            this.closeModal();
            // Refresh current view
            if (State.currentView === 'home') {
                this.renderView('home', false);
            } else if (State.currentView === 'profile') {
                this.renderView('profile', false);
            }
        } catch (err) {
            console.error('Error updating post:', err);
            this.showToast('Could not update post: ' + err.message);
        }
    }

    async deletePost(postId) {
        if (!confirm('Are you sure you want to delete this post?')) return;

        try {
            await this.services.data.deletePost(postId);
            this.showToast('Post deleted');
            this.closeModal();
            // Refresh current view
            if (State.currentView === 'home') {
                this.renderView('home', false);
            } else if (State.currentView === 'profile') {
                this.renderView('profile', false);
            }
        } catch (err) {
            console.error('Error deleting post:', err);
            this.showToast('Could not delete post');
        }
    }

    // Show comments modal
    showCommentModal(postId) {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        // Show loading first
        content.innerHTML = Components.commentsModal(postId, []);
        modal.classList.remove('hidden');
        this.openModal();
        modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());

        // Load comments
        this.loadComments(postId);
    }

    async loadComments(postId) {
        const listEl = document.getElementById('comments-list');
        if (!listEl) return;

        // Store postId for reply functionality
        listEl.dataset.postId = postId;

        try {
            const comments = await this.services.data.getComments(postId);
            
            // Format comments for display
            const formattedComments = comments.map(c => ({
                id: c.id,
                userId: c.user_id,
                postId: c.post_id,
                content: c.text,
                audioUrl: c.audio_url,
                displayName: c.users?.name || c.username || 'User',
                avatar: c.users?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + c.user_id,
                timestamp: this.services.data.formatTimestamp(c.created_at),
                reactions: c.reactions || {},
                replies: c.replies || []
            }));

            listEl.innerHTML = formattedComments.length > 0
                ? formattedComments.map(c => Components.comment(c)).join('')
                : '<p class="empty-comments">No responses yet. Be the first!</p>';
        } catch (err) {
            console.error('Error loading comments:', err);
            listEl.innerHTML = '<p class="empty-comments">Could not load comments.</p>';
        }
    }

    startCommentAudioRecording(postId) {
        this.showToast('Audio recording coming soon! 🎤');
    }

    startCommentVideoRecording(postId) {
        this.showToast('Video recording coming soon! 📹');
    }

    async submitComment(postId, parentId = null) {
        const textEl = document.getElementById('comment-text');
        const audioEl = document.getElementById('comment-audio');
        const videoEl = document.getElementById('comment-video');
        const text = textEl?.value?.trim();
        const audioFile = audioEl?.files[0];
        const videoFile = videoEl?.files[0];

        if (!text && !audioFile && !videoFile) {
            this.showToast('Add a message, audio, or video!');
            return;
        }

        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }

        try {
            const mediaFile = audioFile || videoFile;
            await this.services.data.addComment(postId, State.user.id, text || '', mediaFile || null, parentId);
            this.showToast(parentId ? 'Reply added! ✨' : 'Response added! ✨');
            this.loadComments(postId);
            textEl.value = '';
            if (audioEl) audioEl.value = '';
            if (videoEl) videoEl.value = '';
            
            // Clear reply context if it exists
            const replyContext = document.getElementById('reply-context');
            if (replyContext) replyContext.remove();
        } catch (err) {
            console.error('Error adding comment:', err);
            this.showToast('Could not add response: ' + err.message);
        }
    }

    showReplyModal(commentId) {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        // Get current post ID from the modal
        const commentsList = document.getElementById('comments-list');
        const postId = commentsList?.dataset?.postId;
        if (!postId) {
            this.showToast('Could not find post');
            return;
        }

        // Add reply context to the input area
        const inputArea = document.querySelector('.comment-input-area');
        if (inputArea) {
            // Remove any existing reply context
            const existingContext = document.getElementById('reply-context');
            if (existingContext) existingContext.remove();
            
            // Add reply indicator
            const replyContext = document.createElement('div');
            replyContext.id = 'reply-context';
            replyContext.style.cssText = 'padding: 8px 12px; background: rgba(157, 80, 187, 0.2); border-radius: 8px; margin-bottom: 10px; font-size: 0.85rem; color: var(--text-dim); display: flex; justify-content: space-between; align-items: center;';
            replyContext.innerHTML = `
                <span>Replying to comment...</span>
                <button onclick="window.App.cancelReply()" style="background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.2rem;">✕</button>
            `;
            inputArea.insertBefore(replyContext, inputArea.firstChild);
            
            // Update submit button to handle reply
            const submitBtn = inputArea.querySelector('button[onclick^="window.App.submitComment"]');
            if (submitBtn) {
                submitBtn.onclick = () => window.App.submitComment(postId, commentId);
            }
        }
        
        // Focus on text input
        const textInput = document.getElementById('comment-text');
        if (textInput) textInput.focus();
    }

    cancelReply() {
        const replyContext = document.getElementById('reply-context');
        if (replyContext) replyContext.remove();
        
        // Reset submit button
        const submitBtn = document.querySelector('.comment-input-area button[onclick^="window.App.submitComment"]');
        if (submitBtn) {
            const commentsList = document.getElementById('comments-list');
            const postId = commentsList?.dataset?.postId;
            if (postId) {
                submitBtn.onclick = () => window.App.submitComment(postId);
            }
        }
    }

    closeModal() {
        const modal = document.getElementById('modal-container');
        if (modal) {
            modal.classList.add('hidden');
            State.modalOpen = false;
        }
    }

    openModal() {
        State.modalOpen = true;
        // Push a history state so back button can close the modal
        history.pushState({ modal: true, view: State.currentView }, '', `#${State.currentView}`);
    }

    toggleMobileMenu() {
        const sidebar = document.getElementById('mobile-sidebar');
        const hamburgerBtn = document.getElementById('hamburger-menu-btn');
        
        if (!sidebar) return;
        
        const isHidden = sidebar.classList.contains('hidden');
        
        if (isHidden) {
            sidebar.classList.remove('hidden');
            hamburgerBtn?.classList.add('active');
            // Prevent body scroll when menu is open
            document.body.style.overflow = 'hidden';
            // Update sidebar user profile
            this.updateSidebarUserProfile();
            // Update active tab
            this.updateSidebarActiveTab();
        } else {
            sidebar.classList.add('hidden');
            hamburgerBtn?.classList.remove('active');
            // Restore body scroll
            document.body.style.overflow = '';
        }
    }
    
    async updateSidebarUserProfile() {
        if (!State.user) return;
        
        try {
            // Update avatar
            const avatarEl = document.getElementById('sidebar-user-avatar');
            if (avatarEl) {
                avatarEl.src = State.user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${State.user.id}`;
            }
            
            // Update name and handle
            const nameEl = document.getElementById('sidebar-user-name');
            const handleEl = document.getElementById('sidebar-user-handle');
            if (nameEl) nameEl.textContent = State.user.name || State.user.username || 'User';
            if (handleEl) handleEl.textContent = `@${State.user.username || 'user'}`;
            
            // Update stats
            const postsEl = document.getElementById('sidebar-posts-count');
            const connectionsEl = document.getElementById('sidebar-connections-count');
            
            if (postsEl) {
                const postCount = await this.services.data.getUserPostCount(State.user.id);
                postsEl.textContent = `${postCount} posts`;
            }
            
            if (connectionsEl) {
                const friendCount = await this.services.friends.getFriendsCount(State.user.id);
                connectionsEl.textContent = `${friendCount} connections`;
            }
            
            // Update vibe aura
            const auraEl = document.getElementById('sidebar-user-aura');
            if (auraEl) {
                const userVibe = await this.calculateUserVibe(State.user.id);
                auraEl.className = `sidebar-user-aura ${userVibe.type}`;
            }
            
            // Show/hide admin link based on user role
            const adminLink = document.getElementById('sidebar-admin-link');
            if (adminLink) {
                adminLink.style.display = State.user.role === 'admin' ? 'flex' : 'none';
            }
            
            // Add click handler to navigate to profile
            const profileSection = document.getElementById('sidebar-user-profile');
            if (profileSection) {
                profileSection.onclick = () => {
                    this.navigate('profile', userId);
                    this.toggleMobileMenu();
                };
            }
        } catch (err) {
            console.error('Error updating sidebar profile:', err);
        }
    }
    
    updateSidebarActiveTab() {
        const currentView = State.currentView;
        document.querySelectorAll('.sidebar-link').forEach(link => {
            const linkView = link.dataset.view;
            if (linkView === currentView) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    async submitPost() {
        const textEl = document.getElementById('post-text-input');
        const mediaEl = document.getElementById('post-media-input');
        const text = textEl?.value?.trim();
        const mediaFile = mediaEl?.files[0];

        if (!text && !mediaFile) {
            this.showToast('Add some content to your vibe!');
            return;
        }
        if (!State.user) {
            this.showToast('Please log in first.');
            return;
        }

        let processedMediaFile = mediaFile;
        
        // Validate and compress video (30 seconds max)
        if (mediaFile && mediaFile.type.startsWith('video/')) {
            const isValidDuration = await this.validateVideoDuration(mediaFile, 30);
            if (!isValidDuration) {
                this.showToast('Video must be 30 seconds or less ⏱️');
                return;
            }
            
            // Compress video if larger than 10MB
            if (mediaFile.size > 10 * 1024 * 1024) {
                try {
                    this.showToast('Optimizing video...');
                    processedMediaFile = await this.compressVideo(mediaFile, 30, 720, 720);
                    this.showToast(`Compressed from ${(mediaFile.size / 1024 / 1024).toFixed(1)}MB to ${(processedMediaFile.size / 1024 / 1024).toFixed(1)}MB`);
                } catch (compressErr) {
                    console.error('Video compression failed:', compressErr);
                    this.showToast('Using original video (compression failed)');
                    processedMediaFile = mediaFile;
                }
            }
        }

        const submitBtn = document.getElementById('submit-post-btn');
        if (submitBtn) submitBtn.disabled = true;
        this.showToast('Broadcasting vibe...');

        try {
            await this.services.data.addPost({
                userId: State.user.id,
                handle: State.user.username,
                content: text || '',
                mediaFile: processedMediaFile || null,
                tags: []
            });

            this.closeModal();
            this.showToast('Vibe broadcast! ✨');
            
            // Reload the current view to show the new post
            this.renderView(State.currentView);
        } catch (err) {
            console.error('Post submission error:', err);
            this.showToast('Post failed: ' + (err.message || 'Please try again'));
            if (submitBtn) submitBtn.disabled = false;
        }
    }

    validateVideoDuration(file, maxSeconds) {
        return new Promise((resolve) => {
            const video = document.createElement('video');
            video.preload = 'metadata';
            
            video.onloadedmetadata = () => {
                window.URL.revokeObjectURL(video.src);
                resolve(video.duration <= maxSeconds);
            };
            
            video.onerror = () => {
                resolve(false);
            };
            
            video.src = window.URL.createObjectURL(file);
        });
    }

    // Client-side video compression and trimming
    async compressVideo(file, maxDuration = 30, maxWidth = 720, maxHeight = 720) {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            video.onloadedmetadata = () => {
                // Calculate dimensions maintaining aspect ratio
                let width = video.videoWidth;
                let height = video.videoHeight;
                
                if (width > maxWidth || height > maxHeight) {
                    const aspectRatio = width / height;
                    if (width > height) {
                        width = maxWidth;
                        height = Math.round(maxWidth / aspectRatio);
                    } else {
                        height = maxHeight;
                        width = Math.round(maxHeight * aspectRatio);
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // Determine actual duration to process
                const duration = Math.min(video.duration, maxDuration);
                const fps = 24; // Target FPS
                const totalFrames = Math.floor(duration * fps);
                
                // Create MediaRecorder for output
                const stream = canvas.captureStream(fps);
                const mediaRecorder = new MediaRecorder(stream, {
                    mimeType: 'video/webm;codecs=vp9',
                    videoBitsPerSecond: 2500000 // 2.5 Mbps
                });
                
                const chunks = [];
                mediaRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) chunks.push(e.data);
                };
                
                mediaRecorder.onstop = () => {
                    const blob = new Blob(chunks, { type: 'video/webm' });
                    const compressedFile = new File([blob], `compressed_${file.name.replace(/\.[^/.]+$/, '')}.webm`, {
                        type: 'video/webm'
                    });
                    resolve(compressedFile);
                };
                
                mediaRecorder.onerror = (err) => {
                    reject(new Error('Video compression failed: ' + err.message));
                };
                
                // Start recording
                mediaRecorder.start(100);
                
                let frameCount = 0;
                const frameInterval = 1000 / fps;
                
                const drawFrame = () => {
                    if (frameCount >= totalFrames || video.currentTime >= duration) {
                        mediaRecorder.stop();
                        return;
                    }
                    
                    // Draw current frame
                    ctx.drawImage(video, 0, 0, width, height);
                    
                    // Advance video
                    frameCount++;
                    video.currentTime = frameCount / fps;
                    
                    requestAnimationFrame(drawFrame);
                };
                
                video.play();
                drawFrame();
            };
            
            video.onerror = () => {
                reject(new Error('Could not load video for compression'));
            };
            
            video.src = window.URL.createObjectURL(file);
        });
    }

    async executeSearch(query) {
        const resultsEl = document.getElementById('search-results');
        if (!resultsEl) return;
        resultsEl.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';

        try {
            // Search posts
            const posts = await this.services.data.getPosts();
            const matchedPosts = posts.filter(p =>
                p.content?.toLowerCase().includes(query.toLowerCase()) ||
                p.handle?.toLowerCase().includes(query.toLowerCase()) ||
                p.displayName?.toLowerCase().includes(query.toLowerCase())
            );

            // Search users
            const matchedUsers = await this.services.data.searchUsers(query);

            let html = '';
            
            // Users section
            if (matchedUsers.length > 0) {
                html += `<div class="section-title">Users</div>`;
                html += matchedUsers.map(u => `
                    <div class="post-card glass-panel" style="display:flex;align-items:center;gap:12px;cursor:pointer" onclick="window.App.navigate('profile', '${u.id}')">
                        <img src="${u.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + u.id}" 
                            style="width:48px;height:48px;border-radius:50%">
                        <div>
                            <strong>${u.name || u.username}</strong>
                            <p class="text-dim">@${u.username}</p>
                        </div>
                    </div>
                `).join('');
            }

            // Posts section
            if (matchedPosts.length > 0) {
                html += `<p class="text-dim" style="margin:20px 0 10px">${matchedPosts.length} post(s) for "${query}"</p>`;
                html += matchedPosts.map(p => Components.post(p)).join('');
            }

            if (!html) {
                html = `<div class="empty-state"><p>No vibes found for "${query}".</p></div>`;
            }

            resultsEl.innerHTML = html;
            this.attachPostReactionEvents();
            this.attachMoodGlowEvents();
        } catch (err) {
            resultsEl.innerHTML = `<div class="error-view"><p>Search failed: ${err.message}</p></div>`;
        }
    }

    async handleSaveSettings() {
        const name = document.getElementById('settings-name')?.value?.trim();
        const username = document.getElementById('settings-username')?.value?.trim();
        const bio = document.getElementById('settings-bio')?.value?.trim();
        const banner_url = document.getElementById('settings-banner')?.value?.trim();
        const background_url = document.getElementById('settings-background')?.value?.trim();
        const music_url = document.getElementById('settings-music')?.value?.trim();

        if (!State.user) return;

        try {
            const updates = { name, username, bio };
            if (banner_url) updates.banner_url = banner_url;
            if (background_url) updates.background_url = background_url;
            if (music_url) updates.music_url = music_url;

            const updated = await this.services.data.updateProfile(State.user.id, updates);

            State.user.name = updated.name;
            State.user.username = updated.username;
            State.user.bio = updated.bio;
            State.user.banner_url = updated.banner_url;
            State.user.background_url = updated.background_url;
            State.user.music_url = updated.music_url;

            this.showToast('Profile updated ✨');
            this.navigate('profile', userId);
        } catch (err) {
            this.showToast('Update failed: ' + err.message);
        }
    }

    async handleAccountMerge() {
        const legacyEmail = document.getElementById('merge-legacy-email')?.value;
        const targetUsername = document.getElementById('merge-target-username')?.value;

        if (!legacyEmail || !targetUsername) {
            this.showToast('Please provide both legacy email and target username');
            return;
        }

        this.showToast('Initiating Neural Link...');
        const result = await this.services.admin.mergeAdminData(legacyEmail, targetUsername);

        if (result.success) {
            this.showToast('Neural identities successfully merged! ✨');
            this.renderView('admin');
        } else {
            this.showToast('Merge failed: ' + result.error);
        }
    }

    async handleBanUser(userId) {
        if (!confirm('Are you sure you want to ban this user?')) return;
        const result = await this.services.admin.banUser(userId);
        if (!result.error) {
            this.showToast('User has been banned from the ecosystem.');
            this.renderView(State.currentView);
        } else {
            this.showToast('Ban failed: ' + result.error.message);
        }
    }

    async handleDeletePost(postId) {
        if (!confirm('Are you sure you want to delete this post?')) return;
        
        try {
            const result = await this.services.admin.deletePost(postId);
            console.log('Admin delete result:', result);
            this.showToast('Vibe removed from the Pulse.');
            this.renderView(State.currentView);
        } catch (error) {
            console.error('Admin delete post failed:', error);
            this.showToast('Delete failed: ' + (error.message || 'Unknown error'));
        }
    }

    showToast(msg) {
        const toast = document.createElement('div');
        toast.className = 'glass-panel animate-fade';
        toast.style.cssText = 'position:fixed;bottom:20px;right:20px;padding:15px 25px;border-color:var(--primary-orange);z-index:9999;max-width:300px;word-wrap:break-word;pointer-events:none';
        toast.innerText = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    triggerReactionPopup(x, y, emoji, type) {
        const label = this.getReactionLabel(type);
        const color = this.getReactionColor(type);
        
        // STAGE 1: Full-screen dramatic emoji burst (0-900ms)
        this.showStageOneAnimation(emoji, type, color);
        
        // STAGE 2: Emoji + label float up (starts at 150ms, smooth overlap)
        setTimeout(() => {
            this.showStageTwoAnimation(emoji, label, type, color, x, y);
        }, 150);
        
        // Track reaction for energy build effect
        this.trackReactionForEnergyBuild(type);
        
        // Play sound effect if available
        if (window.App?.playSound) {
            window.App.playSound('reaction');
        }
    }
    
    showStageOneAnimation(emoji, type, color) {
        const label = this.getReactionLabel(type);
        const stageOne = document.createElement('div');
        stageOne.className = `reaction-stage-one ${type}`;
        stageOne.innerHTML = `
            <div class="stage-one-glow-ring" style="color: ${color}"></div>
            <div class="stage-one-emoji">${emoji}</div>
            <div class="stage-one-label" style="color: ${color}">${label}</div>
        `;
        
        // Apply unique animation based on reaction type
        const animationClass = this.getReactionAnimationClass(type);
        stageOne.querySelector('.stage-one-emoji').classList.add(animationClass);
        
        document.body.appendChild(stageOne);
        
        // Remove after animation completes (900ms)
        setTimeout(() => {
            stageOne.remove();
        }, 900);
    }
    
    showStageTwoAnimation(emoji, label, type, color, x, y) {
        const stageTwo = document.createElement('div');
        stageTwo.className = `reaction-stage-two ${type}`;
        stageTwo.innerHTML = `
            <div class="stage-two-content" style="color: ${color}">
                <div class="stage-two-emoji">${emoji}</div>
                <div class="stage-two-label">${label}</div>
            </div>
        `;
        
        // Position near tap location but ensure it's on screen
        const posX = Math.min(Math.max(x - 70, 20), window.innerWidth - 160);
        const posY = Math.max(y - 90, 100);
        
        stageTwo.style.left = `${posX}px`;
        stageTwo.style.top = `${posY}px`;
        
        document.body.appendChild(stageTwo);
        
        // Remove after animation (1100ms)
        setTimeout(() => {
            stageTwo.remove();
        }, 1100);
    }
    
    getReactionLabel(type) {
        const labels = {
            like: 'Like',
            dislike: 'Dislike',
            gross: 'Gross',
            heat: 'Heat',
            cold: 'Cold',
            wild: 'Wild',
            mindblown: 'Mind Blown',
            respect: 'Respect',
            relate: 'Relate',
            cap: 'Cap',
            laugh: 'Laugh',
            admire: 'Admire'
        };
        return labels[type] || type;
    }
    
    getReactionColor(type) {
        const colors = {
            like: '#3b82f6',
            dislike: '#ef4444',
            gross: '#22c55e',
            heat: '#f97316',
            cold: '#06b6d4',
            wild: '#a855f7',
            mindblown: '#8b5cf6',
            respect: '#eab308',
            relate: '#14b8a6',
            cap: '#dc2626',
            laugh: '#facc15',
            admire: '#ec4899'
        };
        return colors[type] || '#9d50bb';
    }
    
    getReactionAnimationClass(type) {
        // Each reaction type gets a unique animation personality
        const animations = {
            like: 'anim-like',
            dislike: 'anim-dislike',
            gross: 'anim-gross',
            heat: 'anim-heat',
            cold: 'anim-cold',
            wild: 'anim-wild',
            mindblown: 'anim-mindblown',
            respect: 'anim-respect',
            relate: 'anim-relate',
            cap: 'anim-cap',
            laugh: 'anim-laugh',
            admire: 'anim-admire'
        };
        return animations[type] || 'anim-default';
    }
    
    // Dynamic color blending for multi-reactions
    blendReactionColors(reactionTypes) {
        const colors = {
            like: [59, 130, 246],
            dislike: [239, 68, 68],
            gross: [34, 197, 94],
            heat: [249, 115, 22],
            cold: [6, 182, 212],
            wild: [168, 85, 247],
            mindblown: [139, 92, 246],
            respect: [234, 179, 8],
            relate: [20, 184, 166],
            cap: [220, 38, 38],
            laugh: [250, 204, 21],
            admire: [236, 72, 153]
        };
        
        if (reactionTypes.length === 0) return '#9d50bb';
        if (reactionTypes.length === 1) return this.getReactionColor(reactionTypes[0]);
        
        let r = 0, g = 0, b = 0;
        reactionTypes.forEach(type => {
            const [cr, cg, cb] = colors[type] || [157, 80, 187];
            r += cr;
            g += cg;
            b += cb;
        });
        
        return `rgb(${Math.round(r / reactionTypes.length)}, ${Math.round(g / reactionTypes.length)}, ${Math.round(b / reactionTypes.length)})`;
    }
    
    // Energy build effect for rapid reactions
    trackReactionForEnergyBuild(type) {
        const now = Date.now();
        
        // Initialize tracking if not exists
        if (!this.reactionTracker) {
            this.reactionTracker = {};
        }
        
        // Add this reaction
        if (!this.reactionTracker[type]) {
            this.reactionTracker[type] = [];
        }
        this.reactionTracker[type].push(now);
        
        // Clean up old reactions (older than 5 seconds)
        Object.keys(this.reactionTracker).forEach(key => {
            this.reactionTracker[key] = this.reactionTracker[key].filter(time => now - time < 5000);
        });
        
        // Calculate total recent reactions
        const totalRecent = Object.values(this.reactionTracker).flat().length;
        
        // Trigger energy build if threshold reached
        if (totalRecent >= 3) {
            this.triggerEnergyBuild(totalRecent);
        }
    }
    
    triggerEnergyBuild(intensity) {
        // Find the currently glowing post
        const glowingPost = document.querySelector('.post-card.active-glow');
        if (!glowingPost) return;
        
        // Add energy build classes
        glowingPost.classList.add('energy-build');
        
        // Show trending badge if high intensity
        if (intensity >= 5) {
            this.showTrendingBadge(glowingPost);
        }
        
        // Remove energy build after 10 seconds
        setTimeout(() => {
            glowingPost.classList.remove('energy-build');
        }, 10000);
    }
    
    showTrendingBadge(postElement) {
        // Check if badge already exists
        if (postElement.querySelector('.trending-badge')) return;
        
        const badge = document.createElement('div');
        badge.className = 'trending-badge';
        badge.innerHTML = '🔥 TRENDING';
        
        // Insert at top of post
        const header = postElement.querySelector('.post-header');
        if (header) {
            header.insertBefore(badge, header.firstChild);
        }
        
        // Remove badge after 10 seconds
        setTimeout(() => {
            badge.remove();
        }, 10000);
    }

    // --- DEBATE ROOM FUNCTIONS ---
    async showDebateModal(postId) {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        try {
            // Check if debate already exists for this post
            const debate = await this.services.debates.getDebateRoom(postId);
            
            content.innerHTML = Components.debateModal(postId, debate);
            modal.classList.remove('hidden');
            this.openModal();
            modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());

            if (debate) {
                await this.loadDebateContent(debate);
            }
        } catch (err) {
            console.error('Error loading debate:', err);
            this.showToast('Could not load debate');
        }
    }

    async openDebateRoom(debateId) {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        try {
            const debate = await this.services.debates.getDebateRoomById(debateId);
            if (!debate) {
                this.showToast('Debate not found');
                return;
            }

            content.innerHTML = Components.debateModal(debate.post_id, debate);
            modal.classList.remove('hidden');
            this.openModal();
            modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());

            await this.loadDebateContent(debate);
        } catch (err) {
            console.error('Error opening debate room:', err);
            this.showToast('Could not open debate');
        }
    }

    async createDebateRoom(postId) {
        const titleEl = document.getElementById('debate-title');
        const descEl = document.getElementById('debate-description');
        const sideAEl = document.getElementById('debate-side-a');
        const sideBEl = document.getElementById('debate-side-b');

        const title = titleEl?.value?.trim();
        const description = descEl?.value?.trim();
        const sideALabel = sideAEl?.value?.trim() || 'Side A';
        const sideBLabel = sideBEl?.value?.trim() || 'Side B';

        if (!title) {
            this.showToast('Please enter a debate topic');
            return;
        }

        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }

        try {
            const debate = await this.services.debates.createDebateRoom(
                postId, title, description, sideALabel, sideBLabel, State.user.id
            );
            this.showToast('Debate created! 🎉');
            this.closeModal();
            // Refresh post to show debate button
            this.renderView('home', false);
        } catch (err) {
            console.error('Error creating debate:', err);
            this.showToast('Could not create debate: ' + err.message);
        }
    }

    async loadDebateContent(debate) {
        const contentEl = document.getElementById('debate-content');
        if (!contentEl) return;

        try {
            // Get debate stats
            const stats = await this.services.debates.getDebateStats(debate.id);
            
            // Get user's side if they've joined
            let userSide = null;
            if (State.user) {
                const participants = await this.services.debates.getDebateParticipants(debate.id);
                const userParticipant = participants.find(p => p.user_id === State.user.id);
                userSide = userParticipant?.side;
            }

            // Get comments for each side
            const sideAComments = await this.services.debates.getDebateComments(debate.id, 'a');
            const sideBComments = await this.services.debates.getDebateComments(debate.id, 'b');
            const allCommentIds = [...sideAComments, ...sideBComments].map(c => c.id);
            const voteMap = await this.services.debates.getDebateCommentVoteCounts(allCommentIds);

            contentEl.innerHTML = `
                <div data-debate-id="${debate.id}">
                ${Components.debateRoom(debate, stats, userSide)}
                ${userSide ? `
                    <div class="debate-comments-container">
                        <div class="debate-side-column">
                            <h4 style="color: #60a5fa; margin-bottom: 10px;">${debate.side_a_label}</h4>
                            ${Components.debateComments(sideAComments, 'a', voteMap)}
                        </div>
                        <div class="debate-side-column">
                            <h4 style="color: #f87171; margin-bottom: 10px;">${debate.side_b_label}</h4>
                            ${Components.debateComments(sideBComments, 'b', voteMap)}
                        </div>
                    </div>
                    <div class="debate-input-area" style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 12px;">
                        <textarea id="debate-comment-text" placeholder="Add your argument..." rows="2" 
                                  style="width: 100%; padding: 12px; background: rgba(255,255,255,0.05); border: 1px solid var(--border-light); border-radius: 8px; color: var(--text-main); resize: vertical;"></textarea>
                        <button class="btn-primary" style="margin-top: 10px; width: 100%;" 
                                onclick="window.App.addDebateComment('${debate.id}', '${debate.post_id}')">Post Argument</button>
                    </div>
                ` : ''}
                </div>
            `;
        } catch (err) {
            console.error('Error loading debate content:', err);
            contentEl.innerHTML = '<p class="error">Could not load debate content</p>';
        }
    }

    async joinDebateSide(debateId, side) {
        if (!State.user) {
            this.showToast('Please log in to join the debate');
            return;
        }

        try {
            await this.services.debates.joinDebateSide(debateId, State.user.id, side);
            this.showToast(`Joined ${side === 'a' ? 'Side A' : 'Side B'}! 🎉`);
            // Reload debate content
            const debate = await this.services.debates.getDebateRoomById(debateId);
            if (debate) {
                await this.loadDebateContent(debate);
            }
        } catch (err) {
            console.error('Error joining debate:', err);
            this.showToast('Could not join debate: ' + err.message);
        }
    }

    async switchDebateSide(debateId) {
        // Get current side and switch
        if (!State.user) return;
        
        try {
            const participants = await this.services.debates.getDebateParticipants(debateId);
            const userParticipant = participants.find(p => p.user_id === State.user.id);
            const currentSide = userParticipant?.side;
            const newSide = currentSide === 'a' ? 'b' : 'a';
            
            await this.services.debates.joinDebateSide(debateId, State.user.id, newSide);
            this.showToast(`Switched to ${newSide === 'a' ? 'Side A' : 'Side B'}! 🔄`);
            
            // Reload debate
            const debate = await this.services.debates.getDebateRoomById(debateId);
            if (debate) {
                await this.loadDebateContent(debate);
            }
        } catch (err) {
            console.error('Error switching side:', err);
            this.showToast('Could not switch side');
        }
    }

    async addDebateComment(debateId, postId) {
        const textEl = document.getElementById('debate-comment-text');
        const text = textEl?.value?.trim();

        if (!text) {
            this.showToast('Please enter your argument');
            return;
        }

        if (!State.user) {
            this.showToast('Please log in first');
            return;
        }

        try {
            // Get user's side
            const participants = await this.services.debates.getDebateParticipants(debateId);
            const userParticipant = participants.find(p => p.user_id === State.user.id);
            
            if (!userParticipant) {
                this.showToast('Please join a side first');
                return;
            }

            await this.services.debates.addDebateComment(debateId, postId, State.user.id, text, userParticipant.side);
            this.showToast('Argument posted! 💬');
            textEl.value = '';
            
            // Reload debate content
            const debate = await this.services.debates.getDebateRoomById(debateId);
            if (debate) {
                await this.loadDebateContent(debate);
            }
        } catch (err) {
            console.error('Error adding debate comment:', err);
            this.showToast('Could not post argument: ' + err.message);
        }
    }

    async closeDebateRoom(debateId) {
        if (!State.user) {
            this.showToast('Log in to manage debates');
            return;
        }

        if (!confirm('Close this debate? It will no longer appear in the active debates list.')) {
            return;
        }

        try {
            await this.services.debates.closeDebateRoom(debateId, State.user.id);
            this.showToast('Debate closed');
            this.closeModal();

            if (State.currentView === 'debate') {
                const container = document.getElementById('view-container');
                if (container) {
                    container.innerHTML = '<div class="loader-view"><div class="spinner"></div></div>';
                    const debates = await this.services.debates.getActiveDebates();
                    container.innerHTML = this.getDebatesListHTML(debates);
                }
            }
        } catch (err) {
            console.error('Error closing debate:', err);
            this.showToast('Could not close debate: ' + err.message);
        }
    }

    async voteDebateComment(commentId, vote) {
        if (!State.user) {
            this.showToast('Log in to vote on arguments');
            return;
        }

        try {
            await this.services.debates.voteDebateComment(commentId, State.user.id, vote);
            this.showToast(vote === 1 ? 'Upvoted!' : 'Downvoted');

            const debateId = document.querySelector('[data-debate-id]')?.dataset?.debateId;
            if (debateId) {
                const debate = await this.services.debates.getDebateRoomById(debateId);
                if (debate) {
                    await this.loadDebateContent(debate);
                }
            }
        } catch (err) {
            console.error('Error voting on debate comment:', err);
            this.showToast('Could not vote: ' + err.message);
        }
    }

    // --- MODULAR COMPOSER ---
    showCreatePostModal() {
        const modal = document.getElementById('modal-container');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;

        // Remember exactly where the user was so a successful post can return
        // them here instead of bouncing them to an error page.
        this.composerOrigin = {
            view: isValidView(State.currentView) ? State.currentView : 'home',
            tab: State.currentHomeTab || 'vibeline',
            viewingUserId: State.viewingUserId || null
        };

        // Restore an unsent draft (e.g. a post that failed while the backend was
        // unreachable) so content is never silently discarded.
        const draft = postDraft.load();

        // Initialize composer
        const composer = new Composer({
            onSubmit: (data) => this.submitPost(data),
            onClose: () => this.closeModal()
        });

        content.innerHTML = composer.render();
        modal.classList.remove('hidden');
        this.openModal();
        
        modal.querySelector('.modal-backdrop')?.addEventListener('click', () => this.closeModal());
        composer.attachEvents();

        // Pre-fill a previously failed draft, if there is one.
        if (draft && draft.draft && draft.draft.text) {
            const textarea = document.getElementById('composer-text');
            if (textarea && !textarea.value) {
                textarea.value = draft.draft.text;
                this.showToast('Restored your unsent draft.');
            }
        }
    }

    async submitPost(data) {
        const { text, mediaFile } = data || {};

        if (!text && !mediaFile) {
            this.showToast('Add some content to your vibe!');
            return;
        }
        if (!State.user) {
            this.showToast('Please log in first.');
            return;
        }

        // Where we must return the user after a successful publish.
        const origin = this.composerOrigin || {
            view: isValidView(State.currentView) ? State.currentView : 'home',
            tab: State.currentHomeTab || 'vibeline',
            viewingUserId: State.viewingUserId || null
        };

        let processedMediaFile = mediaFile;

        // Validate and compress video (30 seconds max)
        if (mediaFile && mediaFile.type.startsWith('video/')) {
            const isValidDuration = await this.validateVideoDuration(mediaFile, 30);
            if (!isValidDuration) {
                this.showToast('Video must be 30 seconds or less ⏱️');
                return;
            }

            // Compress video if larger than 10MB
            if (mediaFile.size > 10 * 1024 * 1024) {
                try {
                    this.showToast('Optimizing video...');
                    processedMediaFile = await this.compressVideo(mediaFile, 30, 720, 720);
                } catch (compressErr) {
                    console.warn('Video compression failed, using original:', compressErr);
                    processedMediaFile = mediaFile;
                }
            }
        }

        const submitBtn = document.getElementById('composer-submit-btn');
        const originalBtnLabel = submitBtn ? submitBtn.textContent : null;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Broadcasting…';
        }

        this.showToast('Broadcasting vibe...');

        try {
            const createdPost = await this.services.data.addPost({
                userId: State.user.id,
                handle: State.user.username,
                content: text || '',
                mediaFile: processedMediaFile || null,
                tags: []
            });

            // Never claim success unless the row came back from Supabase.
            if (!createdPost || !createdPost.id) {
                const unconfirmed = new Error('The server did not confirm this post.');
                unconfirmed.code = 'WRITE_NOT_CONFIRMED';
                throw unconfirmed;
            }

            postDraft.clear();
            this.closeModal();
            this.showToast('Vibe broadcast! ✨');

            // Return the user to where they were (or the feed) and refresh it so
            // the new post shows up immediately — no reload, no error page.
            await this.returnAfterPost(origin);
        } catch (err) {
            console.error('Error posting:', err);
            this.onPostFailure(err, text, submitBtn, originalBtnLabel);
        }
    }

    /**
     * Intelligent post-publish destination.
     *
     * 1. Refresh the page the user came from so the new post appears instantly.
     * 2. Keep the URL in sync with what is actually rendered.
     * 3. Only fall back to the feed/home when the origin is unknown.
     */
    async returnAfterPost(origin = {}) {
        let target = isValidView(origin.view) ? origin.view : null;

        if (!target || target === 'login' || target === 'register' || target === 'start') {
            target = 'home';
        }

        try {
            if (target === 'home') {
                State.currentHomeTab = origin.tab || State.currentHomeTab || 'vibeline';
                await this.renderHomeFeed(State.currentHomeTab);
            } else if (target === 'profile') {
                State.viewingUserId = origin.viewingUserId || State.viewingUserId || null;
                await this.renderView('profile', true);
            } else {
                await this.renderView(target, true);
            }

            // Keep history/URL pointing at the view we actually rendered, without
            // adding an extra entry the user would have to back through.
            const expectedHash = buildHash(
                target,
                target === 'profile' ? State.viewingUserId || null : null
            );
            if (window.location.hash !== expectedHash) {
                history.replaceState({ view: target }, '', expectedHash);
            }

            // Bring the freshly created post into view when one is on screen.
            requestAnimationFrame(() => this.flashNewestPost());
        } catch (err) {
            // The post WAS published — an error here must never look like a
            // failed post or send the user to an error page.
            console.error('[VibeHub] Refresh after publish failed:', err);
            try {
                this.navigate('home');
            } catch (fallbackErr) {
                console.error('[VibeHub] Home fallback failed:', fallbackErr);
            }
        }
    }

    /**
     * Handle a failed publish honestly: keep the modal (and its content) open,
     * persist a draft, and explain what actually happened.
     */
    onPostFailure(err, text, submitBtn, originalBtnLabel) {
        const availability =
            err?.isAvailabilityFailure === true ||
            err?.code === 'WRITE_NOT_CONFIRMED' ||
            isNetworkError(err) ||
            !supabaseStatus.isOnline;

        if (text) {
            postDraft.save({ text: String(text) });
        }

        if (availability) {
            this.showConnectionBanner(
                supabaseStatus.isOnline ? 'reconnecting' : 'unavailable',
                supabaseStatus.snapshot()
            );
            this.showToast('Your vibe was NOT published — the server could not be reached. It is saved as a draft.');
        } else {
            this.showToast('Could not broadcast vibe: ' + (err?.message || 'Please try again'));
        }

        // Leave the composer open with the user's text intact.
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnLabel || 'Broadcast Vibe ✨';
        }
    }

    /** Briefly highlight the newest post so the user sees it landed. */
    flashNewestPost() {
        try {
            const feed = document.getElementById('post-feed') || document.querySelector('.feed-container');
            const firstPost = feed ? feed.querySelector('.post-card') : null;
            if (!firstPost) return;

            firstPost.classList.add('post-freshly-created');
            firstPost.style.transition = 'box-shadow 0.6s ease';
            firstPost.style.boxShadow = '0 0 0 2px rgba(157, 80, 187, 0.8)';
            setTimeout(() => {
                firstPost.style.boxShadow = '';
                firstPost.classList.remove('post-freshly-created');
            }, 2600);
        } catch (err) {
            console.warn('Could not highlight the new post:', err);
        }
    }
}

// Composer Class for modular post creation
class Composer {
    constructor(options = {}) {
        this.mode = 'text'; // text, image, video
        this.mediaFile = null;
        this.mediaPreview = null;
        this.onSubmit = options.onSubmit || (() => {});
        this.onClose = options.onClose || (() => {});
    }

    render() {
        return `
            <div class="modal-header">
                <h2>Create a Vibe</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div class="composer-container">
                <!-- Mode Switcher -->
                <div class="composer-modes">
                    <button class="composer-mode-btn ${this.mode === 'text' ? 'active' : ''}" data-mode="text">
                        <span class="mode-icon">📝</span>
                        <span class="mode-label">Text</span>
                    </button>
                    <button class="composer-mode-btn ${this.mode === 'image' ? 'active' : ''}" data-mode="image">
                        <span class="mode-icon">📷</span>
                        <span class="mode-label">Image</span>
                    </button>
                    <button class="composer-mode-btn ${this.mode === 'video' ? 'active' : ''}" data-mode="video">
                        <span class="mode-icon">🎥</span>
                        <span class="mode-label">Video</span>
                    </button>
                </div>

                <!-- Content Area -->
                <div class="composer-content">
                    <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:15px">
                        <img src="${State.user?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}"
                            style="width:40px;height:40px;border-radius:50%;object-fit:cover" alt="You">
                        <textarea id="composer-text" placeholder="${this.getPlaceholder()}"
                            style="flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:var(--text-primary);border-radius:12px;padding:12px;min-height:100px;resize:none;font-family:inherit"></textarea>
                    </div>

                    <!-- Media Preview Area -->
                    <div id="composer-media-preview" class="media-preview-area" style="display:none">
                        ${this.renderMediaPreview()}
                    </div>

                    <!-- Media Info -->
                    <div id="composer-media-info" class="media-info" style="display:none">
                        <span class="media-name"></span>
                        <button class="remove-media-btn" onclick="window.App.composer.removeMedia()">✕</button>
                    </div>
                </div>

                <!-- Actions -->
                <div class="composer-actions">
                    <input type="file" id="composer-media-input" accept="${this.getAcceptTypes()}" style="display:none">
                    <button class="btn-secondary" id="composer-attach-btn" style="display:${this.mode === 'text' ? 'none' : 'inline-block'}">
                        📎 Attach ${this.mode === 'image' ? 'Image' : 'Video'}
                    </button>
                    <span id="composer-error" class="composer-error"></span>
                    <button class="btn-primary" id="composer-submit-btn">Broadcast Vibe ✨</button>
                </div>
            </div>
        `;
    }

    getPlaceholder() {
        const placeholders = {
            text: "What's your vibe right now?",
            image: "Add a caption to your image...",
            video: "Describe your video..."
        };
        return placeholders[this.mode] || placeholders.text;
    }

    getAcceptTypes() {
        const types = {
            text: '',
            image: 'image/*',
            video: 'video/*'
        };
        return types[this.mode] || '';
    }

    renderMediaPreview() {
        if (!this.mediaFile) return '';
        
        if (this.mode === 'image') {
            return `<img src="${this.mediaPreview}" style="max-width:100%;max-height:300px;border-radius:12px;object-fit:contain" alt="Preview">`;
        } else if (this.mode === 'video') {
            return `
                <video 
                    src="${this.mediaPreview}" 
                    style="max-width:100%;max-height:300px;border-radius:12px" 
                    controls 
                    muted 
                    autoplay
                    playsinline
                ></video>
                <div class="video-info">
                    <span>Duration: ${this.videoDuration || 'Unknown'}</span>
                    <span>Size: ${this.formatFileSize(this.mediaFile.size)}</span>
                </div>
            `;
        }
        return '';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    attachEvents() {
        // Store reference for callbacks
        window.App.composer = this;

        // Mode switcher
        document.querySelectorAll('.composer-mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.switchMode(mode);
            });
        });

        // Media attachment
        const attachBtn = document.getElementById('composer-attach-btn');
        const fileInput = document.getElementById('composer-media-input');
        
        if (attachBtn && fileInput) {
            attachBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }

        // Submit
        const submitBtn = document.getElementById('composer-submit-btn');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submit());
        }
    }

    switchMode(mode) {
        this.mode = mode;
        this.mediaFile = null;
        this.mediaPreview = null;
        
        // Re-render
        const content = document.getElementById('modal-content');
        if (content) {
            content.innerHTML = this.render();
            this.attachEvents();
        }
    }

    async handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        if (this.mode === 'image' && !file.type.startsWith('image/')) {
            this.showError('Please select an image file');
            return;
        }
        if (this.mode === 'video' && !file.type.startsWith('video/')) {
            this.showError('Please select a video file');
            return;
        }

        this.mediaFile = file;

        // Create preview
        const reader = new FileReader();
        reader.onload = (event) => {
            this.mediaPreview = event.target.result;
            
            if (this.mode === 'video') {
                // Get video duration
                const video = document.createElement('video');
                video.preload = 'metadata';
                video.onloadedmetadata = () => {
                    this.videoDuration = Math.round(video.duration) + 's';
                    this.updatePreview();
                };
                video.src = event.target.result;
            } else {
                this.updatePreview();
            }
        };
        reader.readAsDataURL(file);
    }

    updatePreview() {
        const previewArea = document.getElementById('composer-media-preview');
        const mediaInfo = document.getElementById('composer-media-info');
        
        if (previewArea) {
            previewArea.innerHTML = this.renderMediaPreview();
            previewArea.style.display = 'block';
        }
        
        if (mediaInfo) {
            mediaInfo.querySelector('.media-name').textContent = this.mediaFile.name;
            mediaInfo.style.display = 'flex';
        }
    }

    removeMedia() {
        this.mediaFile = null;
        this.mediaPreview = null;
        
        const previewArea = document.getElementById('composer-media-preview');
        const mediaInfo = document.getElementById('composer-media-info');
        const fileInput = document.getElementById('composer-media-input');
        
        if (previewArea) previewArea.style.display = 'none';
        if (mediaInfo) mediaInfo.style.display = 'none';
        if (fileInput) fileInput.value = '';
    }

    showError(message) {
        const errorEl = document.getElementById('composer-error');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
            setTimeout(() => {
                errorEl.style.display = 'none';
            }, 3000);
        }
    }

    submit() {
        const textEl = document.getElementById('composer-text');
        const text = textEl?.value?.trim() || '';

        // Validation
        if (!text && !this.mediaFile) {
            this.showError('Please add some content');
            return;
        }

        if (this.mode !== 'text' && !this.mediaFile) {
            this.showError(`Please attach a ${this.mode}`);
            return;
        }

        // Submit
        this.onSubmit({
            text,
            mediaFile: this.mediaFile,
            mediaType: this.mode
        });
    }
}

// Global App Instance
document.addEventListener('DOMContentLoaded', () => {
    window.App = new VibeApp();
});
