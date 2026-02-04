// Appointment Booking System - COMPLETE
let selectedDoctor = null;
let selectedDate = null;
let selectedTime = null;
let availableSlots = [];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Appointment system loaded');
    
    // Check if we're on booking page
    if (document.getElementById('bookingContainer')) {
        initializeBooking();
    }
});

// Initialize booking page
function initializeBooking() {
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = urlParams.get('doctorId');
    
    if (doctorId) {
        loadDoctorDetails(doctorId);
        setupDatePicker();
        loadAvailableSlots(doctorId);
    } else {
        showError('No doctor selected. Please select a doctor from the dashboard.');
    }
}

// Load doctor details
async function loadDoctorDetails(doctorId) {
    try {
        const { data: doctor, error } = await window.supabaseClient
            .from('doctors')
            .select(`
                *,
                users:user_id (full_name, email, gender)
            `)
            .eq('id', doctorId)
            .single();
        
        if (error) throw error;
        
        selectedDoctor = doctor;
        
        // Update UI
        document.getElementById('doctorName').textContent = 'Dr. ' + doctor.users.full_name;
        document.getElementById('doctorSpecialization').textContent = doctor.specialization;
        document.getElementById('doctorExperience').textContent = doctor.experience + ' years experience';
        
    } catch (error) {
        console.error('Error loading doctor:', error);
        showError('Failed to load doctor details');
    }
}

// Setup date picker
function setupDatePicker() {
    const datePicker = document.getElementById('datePicker');
    const today = new Date();
    
    // Clear existing options
    datePicker.innerHTML = '<option value="">Select a date</option>';
    
    // Generate next 30 days
    for (let i = 1; i <= 30; i++) {
        const date = new Date();
        date.setDate(today.getDate() + i);
        
        // Format date as YYYY-MM-DD
        const dateString = date.toISOString().split('T')[0];
        const displayDate = formatDate(date);
        
        const option = document.createElement('option');
        option.value = dateString;
        option.textContent = displayDate;
        datePicker.appendChild(option);
    }
    
    // Add change listener
    datePicker.addEventListener('change', function() {
        selectedDate = this.value;
        if (selectedDoctor && selectedDate) {
            loadAvailableTimeSlots(selectedDoctor.id, selectedDate);
        }
    });
}

// Format date for display
function formatDate(date) {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Load available time slots
async function loadAvailableTimeSlots(doctorId, date) {
    try {
        // Get day of week (0=Sunday, 1=Monday, etc.)
        const dateObj = new Date(date);
        const dayOfWeek = dateObj.getDay();
        
        // Get doctor's availability for this day
        const { data: availability, error: availError } = await window.supabaseClient
            .from('doctor_availability')
            .select('*')
            .eq('doctor_id', doctorId)
            .eq('day_of_week', dayOfWeek)
            .eq('is_active', true)
            .single();
        
        if (availError || !availability) {
            showError('Doctor not available on this day');
            availableSlots = [];
            renderTimeSlots();
            return;
        }
        
        // Get already booked appointments for this date
        const { data: bookedAppointments, error: bookError } = await window.supabaseClient
            .from('appointments')
            .select('appointment_time')
            .eq('doctor_id', doctorId)
            .eq('appointment_date', date)
            .eq('status', 'approved');
        
        const bookedTimes = bookedAppointments?.map(a => a.appointment_time) || [];
        
        // Get all time slots
        const { data: allSlots, error: slotsError } = await window.supabaseClient
            .from('time_slots')
            .select('*')
            .order('slot_time');
        
        if (slotsError) throw slotsError;
        
        // Filter available slots
        availableSlots = allSlots.filter(slot => {
            const slotTime = slot.slot_time;
            return !bookedTimes.includes(slotTime);
        });
        
        renderTimeSlots();
        
    } catch (error) {
        console.error('Error loading slots:', error);
        showError('Failed to load available time slots');
    }
}

// Render time slots
function renderTimeSlots() {
    const timeSlotsContainer = document.getElementById('timeSlots');
    timeSlotsContainer.innerHTML = '';
    
    if (availableSlots.length === 0) {
        timeSlotsContainer.innerHTML = `
            <div class="no-slots">
                <i class="fas fa-calendar-times"></i>
                <p>No available slots for this date</p>
            </div>
        `;
        return;
    }
    
    availableSlots.forEach(slot => {
        const slotElement = document.createElement('button');
        slotElement.className = 'time-slot';
        slotElement.textContent = slot.display_name;
        slotElement.onclick = () => selectTimeSlot(slot, slotElement);
        
        timeSlotsContainer.appendChild(slotElement);
    });
}

// Select time slot
function selectTimeSlot(slot, element) {
    selectedTime = slot;
    
    // Update UI
    document.querySelectorAll('.time-slot').forEach(el => {
        el.classList.remove('selected');
    });
    element.classList.add('selected');
    
    // Enable booking button
    document.getElementById('bookAppointmentBtn').disabled = false;
}

// Book appointment
async function bookAppointment() {
    if (!selectedDoctor || !selectedDate || !selectedTime) {
        showError('Please select date and time');
        return;
    }
    
    const symptoms = document.getElementById('symptoms')?.value.trim() || '';
    const notes = document.getElementById('notes')?.value.trim() || '';
    
    // Get current patient
    const { user } = await window.supabaseUtils.getCurrentUser();
    
    if (!user) {
        showError('Please login to book appointment');
        window.location.href = 'login.html';
        return;
    }
    
    // Get patient ID
    const { data: patient, error: patientError } = await window.supabaseClient
        .from('patients')
        .select('id')
        .eq('user_id', user.id)
        .single();
    
    if (patientError) {
        showError('Patient profile not found');
        return;
    }
    
    // Show loading
    const bookBtn = document.getElementById('bookAppointmentBtn');
    const originalText = bookBtn.innerHTML;
    bookBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';
    bookBtn.disabled = true;
    
    try {
        // Create appointment
        const { data, error } = await window.supabaseClient
            .from('appointments')
            .insert([{
                patient_id: patient.id,
                doctor_id: selectedDoctor.id,
                appointment_date: selectedDate,
                appointment_time: selectedTime.slot_time,
                symptoms: symptoms || null,
                notes: notes || null,
                status: 'pending'
            }])
            .select()
            .single();
        
        if (error) throw error;
        
        // Show success
        bookBtn.innerHTML = '<i class="fas fa-check"></i> Booked!';
        showBookingSuccess(data);
        
    } catch (error) {
        console.error('Booking error:', error);
        bookBtn.innerHTML = originalText;
        bookBtn.disabled = false;
        showError('Failed to book appointment');
    }
}

// Show booking success
function showBookingSuccess(appointment) {
    const modal = document.getElementById('bookingSuccessModal');
    const details = document.getElementById('appointmentDetails');
    
    if (modal && details) {
        const appointmentDate = new Date(appointment.appointment_date);
        const formattedDate = appointmentDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        details.innerHTML = `
            <div class="success-icon">
                <i class="fas fa-calendar-check"></i>
            </div>
            <h3>Appointment Booked!</h3>
            <div class="appointment-info">
                <p><strong>Doctor:</strong> Dr. ${selectedDoctor.users.full_name}</p>
                <p><strong>Date:</strong> ${formattedDate}</p>
                <p><strong>Time:</strong> ${selectedTime.display_name}</p>
                <p><strong>Status:</strong> <span class="status-pending">Pending Approval</span></p>
            </div>
            <p class="success-note">
                You'll receive a confirmation once the doctor approves your appointment.
            </p>
        `;
        
        modal.style.display = 'flex';
        
        // Redirect after 3 seconds
        setTimeout(() => {
            window.location.href = 'patient-dashboard.html';
        }, 3000);
    }
}

// Close success modal
function closeSuccessModal() {
    const modal = document.getElementById('bookingSuccessModal');
    if (modal) {
        modal.style.display = 'none';
        window.location.href = 'patient-dashboard.html';
    }
}

// Show error
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'booking-error';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    const container = document.getElementById('bookingContainer');
    if (container) {
        container.insertBefore(errorDiv, container.firstChild);
        
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
}

// Make functions global
window.bookAppointment = bookAppointment;
window.closeSuccessModal = closeSuccessModal;

console.log('✅ Appointment system loaded');