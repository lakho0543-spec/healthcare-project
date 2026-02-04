// Registration JavaScript - FINAL WORKING VERSION
let selectedRole = null;
let selectedGender = null;
let currentStep = 1;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Register page loaded');
    setupRegistration();
});

function setupRegistration() {
    // Load role from homepage if set
    const savedRole = localStorage.getItem('selectedRole');
    if (savedRole && (savedRole === 'patient' || savedRole === 'doctor')) {
        setTimeout(() => selectRoleOption(savedRole), 500);
        localStorage.removeItem('selectedRole');
    }
    
    // Setup role selection
    document.querySelectorAll('.role-option').forEach(option => {
        option.addEventListener('click', function() {
            const role = this.id.replace('Option', '');
            selectRoleOption(role);
        });
    });
    
    // Setup gender selection
    document.querySelectorAll('.gender-option').forEach(option => {
        option.addEventListener('click', function() {
            const gender = this.textContent.trim().toLowerCase();
            selectGender(gender);
        });
    });
    
    // Setup step navigation
    window.nextStep = nextStep;
    window.prevStep = prevStep;
    window.selectRoleOption = selectRoleOption;
    window.selectGender = selectGender;
    window.submitRegistration = submitRegistration;
    
    // Setup password visibility
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirmPassword');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', checkPasswordStrength);
    }
    
    if (confirmInput) {
        confirmInput.addEventListener('input', checkPasswordMatch);
    }
}

// Role selection
function selectRoleOption(role) {
    selectedRole = role;
    
    // Update UI
    document.querySelectorAll('.role-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    const selectedOpt = document.getElementById(role + 'Option');
    if (selectedOpt) {
        selectedOpt.classList.add('selected');
    }
    
    // Enable next button
    const nextBtn = document.getElementById('nextBtn1');
    if (nextBtn) nextBtn.disabled = false;
    
    // Update step 3 title
    updateStep3Title();
}

// Gender selection
function selectGender(gender) {
    selectedGender = gender;
    
    // Update UI
    document.querySelectorAll('.gender-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    document.querySelectorAll('.gender-option').forEach(opt => {
        if (opt.textContent.trim().toLowerCase() === gender) {
            opt.classList.add('selected');
        }
    });
}

// Step navigation
function nextStep() {
    // Validate current step
    if (currentStep === 1 && !selectedRole) {
        alert('Please select your role');
        return;
    }
    
    if (currentStep === 2 && !validateStep2()) {
        return;
    }
    
    // Go to next step
    document.getElementById('step' + currentStep).classList.remove('active');
    currentStep++;
    document.getElementById('step' + currentStep).classList.add('active');
    updateStepIndicator();
}

function prevStep() {
    if (currentStep > 1) {
        document.getElementById('step' + currentStep).classList.remove('active');
        currentStep--;
        document.getElementById('step' + currentStep).classList.add('active');
        updateStepIndicator();
    }
}

function updateStepIndicator() {
    // Update step circles
    document.querySelectorAll('.step-circle').forEach((circle, index) => {
        const stepNum = index + 1;
        
        if (stepNum < currentStep) {
            circle.classList.add('completed');
            circle.textContent = '✓';
        } else if (stepNum === currentStep) {
            circle.classList.add('active');
            circle.classList.remove('completed');
            circle.textContent = stepNum;
        } else {
            circle.classList.remove('active', 'completed');
            circle.textContent = stepNum;
        }
    });
}

function updateStep3Title() {
    if (!selectedRole) return;
    
    const title = document.getElementById('step3Title');
    const subtitle = document.getElementById('step3Subtitle');
    const patientForm = document.getElementById('patientForm');
    const doctorForm = document.getElementById('doctorForm');
    
    if (selectedRole === 'patient') {
        if (title) title.textContent = 'Patient Information';
        if (subtitle) subtitle.textContent = 'Complete your health profile';
        if (patientForm) patientForm.classList.add('active');
        if (doctorForm) doctorForm.classList.remove('active');
    } else {
        if (title) title.textContent = 'Doctor Information';
        if (subtitle) subtitle.textContent = 'Complete your professional profile';
        if (doctorForm) doctorForm.classList.add('active');
        if (patientForm) patientForm.classList.remove('active');
    }
}

// Step 2 validation
function validateStep2() {
    const requiredFields = ['fullName', 'email', 'password', 'confirmPassword', 'age'];
    let valid = true;
    
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (field && !field.value.trim()) {
            showFieldError(field, 'This field is required');
            valid = false;
        } else if (field) {
            clearFieldError(field);
        }
    }
    
    // Email validation
    const emailField = document.getElementById('email');
    if (emailField && emailField.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value)) {
            showFieldError(emailField, 'Invalid email format');
            valid = false;
        }
    }
    
    // Age validation
    const ageField = document.getElementById('age');
    if (ageField && ageField.value) {
        const age = parseInt(ageField.value);
        if (age < 1 || age > 120) {
            showFieldError(ageField, 'Age must be between 1 and 120');
            valid = false;
        }
    }
    
    // Password match
    if (!checkPasswordMatch()) {
        valid = false;
    }
    
    // Gender selection
    if (!selectedGender) {
        alert('Please select your gender');
        valid = false;
    }
    
    return valid;
}

// Password strength
function checkPasswordStrength() {
    const password = document.getElementById('password').value;
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    
    if (!strengthBar || !strengthText) return;
    
    let strength = 0;
    let color = '#ff4444';
    let text = 'Weak';
    
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    const width = strength * 25;
    strengthBar.style.width = width + '%';
    
    switch(strength) {
        case 1: color = '#ff4444'; text = 'Weak'; break;
        case 2: color = '#ffaa44'; text = 'Fair'; break;
        case 3: color = '#44aaff'; text = 'Good'; break;
        case 4: color = '#00ffaa'; text = 'Strong'; break;
    }
    
    strengthBar.style.background = color;
    strengthText.textContent = text;
    strengthText.style.color = color;
}

// Password match
function checkPasswordMatch() {
    const password = document.getElementById('password');
    const confirm = document.getElementById('confirmPassword');
    
    if (!password || !confirm) return true;
    
    if (password.value !== confirm.value) {
        showFieldError(confirm, 'Passwords do not match');
        return false;
    } else {
        clearFieldError(confirm);
        return true;
    }
}

// Field error handling
function showFieldError(field, message) {
    field.style.borderBottomColor = '#ff4444';
    
    let errorElement = field.parentNode.querySelector('.field-error');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        field.parentNode.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
    errorElement.style.cssText = `
        color: #ff4444;
        font-size: 0.9rem;
        margin-top: 5px;
    `;
}

function clearFieldError(field) {
    field.style.borderBottomColor = '';
    
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) errorElement.remove();
}

// Main registration function
async function submitRegistration() {
    // Validate step 3
    if (!validateStep3()) {
        return;
    }
    
    // Check terms
    const termsCheckbox = document.getElementById('termsCheckbox');
    if (!termsCheckbox || !termsCheckbox.checked) {
        alert('Please accept the terms and conditions');
        return;
    }
    
    // Show loading
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
    }
    
    try {
        // Collect data
        const userData = collectUserData();
        console.log('Registering:', userData);
        
        // 1. Create auth user - MUST include role in metadata
        const { data: authData, error: authError } = await window.supaClient.auth.signUp({
            email: userData.email,
            password: userData.password,
            options: {
                data: {
                    full_name: userData.fullName,
                    age: userData.age,
                    gender: userData.gender,
                    role: userData.role  // CRITICAL: This must be included
                }
            }
        });
        
        if (authError) throw authError;
        
        console.log('✅ Auth user created:', authData.user.email);
        console.log('✅ Role saved in metadata:', userData.role);
        
        // 2. Add to users table
        const { error: userError } = await window.supaClient
            .from('users')
            .insert([{
                id: authData.user.id,
                email: userData.email,
                full_name: userData.fullName,
                age: userData.age,
                gender: userData.gender,
                role: userData.role
            }]);
        
        if (userError) console.warn('User table error:', userError);
        else console.log('✅ Added to users table');
        
        // 3. Add to role-specific table
        if (userData.role === 'patient') {
            const { error: patientError } = await window.supaClient
                .from('patients')
                .insert([{
                    user_id: authData.user.id,
                    city: userData.city,
                    symptoms: userData.symptoms || null
                }]);
            
            if (patientError) console.warn('Patient table error:', patientError);
            else console.log('✅ Added to patients table');
        } else {
            const { error: doctorError } = await window.supaClient
                .from('doctors')
                .insert([{
                    user_id: authData.user.id,
                    specialization: userData.specialization,
                    experience: userData.experience,
                    license_number: userData.licenseNumber
                }]);
            
            if (doctorError) console.warn('Doctor table error:', doctorError);
            else console.log('✅ Added to doctors table');
        }
        
        // Show success
        if (submitBtn) {
            submitBtn.classList.remove('loading');
            submitBtn.classList.add('success');
        }
        
        // Show success modal
        showSuccessModal(userData.role);
        
        // Auto-login after registration
        setTimeout(async () => {
            try {
                const { data: loginData, error: loginError } = await window.supaClient.auth.signInWithPassword({
                    email: userData.email,
                    password: userData.password
                });
                
                if (loginError) {
                    console.warn('Auto-login failed:', loginError);
                    // Redirect to login page
                    window.location.href = 'login.html?registered=true';
                } else {
                    console.log('✅ Auto-login successful');
                    // supabase-config.js will handle redirect based on role
                }
            } catch (loginErr) {
                console.warn('Auto-login error:', loginErr);
                window.location.href = 'login.html?registered=true';
            }
        }, 2000);
        
    } catch (error) {
        console.error('❌ Registration error:', error);
        
        if (submitBtn) {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
        
        alert('Registration failed: ' + error.message);
    }
}

// Collect user data
function collectUserData() {
    const data = {
        role: selectedRole,
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        fullName: document.getElementById('fullName').value.trim(),
        age: parseInt(document.getElementById('age').value),
        gender: selectedGender
    };
    
    if (selectedRole === 'patient') {
        data.city = document.getElementById('city').value.trim();
        data.symptoms = document.getElementById('symptoms').value.trim();
    } else {
        data.specialization = document.getElementById('specialization').value.trim();
        data.experience = parseInt(document.getElementById('experience').value);
        data.licenseNumber = document.getElementById('licenseNumber').value.trim();
    }
    
    return data;
}

// Step 3 validation
function validateStep3() {
    if (selectedRole === 'patient') {
        const city = document.getElementById('city').value.trim();
        if (!city) {
            alert('Please enter your city');
            return false;
        }
    } else {
        const required = ['specialization', 'experience', 'licenseNumber'];
        for (const fieldId of required) {
            const field = document.getElementById(fieldId);
            if (field && !field.value.trim()) {
                alert('Please fill all doctor information fields');
                return false;
            }
        }
    }
    return true;
}

// Success modal
function showSuccessModal(role) {
    const modal = document.getElementById('successModal');
    const message = document.getElementById('successMessage');
    
    if (modal && message) {
        const msg = role === 'patient' 
            ? 'Welcome to HealthCare Connect! You can now book appointments with doctors.'
            : 'Welcome Doctor! Your profile is under review and will be activated soon.';
        
        message.textContent = msg;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// Redirect to login
function goToLogin() {
    const modal = document.getElementById('successModal');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
    window.location.href = 'login.html';
}

// Make functions global
window.goToLogin = goToLogin;

console.log('✅ Register.js loaded successfully');