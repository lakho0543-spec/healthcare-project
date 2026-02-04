// ============================================
// FIND DOCTORS PAGE - ULTRA PREMIUM VERSION
// ============================================

let allDoctors = [];
let filteredDoctors = [];
let currentPage = 1;
const doctorsPerPage = 8;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('👨‍⚕️ Find Doctors page loading...');
    
    // Load doctors
    loadDoctors();
    loadRecommendedDoctors();
    
    // Setup search functionality
    setupSearch();
});

// Load doctors
function loadDoctors() {
    console.log('📋 Loading doctors...');
    
    // Demo doctors data
    allDoctors = [
        {
            id: 1,
            name: 'Dr. Sarah Johnson',
            specialty: 'Cardiology',
            experience: '15 years',
            rating: 4.8,
            location: 'New York',
            available: true,
            avatar: 'SJ',
            description: 'Board-certified cardiologist specializing in heart diseases and preventive cardiology.'
        },
        {
            id: 2,
            name: 'Dr. Michael Chen',
            specialty: 'Dermatology',
            experience: '12 years',
            rating: 4.7,
            location: 'Los Angeles',
            available: true,
            avatar: 'MC',
            description: 'Expert in skin conditions, cosmetic dermatology, and laser treatments.'
        },
        {
            id: 3,
            name: 'Dr. Emily Rodriguez',
            specialty: 'Pediatrics',
            experience: '10 years',
            rating: 4.9,
            location: 'Chicago',
            available: true,
            avatar: 'ER',
            description: 'Caring pediatrician with expertise in child development and vaccinations.'
        },
        {
            id: 4,
            name: 'Dr. James Wilson',
            specialty: 'Orthopedics',
            experience: '20 years',
            rating: 4.6,
            location: 'Houston',
            available: true,
            avatar: 'JW',
            description: 'Orthopedic surgeon specializing in joint replacements and sports injuries.'
        },
        {
            id: 5,
            name: 'Dr. Lisa Park',
            specialty: 'Neurology',
            experience: '18 years',
            rating: 4.8,
            location: 'Miami',
            available: true,
            avatar: 'LP',
            description: 'Neurologist expert in migraine treatment and neurological disorders.'
        },
        {
            id: 6,
            name: 'Dr. Robert Brown',
            specialty: 'General Medicine',
            experience: '25 years',
            rating: 4.7,
            location: 'New York',
            available: true,
            avatar: 'RB',
            description: 'Experienced general physician providing comprehensive primary care.'
        },
        {
            id: 7,
            name: 'Dr. Amanda White',
            specialty: 'Dentistry',
            experience: '8 years',
            rating: 4.9,
            location: 'Los Angeles',
            available: true,
            avatar: 'AW',
            description: 'Cosmetic dentist specializing in smile makeovers and dental implants.'
        },
        {
            id: 8,
            name: 'Dr. David Lee',
            specialty: 'Psychiatry',
            experience: '14 years',
            rating: 4.8,
            location: 'Chicago',
            available: true,
            avatar: 'DL',
            description: 'Psychiatrist focusing on anxiety, depression, and mental wellness.'
        }
    ];
    
    filteredDoctors = [...allDoctors];
    renderDoctors();
}

// Render doctors
function renderDoctors() {
    const container = document.getElementById('doctorsGrid');
    const noDoctorsFound = document.getElementById('noDoctorsFound');
    
    if (!container) return;
    
    // Calculate doctors to show
    const startIndex = (currentPage - 1) * doctorsPerPage;
    const doctorsToShow = filteredDoctors.slice(startIndex, startIndex + doctorsPerPage);
    
    if (filteredDoctors.length === 0) {
        noDoctorsFound.style.display = 'block';
        container.innerHTML = '';
        document.getElementById('doctorCount').textContent = '(0)';
        return;
    }
    
    noDoctorsFound.style.display = 'none';
    document.getElementById('doctorCount').textContent = `(${filteredDoctors.length})`;
    
    let html = '';
    doctorsToShow.forEach(doctor => {
        html += `
            <div class="doctor-card" data-aos="fade-up">
                <div class="doctor-header">
                    <div class="doctor-avatar">
                        ${doctor.avatar}
                    </div>
                    <div class="doctor-info">
                        <h3>${doctor.name}</h3>
                        <p class="doctor-specialty">
                            <i class="fas fa-stethoscope"></i>
                            ${doctor.specialty}
                        </p>
                        <p class="doctor-experience">
                            <i class="fas fa-briefcase"></i>
                            ${doctor.experience} experience
                        </p>
                    </div>
                </div>
                
                <div class="doctor-rating">
                    ${generateStarRating(doctor.rating)}
                    <span>${doctor.rating}/5.0</span>
                </div>
                
                <p class="doctor-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${doctor.location}
                </p>
                
                <div class="doctor-actions">
                    <button class="btn-view-profile" onclick="viewDoctorProfile(${doctor.id})">
                        <i class="fas fa-user"></i>
                        View Profile
                    </button>
                    <button class="btn-book-now" onclick="bookWithDoctor(${doctor.id})">
                        <i class="fas fa-calendar-plus"></i>
                        Book Now
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Generate star rating HTML
function generateStarRating(rating) {
    let stars = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    
    return stars;
}

// Load recommended doctors
function loadRecommendedDoctors() {
    const container = document.getElementById('recommendedDoctors');
    if (!container) return;
    
    // Get 4 random doctors as recommendations
    const recommended = [...allDoctors]
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
    
    let html = '';
    recommended.forEach(doctor => {
        html += `
            <div class="recommended-doctor-card">
                <div class="doctor-header">
                    <div class="doctor-avatar">
                        ${doctor.avatar}
                    </div>
                    <div class="doctor-info">
                        <h3>${doctor.name}</h3>
                        <p class="doctor-specialty">
                            <i class="fas fa-stethoscope"></i>
                            ${doctor.specialty}
                        </p>
                    </div>
                </div>
                
                <div class="doctor-rating">
                    ${generateStarRating(doctor.rating)}
                    <span>${doctor.rating}/5.0</span>
                </div>
                
                <button class="btn-book-now" onclick="bookWithDoctor(${doctor.id})" style="width: 100%;">
                    <i class="fas fa-calendar-plus"></i>
                    Book Appointment
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Setup search functionality
function setupSearch() {
    const searchInput = document.getElementById('searchDoctors');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchDoctors();
            }
        });
    }
}

// Search doctors
function searchDoctors() {
    const searchTerm = document.getElementById('searchDoctors').value.toLowerCase();
    const specialization = document.getElementById('specializationFilter').value;
    const location = document.getElementById('locationFilter').value;
    const rating = parseFloat(document.getElementById('ratingFilter').value) || 0;
    
    console.log('🔍 Searching doctors with:', { searchTerm, specialization, location, rating });
    
    filteredDoctors = allDoctors.filter(doctor => {
        // Search term filter
        const matchesSearch = !searchTerm || 
            doctor.name.toLowerCase().includes(searchTerm) ||
            doctor.specialty.toLowerCase().includes(searchTerm) ||
            doctor.location.toLowerCase().includes(searchTerm);
        
        // Specialization filter
        const matchesSpecialization = !specialization || doctor.specialty === specialization;
        
        // Location filter
        const matchesLocation = !location || doctor.location === location;
        
        // Rating filter
        const matchesRating = !rating || doctor.rating >= rating;
        
        return matchesSearch && matchesSpecialization && matchesLocation && matchesRating;
    });
    
    currentPage = 1;
    renderDoctors();
}

// Apply filters
function applyFilters() {
    searchDoctors();
}

// Clear filters
function clearFilters() {
    document.getElementById('searchDoctors').value = '';
    document.getElementById('specializationFilter').value = '';
    document.getElementById('locationFilter').value = '';
    document.getElementById('ratingFilter').value = '';
    
    filteredDoctors = [...allDoctors];
    currentPage = 1;
    renderDoctors();
}

// Load more doctors
function loadMoreDoctors() {
    if ((currentPage * doctorsPerPage) < filteredDoctors.length) {
        currentPage++;
        renderDoctors();
    } else {
        alert('No more doctors to load!');
    }
}

// View doctor profile
function viewDoctorProfile(doctorId) {
    const doctor = allDoctors.find(d => d.id === doctorId);
    if (!doctor) return;
    
    document.getElementById('modalDoctorName').textContent = doctor.name;
    
    const modalBody = document.getElementById('modalDoctorDetails');
    modalBody.innerHTML = `
        <div class="doctor-modal-content">
            <div class="doctor-modal-header">
                <div class="doctor-modal-avatar">
                    ${doctor.avatar}
                </div>
                <div class="doctor-modal-info">
                    <h3>${doctor.name}</h3>
                    <p class="specialty">${doctor.specialty}</p>
                    <div class="rating">
                        ${generateStarRating(doctor.rating)}
                        <span>${doctor.rating}/5.0 (150+ reviews)</span>
                    </div>
                </div>
            </div>
            
            <div class="doctor-details">
                <div class="detail-item">
                    <i class="fas fa-briefcase"></i>
                    <div>
                        <h4>Experience</h4>
                        <p>${doctor.experience}</p>
                    </div>
                </div>
                
                <div class="detail-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <div>
                        <h4>Location</h4>
                        <p>${doctor.location}</p>
                    </div>
                </div>
                
                <div class="detail-item">
                    <i class="fas fa-graduation-cap"></i>
                    <div>
                        <h4>Qualifications</h4>
                        <p>MD, Board Certified in ${doctor.specialty}</p>
                    </div>
                </div>
                
                <div class="detail-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <h4>Availability</h4>
                        <p>${doctor.available ? 'Available this week' : 'Limited availability'}</p>
                    </div>
                </div>
            </div>
            
            <div class="doctor-description">
                <h4>About Dr. ${doctor.name.split(' ')[1]}</h4>
                <p>${doctor.description}</p>
            </div>
            
            <div class="doctor-specialties">
                <h4>Specialties</h4>
                <div class="specialty-tags">
                    <span class="specialty-tag">${doctor.specialty}</span>
                    <span class="specialty-tag">Preventive Care</span>
                    <span class="specialty-tag">Consultation</span>
                </div>
            </div>
            
            <div class="availability">
                <h4>Next Available Slots</h4>
                <div class="time-slots">
                    <button class="time-slot">Tomorrow 10:00 AM</button>
                    <button class="time-slot">Tomorrow 2:30 PM</button>
                    <button class="time-slot">Day After 11:00 AM</button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('doctorModal').classList.add('show');
}

// Close doctor modal
function closeDoctorModal() {
    document.getElementById('doctorModal').classList.remove('show');
}

// Book with doctor
function bookWithDoctor(doctorId) {
    const doctor = allDoctors.find(d => d.id === doctorId);
    if (doctor) {
        if (confirm(`Book appointment with ${doctor.name}?`)) {
            alert(`✅ Appointment booking initialized with ${doctor.name}\n\nYou will be redirected to the booking page.`);
            // In real app, redirect to booking page
            // window.location.href = `appointment-booking.html?doctor=${doctorId}`;
        }
    }
}

// Add modal styles dynamically
const modalStyles = document.createElement('style');
modalStyles.textContent = `
    .doctor-modal-content {
        color: white;
    }
    
    .doctor-modal-header {
        display: flex;
        align-items: center;
        gap: 20px;
        margin-bottom: 30px;
        padding-bottom: 20px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .doctor-modal-avatar {
        width: 100px;
        height: 100px;
        background: linear-gradient(45deg, #00d4ff, #0088ff);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2.5rem;
        font-weight: bold;
    }
    
    .doctor-modal-info h3 {
        font-size: 1.8rem;
        margin-bottom: 5px;
    }
    
    .doctor-modal-info .specialty {
        color: #00d4ff;
        font-size: 1.2rem;
        font-weight: 600;
        margin-bottom: 10px;
    }
    
    .doctor-modal-info .rating {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .doctor-modal-info .rating span {
        color: #a0a0c0;
        font-size: 0.9rem;
    }
    
    .doctor-details {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 20px;
        margin-bottom: 30px;
    }
    
    .detail-item {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 15px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .detail-item i {
        font-size: 1.5rem;
        color: #00d4ff;
        width: 40px;
        height: 40px;
        background: rgba(0, 212, 255, 0.1);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .detail-item h4 {
        font-size: 0.9rem;
        color: #a0a0c0;
        margin-bottom: 5px;
    }
    
    .detail-item p {
        font-size: 1rem;
        color: white;
        margin: 0;
    }
    
    .doctor-description {
        margin-bottom: 25px;
    }
    
    .doctor-description h4 {
        font-size: 1.2rem;
        margin-bottom: 10px;
    }
    
    .doctor-description p {
        color: #a0a0c0;
        line-height: 1.6;
    }
    
    .doctor-specialties {
        margin-bottom: 25px;
    }
    
    .doctor-specialties h4 {
        font-size: 1.2rem;
        margin-bottom: 15px;
    }
    
    .specialty-tags {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    }
    
    .specialty-tag {
        background: rgba(0, 212, 255, 0.1);
        color: #00d4ff;
        padding: 8px 15px;
        border-radius: 20px;
        font-size: 0.9rem;
        border: 1px solid rgba(0, 212, 255, 0.2);
    }
    
    .availability {
        margin-bottom: 20px;
    }
    
    .availability h4 {
        font-size: 1.2rem;
        margin-bottom: 15px;
    }
    
    .time-slots {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    }
    
    .time-slot {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        padding: 10px 20px;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .time-slot:hover {
        background: rgba(0, 212, 255, 0.1);
        border-color: #00d4ff;
    }
`;
document.head.appendChild(modalStyles);

console.log('✅ Find Doctors page initialized');