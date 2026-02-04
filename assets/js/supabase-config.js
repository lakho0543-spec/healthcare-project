// Supabase Configuration - FINAL FIXED VERSION
const SUPABASE_URL = 'https://ijpfypfrlopehaucigcz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlqcGZ5cGZybG9wZWhhdWNpZ2N6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5NjM1NjYsImV4cCI6MjA4MzUzOTU2Nn0.yn1oA2_KObVbEEAF8aVzgNVnNKOYmUFh8t5kJH9HFEg';

// Initialize Supabase client
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Store in window for global access
window.supaClient = supabaseClient;

// Smart redirect function - works from ANY page
function smartRedirect(role = 'patient') {
    console.log('Smart redirect called with role:', role);
    
    // Get current URL
    const currentUrl = window.location.href;
    const currentPath = window.location.pathname;
    
    console.log('Current URL:', currentUrl);
    console.log('Current path:', currentPath);
    
    // Check if we're in pages folder or root
    const isInPagesFolder = currentPath.includes('/pages/') || currentUrl.includes('/pages/');
    
    // Build correct redirect path
    let redirectPath = '';
    
    if (isInPagesFolder) {
        // We're already in /pages/ folder
        redirectPath = role === 'doctor' ? 'doctor-dashboard.html' : 'patient-dashboard.html';
    } else {
        // We're in root, need to go to /pages/ folder
        redirectPath = role === 'doctor' ? 'pages/doctor-dashboard.html' : 'pages/patient-dashboard.html';
    }
    
    console.log('Redirecting to:', redirectPath);
    console.log('Full redirect URL:', window.location.origin + '/' + redirectPath);
    
    // Add slight delay for smooth transition
    setTimeout(() => {
        window.location.href = redirectPath;
    }, 800);
}

// Simple auth state listener - ONLY redirects on SIGNED_IN event
supabaseClient.auth.onAuthStateChange((event, session) => {
    console.log('Auth event:', event, 'User:', session?.user?.email || 'None');
    
    // ONLY redirect when user signs in
    if (event === 'SIGNED_IN' && session) {
        console.log('User signed in, checking if redirect is needed...');
        
        const currentPath = window.location.pathname;
        const currentUrl = window.location.href;
        
        // Check if we're on a page that should redirect after login
        const shouldRedirectFromPage = 
            currentPath.includes('login.html') || 
            currentPath.includes('register.html') ||
            currentPath.includes('index.html') ||
            currentPath === '/' ||
            currentPath.endsWith('/');
        
        if (shouldRedirectFromPage) {
            console.log('Redirecting from current page after sign in');
            const role = session.user.user_metadata?.role || 'patient';
            smartRedirect(role);
        } else {
            console.log('Not redirecting - already on dashboard or other page');
        }
    }
    
    // If signed out and on dashboard, go to login
    if (event === 'SIGNED_OUT' && window.location.pathname.includes('dashboard')) {
        console.log('Signed out from dashboard, going to login');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 500);
    }
});

// Utility functions
window.supabaseUtils = {
    async getCurrentUser() {
        const { data: { user }, error } = await supabaseClient.auth.getUser();
        return { user, error };
    },
    
    async getSession() {
        const { data: { session }, error } = await supabaseClient.auth.getSession();
        return { session, error };
    },
    
    async signOut() {
        const { error } = await supabaseClient.auth.signOut();
        if (!error) {
            // Go to homepage after logout
            const currentPath = window.location.pathname;
            if (currentPath.includes('/pages/')) {
                window.location.href = '../index.html';
            } else {
                window.location.href = 'index.html';
            }
        }
        return { error };
    },
    
    // Smart redirect for manual calls
    smartRedirect: function(role) {
        smartRedirect(role);
    }
};

console.log('✅ Supabase configured successfully');