// ============================================
// PATIENT DASHBOARD - ULTRA PREMIUM VERSION
// ============================================

// Global variables
let patientData = null;
let appointments = [];
let notifications = [];

// Wait for Supabase to be ready
function waitForSupabase() {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds
        
        function check() {
            attempts++;
            
            // Check for BOTH possible names
            const supabase = window.supaClient || window.supabaseClient;
            
            if (supabase && supabase.auth) {
                console.log(`✅ Supabase found after ${attempts} attempts`);
                resolve(supabase);
            } else if (attempts < maxAttempts) {
                console.log(`Waiting for Supabase... (${attempts}/${maxAttempts})`);
                setTimeout(check, 100);
            } else {
                reject(new Error('Supabase not available'));
            }
        }
        
        check();
    });
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Patient Dashboard Initializing...');
    
    try {
        // Show loading
        showLoading(true);
        
        // Wait for Supabase
        const supabase = await waitForSupabase();
        window.supabaseClient = supabase; // Set it for other functions
        
        console.log('✅ Supabase ready, checking auth...');
        
        // Check authentication
        const { session, error } = await window.supabaseUtils.getSession();
        
        if (error || !session) {
            console.log('❌ No session found, redirecting to login');
            window.location.href = 'login.html';
            return;
        }
        
        console.log('✅ User authenticated:', session.user.email);
        
        // Load all data
        await loadPatientData(session.user);
        await loadDashboardData();
        
        // Show dashboard
        showLoading(false);
        document.getElementById('dashboardContainer').style.display = 'flex';
        
        // Animate dashboard
        setTimeout(animateDashboard, 100);
        
    } catch (error) {
        console.error('❌ Dashboard initialization failed:', error);
        
        // Show user-friendly error
        if (error.message.includes('Supabase not available')) {
            showError('System is initializing. Please refresh the page.');
        } else {
            showError('Failed to load dashboard. Please try again.');
        }
        
        showLoading(false);
    }
});

// Rest of your patient-dashboard.js continues...

// Check authentication and load data
async function checkAuthAndLoad() {
    try {
        // Show loading
        showLoading(true);
        
        // Check if supabaseUtils exists
        if (!window.supabaseUtils || !window.supabaseClient) {
            console.error('❌ Supabase not initialized');
            showError('System error. Please refresh the page.');
            showLoading(false);
            return;
        }
        
        // Get session
        const { session, error } = await window.supabaseUtils.getSession();
        
        if (error || !session) {
            console.log('❌ No session found, redirecting to login');
            window.location.href = 'login.html';
            return;
        }
        
        console.log('✅ User authenticated:', session.user.email);
        
        // Load all data
        await loadPatientData(session.user);
        await loadDashboardData();
        
        // Show dashboard
        showLoading(false);
        document.getElementById('dashboardContainer').style.display = 'flex';
        
        // Animate dashboard
        setTimeout(animateDashboard, 100);
        
    } catch (error) {
        console.error('❌ Dashboard initialization failed:', error);
        showError('Failed to load dashboard. Please try again.');
        showLoading(false);
    }
}

// Load patient data
async function loadPatientData(authUser) {
    console.log('👤 Loading patient data...');
    
    try {
        // Try to get patient from database
        const { data: patient, error } = await window.supabaseClient
            .from('users')
            .select('*')
            .eq('email', authUser.email)
            .single();
        
        if (error) {
            console.log('⚠️ Patient not found in database, using auth data');
            // Use auth data as fallback
            patientData = {
                full_name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
                email: authUser.email,
                age: authUser.user_metadata?.age || 30,
                gender: authUser.user_metadata?.gender || 'Not specified',
                id: authUser.id
            };
        } else {
            patientData = patient;
        }
        
        // Update UI with patient data
        updatePatientUI();
        
    } catch (error) {
        console.error('❌ Error loading patient data:', error);
        // Use minimal data
        patientData = {
            full_name: authUser.email.split('@')[0],
            email: authUser.email,
            age: 30,
            gender: 'Not specified'
        };
        updatePatientUI();
    }
}

// Update patient UI
function updatePatientUI() {
    if (!patientData) return;
    
    // Update user info
    document.getElementById('userName').textContent = patientData.full_name;
    document.getElementById('patientAge').textContent = `Age: ${patientData.age}`;
    document.getElementById('welcomeMessage').textContent = `Welcome back, ${patientData.full_name.split(' ')[0]}!`;
    document.getElementById('userAgeGender').textContent = `${patientData.age} years, ${patientData.gender}`;
    
    // Update age recommendations
    updateAgeRecommendations(patientData.age);
}

// Update age recommendations
function updateAgeRecommendations(age) {
    const recommendationElement = document.getElementById('ageRecommendation');
    const specializationsElement = document.getElementById('recommendedSpecializations');
    
    let recommendation = '';
    let specializations = [];
    
    if (age < 18) {
        recommendation = `As a ${age}-year-old, we recommend pediatric specialists for comprehensive child healthcare.`;
        specializations = ['Pediatrics', 'Child Psychology', 'Pediatric Dentistry'];
    } else if (age >= 18 && age < 30) {
        recommendation = `As a young adult (${age} years), consider regular check-ups and preventive care.`;
        specializations = ['General Medicine', 'Dermatology', 'Nutrition'];
    } else if (age >= 30 && age < 50) {
        recommendation = `At ${age} years, regular health screenings and specialist consultations are important.`;
        specializations = ['Internal Medicine', 'Gynecology', 'Cardiology'];
    } else if (age >= 50 && age < 65) {
        recommendation = `As you're ${age} years old, regular monitoring and age-appropriate screenings are crucial.`;
        specializations = ['Geriatrics', 'Cardiology', 'Orthopedics'];
    } else {
        recommendation = `As a senior (${age} years), comprehensive geriatric care and regular monitoring are essential.`;
        specializations = ['Geriatrics', 'Neurology', 'Rheumatology'];
    }
    
    if (recommendationElement) {
        recommendationElement.textContent = recommendation;
    }
    
    if (specializationsElement) {
        specializationsElement.innerHTML = specializations
            .map(spec => `<span class="specialization-tag">${spec}</span>`)
            .join('');
    }
}

// Load dashboard data
async function loadDashboardData() {
    console.log('📊 Loading dashboard data...');
    
    try {
        // Load demo appointments
        loadDemoAppointments();
        
        // Load demo notifications
        loadDemoNotifications();
        
        // Update stats
        updateDemoStats();
        
        console.log('✅ Dashboard data loaded');
        
    } catch (error) {
        console.error('❌ Error loading dashboard data:', error);
    }
}

// Load demo appointments
function loadDemoAppointments() {
    appointments = [
        {
            id: 1,
            doctor_name: 'Dr. Sarah Johnson',
            specialty: 'Cardiology',
            date: '2024-01-15',
            time: '10:00 AM',
            status: 'approved'
        },
        {
            id: 2,
            doctor_name: 'Dr. Michael Chen',
            specialty: 'Dermatology',
            date: '2024-01-20',
            time: '2:30 PM',
            status: 'pending'
        },
        {
            id: 3,
            doctor_name: 'Dr. Emily Brown',
            specialty: 'General Medicine',
            date: '2024-01-25',
            time: '11:15 AM',
            status: 'completed'
        }
    ];
    
    // Update appointment badge
    const pendingCount = appointments.filter(a => a.status === 'pending').length;
    document.getElementById('appointmentBadge').textContent = pendingCount;
    
    // Render appointments
    renderAppointments();
}

// Render appointments
function renderAppointments() {
    const container = document.getElementById('recentAppointments');
    const emptyState = document.getElementById('emptyAppointments');
    
    if (appointments.length === 0) {
        emptyState.style.display = 'block';
        container.innerHTML = '';
        return;
    }
    
    emptyState.style.display = 'none';
    
    let html = '';
    appointments.forEach(appointment => {
        const statusClass = getStatusClass(appointment.status);
        
        html += `
            <div class="appointment-card" onclick="viewAppointmentDetail(${appointment.id})">
                <div class="appointment-icon">
                    <i class="fas fa-user-md"></i>
                </div>
                <div class="appointment-details">
                    <h4>${appointment.doctor_name}</h4>
                    <p class="appointment-specialty">${appointment.specialty}</p>
                    <p class="appointment-date">
                        <i class="fas fa-calendar"></i>
                        ${appointment.date} at ${appointment.time}
                    </p>
                </div>
                <div class="appointment-status ${statusClass}">
                    ${appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Get status class
function getStatusClass(status) {
    switch(status) {
        case 'approved': return 'status-approved';
        case 'pending': return 'status-pending';
        case 'completed': return 'status-completed';
        default: return 'status-pending';
    }
}

// Load demo notifications
function loadDemoNotifications() {
    notifications = [
        {
            id: 1,
            title: 'Welcome to HealthCare Connect!',
            message: 'Your account has been activated successfully.',
            time: 'Just now',
            read: false
        },
        {
            id: 2,
            title: 'Appointment Reminder',
            message: 'You have an appointment tomorrow at 10:00 AM',
            time: '2 hours ago',
            read: false
        },
        {
            id: 3,
            title: 'Health Tip',
            message: 'Remember to drink 8 glasses of water daily',
            time: '1 day ago',
            read: true
        }
    ];
    
    // Update notification count
    const unreadCount = notifications.filter(n => !n.read).length;
    document.getElementById('notificationCount').textContent = unreadCount;
    
    // Render notifications
    renderNotifications();
}

// Render notifications
function renderNotifications() {
    const container = document.getElementById('notificationsList');
    
    let html = '';
    notifications.forEach(notification => {
        html += `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}" 
                 onclick="markNotificationAsRead(${notification.id})">
                <div class="notification-icon">
                    <i class="fas fa-bell"></i>
                </div>
                <div class="notification-content">
                    <h4>${notification.title}</h4>
                    <p>${notification.message}</p>
                    <span class="notification-time">${notification.time}</span>
                </div>
                ${!notification.read ? '<div class="notification-dot"></div>' : ''}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Update demo stats
function updateDemoStats() {
    document.getElementById('totalAppointments').textContent = appointments.length;
    document.getElementById('doctorsVisited').textContent = '3';
    document.getElementById('prescriptions').textContent = '5';
    document.getElementById('healthScore').textContent = '92%';
    
    // Update trends
    document.getElementById('appointmentsTrend').innerHTML = '<i class="fas fa-arrow-up"></i> 15% this month';
    document.getElementById('doctorsTrend').innerHTML = '<i class="fas fa-arrow-up"></i> 20% this month';
    document.getElementById('prescriptionsTrend').innerHTML = '<i class="fas fa-arrow-up"></i> 10% this month';
    document.getElementById('healthTrend').innerHTML = '<i class="fas fa-arrow-up"></i> 8% improvement';
}

// ==================== ACTION FUNCTIONS ====================

// Navigation functions
function navigateTo(page) {
    console.log('Navigating to:', page);
    // Implementation depends on your routing
}

// Find doctors
function findDoctors() {
    window.location.href = 'find-doctors.html';
}

// Book appointment
function bookAppointment() {
    window.location.href = 'find-doctors.html';
}

// View appointments
function viewAppointments() {
    alert('📅 Viewing all appointments...\n\nFeature: Shows detailed appointment history');
}

// View appointment detail
function viewAppointmentDetail(id) {
    const appointment = appointments.find(a => a.id === id);
    if (appointment) {
        alert(`📋 Appointment Details\n\nDoctor: ${appointment.doctor_name}\nSpecialty: ${appointment.specialty}\nDate: ${appointment.date}\nTime: ${appointment.time}\nStatus: ${appointment.status}`);
    }
}

// View all appointments
function viewAllAppointments() {
    alert('📋 All Appointments\n\nFeature: Shows complete appointment history with filters');
}

// View prescriptions
function viewPrescriptions() {
    alert('💊 Prescriptions\n\nFeature: View and manage your prescriptions');
}

// Upload records
function uploadRecords() {
    alert('📁 Upload Medical Records\n\nFeature: Upload lab reports, X-rays, and medical documents');
}

// Edit profile
function editProfile() {
    alert('👤 Edit Profile\n\nFeature: Update your personal information and preferences');
}

// Emergency contact
function emergencyContact() {
    alert('🆘 EMERGENCY CONTACTS\n\n🚑 Ambulance: 911\n🏥 Hospital Emergency: Go to nearest ER\n👨‍⚕️ On-call Doctor: 1-800-DOCTOR\n\nFor non-emergencies:\n📞 Support: 1-800-HEALTH\n✉️ Email: support@healthcareconnect.com');
}

// Show notifications
function showNotifications() {
    document.getElementById('notificationsPanel').classList.add('show');
}

// Hide notifications
function hideNotifications() {
    document.getElementById('notificationsPanel').classList.remove('show');
}

// Mark notification as read
function markNotificationAsRead(id) {
    const notification = notifications.find(n => n.id === id);
    if (notification && !notification.read) {
        notification.read = true;
        
        // Update UI
        const notificationElement = document.querySelector(`.notification-item[onclick*="${id}"]`);
        if (notificationElement) {
            notificationElement.classList.remove('unread');
            notificationElement.classList.add('read');
            
            // Remove notification dot
            const dot = notificationElement.querySelector('.notification-dot');
            if (dot) dot.remove();
        }
        
        // Update notification count
        const unreadCount = notifications.filter(n => !n.read).length;
        document.getElementById('notificationCount').textContent = unreadCount;
    }
}

// Show help
function showHelp() {
    alert('❓ HELP CENTER\n\n1. Booking Appointments:\n   • Click "Find Doctor"\n   • Select doctor and time\n   • Confirm booking\n\n2. Managing Records:\n   • Go to Medical Records\n   • Upload documents\n\n3. Support:\n   • Email: support@healthcareconnect.com\n   • Phone: 1-800-HEALTH');
}

// Refresh dashboard
function refreshDashboard() {
    location.reload();
}

// Refresh health tips
function refreshHealthTips() {
    const tips = [
        '💧 Drink 8 glasses of water daily',
        '🚶‍♂️ Walk 30 minutes every day',
        '🍎 Eat 5 servings of fruits/vegetables',
        '😴 Get 7-8 hours of sleep',
        '🧘‍♂️ Practice daily meditation',
        '☀️ Get sunlight for Vitamin D'
    ];
    
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    alert('💡 Health Tip of the Day:\n\n' + randomTip);
}

// Logout
async function logout() {
    if (confirm('Are you sure you want to logout?')) {
        try {
            if (window.supabaseUtils && window.supabaseUtils.signOut) {
                await window.supabaseUtils.signOut();
            } else {
                window.location.href = '../index.html';
            }
        } catch (error) {
            console.error('Logout error:', error);
            window.location.href = '../index.html';
        }
    }
}

// ==================== UI FUNCTIONS ====================

// Show/hide loading screen
function showLoading(show) {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        loadingScreen.style.display = show ? 'flex' : 'none';
    }
}

// Animate dashboard elements
function animateDashboard() {
    // Animate stat cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
    
    // Animate action cards
    const actionCards = document.querySelectorAll('.action-card');
    actionCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100 + 200);
    });
    
    // Animate appointment cards
    const appointmentCards = document.querySelectorAll('.appointment-card');
    appointmentCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateX(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateX(0)';
        }, index * 100 + 400);
    });
}

// Show error
function showError(message) {
    alert('Error: ' + message);
}

// Make functions globally available
window.findDoctors = findDoctors;
window.bookAppointment = bookAppointment;
window.viewAppointments = viewAppointments;
window.viewAppointmentDetail = viewAppointmentDetail;
window.viewAllAppointments = viewAllAppointments;
window.viewPrescriptions = viewPrescriptions;
window.uploadRecords = uploadRecords;
window.editProfile = editProfile;
window.emergencyContact = emergencyContact;
window.showNotifications = showNotifications;
window.hideNotifications = hideNotifications;
window.markNotificationAsRead = markNotificationAsRead;
window.showHelp = showHelp;
window.refreshDashboard = refreshDashboard;
window.refreshHealthTips = refreshHealthTips;
window.logout = logout;

console.log('✅ Patient dashboard initialized');