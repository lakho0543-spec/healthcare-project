// Main JavaScript - FINAL VERSION
document.addEventListener('DOMContentLoaded', function() {
    console.log('Healthcare Connect loaded');
    
    // Setup navigation
    setupNavigation();
    
    // Check auth status
    checkAuthStatus();
});

async function checkAuthStatus() {
    try {
        const { session } = await window.supabaseUtils.getSession();
        if (session) {
            console.log('User already logged in');
        }
    } catch (error) {
        console.error('Auth check error:', error);
    }
}

function setupNavigation() {
    // Role selection cards
    const roleCards = document.querySelectorAll('.role-card');
    roleCards.forEach(card => {
        card.addEventListener('click', function() {
            const role = this.classList.contains('patient-role') ? 'patient' : 'doctor';
            localStorage.setItem('selectedRole', role);
            window.location.href = 'pages/register.html';
        });
    });
    
    // Button animations
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
}

// Navigation functions (called from HTML)
function goToLogin() {
    window.location.href = 'pages/login.html';
}

function goToRegister() {
    window.location.href = 'pages/register.html';
}

// Make functions global
window.goToLogin = goToLogin;
window.goToRegister = goToRegister;

console.log('✅ Main.js loaded successfully');