// Doctor Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('👨‍⚕️ Doctor Dashboard Initializing...');
    initializeDoctorDashboard();
});

async function initializeDoctorDashboard() {
    try {
        showLoading(true);
        
        // Wait for Supabase
        await waitForSupabase();
        
        // Check authentication
        const { session, error } = await window.supabaseUtils.getSession();
        
        if (error || !session) {
            console.log('❌ No session found, redirecting to login');
            window.location.href = 'login.html';
            return;
        }
        
        console.log('✅ Doctor authenticated:', session.user.email);
        
        // Load doctor data
        await loadDoctorData(session.user);
        
        // Show dashboard
        showLoading(false);
        document.getElementById('dashboardContainer').style.display = 'flex';
        
        // Load dashboard data
        loadDashboardData();
        
    } catch (error) {
        console.error('❌ Doctor dashboard failed:', error);
        showError('Failed to load dashboard. Please refresh.');
        showLoading(false);
    }
}

// Wait for Supabase
function waitForSupabase() {
    return new Promise((resolve) => {
        let attempts = 0;
        
        function check() {
            attempts++;
            const supabase = window.supabaseClient || window.supaClient;
            
            if (supabase) {
                console.log(`✅ Supabase ready after ${attempts}ms`);
                resolve(supabase);
            } else if (attempts < 50) {
                setTimeout(check, 100);
            } else {
                resolve(null);
            }
        }
        
        check();
    });
}

// Load doctor data
async function loadDoctorData(authUser) {
    console.log('👨‍⚕️ Loading doctor data...');
    
    // For demo, use auth data
    const doctorData = {
        name: authUser.user_metadata?.full_name || `Dr. ${authUser.email.split('@')[0]}`,
        specialty: authUser.user_metadata?.specialization || 'General Medicine',
        email: authUser.email
    };
    
    // Update UI
    document.getElementById('doctorName').textContent = doctorData.name;
    document.getElementById('doctorSpecialty').textContent = doctorData.specialty;
    document.getElementById('welcomeMessage').textContent = `Welcome back, ${doctorData.name.split(' ')[0]}!`;
    
    console.log('✅ Doctor data loaded:', doctorData);
}

// Load dashboard data
function loadDashboardData() {
    console.log('📊 Loading doctor dashboard data...');
    
    // Load today's appointments
    loadTodaysAppointments();
    
    // Load recent patients
    loadRecentPatients();
}

// Load today's appointments
function loadTodaysAppointments() {
    const appointments = [
        { id: 1, patient: 'John Smith', time: '9:00 AM', reason: 'Regular Checkup', status: 'confirmed' },
        { id: 2, patient: 'Emma Johnson', time: '10:30 AM', reason: 'Follow-up', status: 'confirmed' },
        { id: 3, patient: 'Robert Brown', time: '2:00 PM', reason: 'Consultation', status: 'pending' },
        { id: 4, patient: 'Sarah Wilson', time: '3:30 PM', reason: 'Prescription Refill', status: 'confirmed' },
        { id: 5, patient: 'Michael Davis', time: '4:45 PM', reason: 'Emergency', status: 'pending' }
    ];
    
    const container = document.getElementById('todayAppointmentsList');
    let html = '';
    
    appointments.forEach(appt => {
        html += `
            <div class="appointment-card">
                <div class="appointment-time">
                    <i class="fas fa-clock"></i>
                    <strong>${appt.time}</strong>
                </div>
                <div class="appointment-details">
                    <h4>${appt.patient}</h4>
                    <p>${appt.reason}</p>
                </div>
                <div class="appointment-status ${appt.status}">
                    ${appt.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                </div>
                <button class="btn-view" onclick="viewAppointment(${appt.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
    document.getElementById('todayAppointments').textContent = appointments.length;
}

// Load recent patients
function loadRecentPatients() {
    const patients = [
        { id: 1, name: 'John Smith', lastVisit: '2 days ago', condition: 'Hypertension' },
        { id: 2, name: 'Emma Johnson', lastVisit: '1 week ago', condition: 'Diabetes' },
        { id: 3, name: 'Robert Brown', lastVisit: '3 days ago', condition: 'Asthma' },
        { id: 4, name: 'Sarah Wilson', lastVisit: '2 weeks ago', condition: 'Migraine' }
    ];
    
    const container = document.getElementById('recentPatientsList');
    let html = '';
    
    patients.forEach(patient => {
        html += `
            <div class="patient-card">
                <div class="patient-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="patient-details">
                    <h4>${patient.name}</h4>
                    <p class="patient-condition">${patient.condition}</p>
                    <p class="patient-last-visit">Last visit: ${patient.lastVisit}</p>
                </div>
                <button class="btn-view-patient" onclick="viewPatient(${patient.id})">
                    <i class="fas fa-chart-line"></i> View
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
    document.getElementById('totalPatients').textContent = '128';
}

// Action Functions
function viewAppointments() {
    alert('📅 All Appointments view coming soon!');
}

function viewPatients() {
    alert('👥 Patients management system coming soon!');
}

function manageSchedule() {
    alert('📅 Schedule management coming soon!');
}

function writePrescription() {
    alert('💊 Prescription writing system coming soon!');
}

function editProfile() {
    alert('👤 Doctor profile editor coming soon!');
}

function toggleStatus() {
    const btn = document.getElementById('statusToggle');
    const statusText = document.querySelector('#doctorStatus');
    
    if (btn.innerHTML.includes('Available')) {
        btn.innerHTML = '<i class="fas fa-circle" style="color:#ff4444"></i><span>Busy</span>';
        statusText.textContent = '● Busy';
        statusText.className = 'status-busy';
    } else {
        btn.innerHTML = '<i class="fas fa-circle" style="color:#00ffaa"></i><span>Available</span>';
        statusText.textContent = '● Online';
        statusText.className = 'status-online';
    }
}

function viewSchedule() {
    alert('📅 Schedule View:\n\nMonday: 9AM-5PM\nTuesday: 9AM-5PM\nWednesday: 9AM-3PM\nThursday: 10AM-6PM\nFriday: 9AM-4PM');
}

function addTimeSlot() {
    alert('➕ Add Time Slot:\n\nFeature: Add available time slots for patient bookings');
}

function medicalAdvice() {
    alert('💡 Medical Advice System:\n\nProvide health recommendations to patients');
}

function viewAllAppointments() {
    alert('📋 All Appointments:\n\nView complete appointment history');
}

function viewAllPatients() {
    alert('👥 All Patients:\n\nComplete patient directory');
}

function viewAppointment(id) {
    alert(`📋 Appointment Details #${id}\n\nView complete appointment information`);
}

function viewPatient(id) {
    alert(`👤 Patient Profile #${id}\n\nView complete patient medical history`);
}

function showNotifications() {
    alert('🔔 Notifications:\n\nAppointment reminders\nPatient messages\nSystem updates');
}

function refreshDashboard() {
    location.reload();
}

function showHelp() {
    alert('❓ Doctor Help:\n\n1. Managing Appointments\n2. Patient Records\n3. Prescriptions\n4. Schedule\n\nContact: doctorsupport@healthcareconnect.com');
}

async function logout() {
    if (confirm('Are you sure you want to logout?')) {
        await window.supabaseUtils.signOut();
    }
}

// UI Functions
function showLoading(show) {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        loadingScreen.style.display = show ? 'flex' : 'none';
    }
}

function showError(message) {
    alert('Error: ' + message);
}

console.log('✅ Doctor dashboard JS loaded');