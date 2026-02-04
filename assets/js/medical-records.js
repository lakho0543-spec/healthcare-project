// Medical Records Management System
let medicalRecords = [];
let selectedFile = null;

document.addEventListener('DOMContentLoaded', async function() {
    console.log('📁 Medical Records page loading...');
    
    try {
        showLoading(true);
        
        // Check authentication
        const { session } = await window.supabaseUtils.getSession();
        if (!session) {
            window.location.href = 'login.html';
            return;
        }
        
        // Load records
        await loadMedicalRecords();
        
        // Show content
        showLoading(false);
        document.getElementById('dashboardContainer').style.display = 'flex';
        
    } catch (error) {
        console.error('❌ Failed to load medical records:', error);
        showError('Failed to load medical records');
        showLoading(false);
    }
});

// Load medical records from database
async function loadMedicalRecords() {
    try {
        const { session } = await window.supabaseUtils.getSession();
        
        // Get patient ID
        const { data: patient, error: patientError } = await window.supabaseClient
            .from('patients')
            .select('id')
            .eq('user_id', session.user.id)
            .single();
        
        if (patientError) throw patientError;
        
        // Fetch records
        const { data: records, error } = await window.supabaseClient
            .from('medical_records')
            .select('*')
            .eq('patient_id', patient.id)
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        medicalRecords = records || [];
        renderMedicalRecords();
        updateSummary();
        
    } catch (error) {
        console.error('❌ Error loading records:', error);
        // Load demo data for testing
        loadDemoRecords();
    }
}

// Load demo records for testing
function loadDemoRecords() {
    medicalRecords = [
        {
            id: 1,
            title: 'Blood Test Report',
            type: 'lab',
            file_name: 'blood_test_jan2024.pdf',
            file_size: '2.4 MB',
            date: '2024-01-15',
            doctor: 'Dr. Sarah Johnson',
            notes: 'Complete blood count results',
            created_at: '2024-01-15T10:30:00'
        },
        {
            id: 2,
            title: 'X-Ray Chest Scan',
            type: 'xray',
            file_name: 'chest_xray_dec2023.jpg',
            file_size: '3.8 MB',
            date: '2023-12-20',
            doctor: 'Dr. Michael Chen',
            notes: 'Clear lungs, no abnormalities',
            created_at: '2023-12-20T14:15:00'
        },
        {
            id: 3,
            title: 'Prescription - Antibiotics',
            type: 'prescription',
            file_name: 'prescription_amoxicillin.pdf',
            file_size: '1.2 MB',
            date: '2024-01-05',
            doctor: 'Dr. Emily Brown',
            notes: '10-day course, take with food',
            created_at: '2024-01-05T09:45:00'
        }
    ];
    
    renderMedicalRecords();
    updateSummary();
}

// Render medical records
function renderMedicalRecords() {
    const container = document.getElementById('recordsGrid');
    const emptyState = document.getElementById('emptyRecords');
    
    if (medicalRecords.length === 0) {
        emptyState.style.display = 'block';
        container.innerHTML = '';
        return;
    }
    
    emptyState.style.display = 'none';
    
    let html = '';
    medicalRecords.forEach(record => {
        const icon = getRecordIcon(record.type);
        const typeName = getTypeName(record.type);
        
        html += `
            <div class="record-card">
                <div class="record-header">
                    <div class="record-icon">
                        <i class="${icon}"></i>
                    </div>
                    <div class="record-info">
                        <h4>${record.title}</h4>
                        <p class="record-type">
                            <i class="fas fa-tag"></i> ${typeName}
                        </p>
                    </div>
                </div>
                <div class="record-body">
                    <div class="record-details">
                        <div class="record-detail">
                            <i class="fas fa-calendar"></i>
                            <span>Date: ${record.date}</span>
                        </div>
                        ${record.doctor ? `
                        <div class="record-detail">
                            <i class="fas fa-user-md"></i>
                            <span>Doctor: ${record.doctor}</span>
                        </div>` : ''}
                        <div class="record-detail">
                            <i class="fas fa-file"></i>
                            <span>Size: ${record.file_size}</span>
                        </div>
                        ${record.notes ? `
                        <div class="record-detail">
                            <i class="fas fa-notes-medical"></i>
                            <span>Notes: ${record.notes}</span>
                        </div>` : ''}
                    </div>
                    <div class="record-actions">
                        <button class="btn-view" onclick="viewRecord(${record.id})">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="btn-download" onclick="downloadRecord(${record.id})">
                            <i class="fas fa-download"></i> Download
                        </button>
                        <button class="btn-share" onclick="shareRecord(${record.id})">
                            <i class="fas fa-share"></i> Share
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Get record icon based on type
function getRecordIcon(type) {
    const icons = {
        'lab': 'fas fa-flask',
        'prescription': 'fas fa-prescription',
        'xray': 'fas fa-x-ray',
        'doctor': 'fas fa-user-md',
        'vaccination': 'fas fa-syringe',
        'insurance': 'fas fa-file-invoice',
        'other': 'fas fa-file-medical'
    };
    return icons[type] || 'fas fa-file-medical';
}

// Get type name
function getTypeName(type) {
    const names = {
        'lab': 'Lab Report',
        'prescription': 'Prescription',
        'xray': 'X-Ray/Scan',
        'doctor': 'Doctor Notes',
        'vaccination': 'Vaccination Record',
        'insurance': 'Insurance Document',
        'other': 'Other'
    };
    return names[type] || 'Medical Record';
}

// Update summary
function updateSummary() {
    document.getElementById('totalRecords').textContent = medicalRecords.length;
    
    // Calculate PDFs and images (demo)
    const pdfCount = medicalRecords.filter(r => r.file_name?.endsWith('.pdf')).length;
    const imageCount = medicalRecords.filter(r => 
        r.file_name?.match(/\.(jpg|jpeg|png|gif)$/i)).length;
    
    document.getElementById('pdfCount').textContent = pdfCount;
    document.getElementById('imageCount').textContent = imageCount;
    document.getElementById('storageUsed').textContent = '5.4 MB'; // Demo
}

// Open upload modal
function openUploadModal() {
    document.getElementById('uploadModal').classList.add('show');
    // Set today's date as default
    document.getElementById('recordDate').valueAsDate = new Date();
}

// Close upload modal
function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('show');
    document.getElementById('uploadForm').reset();
    document.getElementById('filePreview').classList.remove('show');
    selectedFile = null;
}

// Trigger file input
function triggerFileInput() {
    document.getElementById('fileInput').click();
}

// Handle file selection
document.getElementById('fileInput')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    selectedFile = file;
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        selectedFile = null;
        this.value = '';
        return;
    }
    
    // Show file preview
    const preview = document.getElementById('filePreview');
    preview.classList.add('show');
    preview.innerHTML = `
        <div class="file-info">
            <div class="file-icon">
                <i class="fas fa-file-pdf"></i>
            </div>
            <div class="file-details">
                <h5>${file.name}</h5>
                <p>${(file.size / (1024 * 1024)).toFixed(2)} MB</p>
            </div>
            <button class="btn-remove" onclick="removeSelectedFile()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
});

// Remove selected file
function removeSelectedFile() {
    selectedFile = null;
    document.getElementById('fileInput').value = '';
    document.getElementById('filePreview').classList.remove('show');
}

// Upload medical record
async function uploadMedicalRecord() {
    if (!selectedFile) {
        alert('Please select a file to upload');
        return;
    }
    
    const title = document.getElementById('recordTitle').value.trim();
    const type = document.getElementById('recordType').value;
    const date = document.getElementById('recordDate').value;
    
    if (!title || !type || !date) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Show loading
    const uploadBtn = document.getElementById('uploadBtn');
    const originalText = uploadBtn.innerHTML;
    uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
    uploadBtn.disabled = true;
    
    try {
        const { session } = await window.supabaseUtils.getSession();
        
        // Get patient ID
        const { data: patient, error: patientError } = await window.supabaseClient
            .from('patients')
            .select('id')
            .eq('user_id', session.user.id)
            .single();
        
        if (patientError) throw patientError;
        
        // Upload file to Supabase Storage
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substr(2)}.${fileExt}`;
        const filePath = `medical-records/${session.user.id}/${fileName}`;
        
        const { error: uploadError } = await window.supabaseClient.storage
            .from('medical-records')
            .upload(filePath, selectedFile);
        
        if (uploadError) throw uploadError;
        
        // Get file URL
        const { data: { publicUrl } } = window.supabaseClient.storage
            .from('medical-records')
            .getPublicUrl(filePath);
        
        // Save record to database
        const recordData = {
            patient_id: patient.id,
            title: title,
            type: type,
            file_name: selectedFile.name,
            file_url: publicUrl,
            file_size: `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`,
            date: date,
            doctor: document.getElementById('recordDoctor').value.trim() || null,
            condition: document.getElementById('recordCondition').value.trim() || null,
            notes: document.getElementById('recordNotes').value.trim() || null
        };
        
        const { data, error } = await window.supabaseClient
            .from('medical_records')
            .insert([recordData])
            .select()
            .single();
        
        if (error) throw error;
        
        // Add to local array and re-render
        medicalRecords.unshift(data);
        renderMedicalRecords();
        updateSummary();
        
        // Show success
        alert('✅ Medical record uploaded successfully!');
        closeUploadModal();
        
    } catch (error) {
        console.error('❌ Upload error:', error);
        alert('Failed to upload medical record: ' + error.message);
    } finally {
        uploadBtn.innerHTML = originalText;
        uploadBtn.disabled = false;
    }
}

// View record details
function viewRecord(id) {
    const record = medicalRecords.find(r => r.id === id);
    if (!record) return;
    
    const modal = document.getElementById('recordDetailModal');
    const content = document.getElementById('recordDetailContent');
    
    content.innerHTML = `
        <div class="record-detail-view">
            <div class="detail-header">
                <div class="detail-icon">
                    <i class="${getRecordIcon(record.type)}"></i>
                </div>
                <div class="detail-info">
                    <h2>${record.title}</h2>
                    <p class="detail-type">${getTypeName(record.type)}</p>
                </div>
            </div>
            
            <div class="detail-body">
                <div class="detail-section">
                    <h3><i class="fas fa-info-circle"></i> Record Information</h3>
                    <div class="info-grid">
                        <div class="info-item">
                            <label><i class="fas fa-calendar"></i> Date</label>
                            <p>${record.date}</p>
                        </div>
                        ${record.doctor ? `
                        <div class="info-item">
                            <label><i class="fas fa-user-md"></i> Doctor</label>
                            <p>${record.doctor}</p>
                        </div>` : ''}
                        ${record.condition ? `
                        <div class="info-item">
                            <label><i class="fas fa-stethoscope"></i> Condition</label>
                            <p>${record.condition}</p>
                        </div>` : ''}
                        <div class="info-item">
                            <label><i class="fas fa-file"></i> File</label>
                            <p>${record.file_name} (${record.file_size})</p>
                        </div>
                        <div class="info-item">
                            <label><i class="fas fa-clock"></i> Uploaded</label>
                            <p>${new Date(record.created_at).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>
                
                ${record.notes ? `
                <div class="detail-section">
                    <h3><i class="fas fa-notes-medical"></i> Notes</h3>
                    <p class="notes-content">${record.notes}</p>
                </div>` : ''}
                
                <div class="detail-section">
                    <h3><i class="fas fa-file-alt"></i> File Preview</h3>
                    <div class="file-preview-section">
                        ${record.file_name.match(/\.(pdf)$/i) ? `
                        <iframe src="${record.file_url}" width="100%" height="500px"></iframe>
                        ` : record.file_name.match(/\.(jpg|jpeg|png|gif)$/i) ? `
                        <img src="${record.file_url}" alt="${record.title}" style="max-width: 100%; border-radius: 10px;">
                        ` : `
                        <div class="no-preview">
                            <i class="fas fa-file-alt"></i>
                            <p>No preview available for this file type</p>
                        </div>
                        `}
                    </div>
                </div>
            </div>
            
            <div class="detail-actions">
                <button class="btn-primary" onclick="downloadRecord(${record.id})">
                    <i class="fas fa-download"></i> Download File
                </button>
                <button class="btn-secondary" onclick="shareRecord(${record.id})">
                    <i class="fas fa-share"></i> Share with Doctor
                </button>
            </div>
        </div>
    `;
    
    modal.classList.add('show');
}

// Close record detail
function closeRecordDetail() {
    document.getElementById('recordDetailModal').classList.remove('show');
}

// Download record
function downloadRecord(id) {
    const record = medicalRecords.find(r => r.id === id);
    if (!record) return;
    
    // In real app, this would trigger actual download
    alert(`📥 Downloading: ${record.title}\n\nThis would download the file in a real application.`);
    
    // Demo: Create a fake download link
    const link = document.createElement('a');
    link.href = record.file_url || '#';
    link.download = record.file_name;
    link.click();
}

// Share record
function shareRecord(id) {
    const record = medicalRecords.find(r => r.id === id);
    if (!record) return;
    
    alert(`🔗 Share Record: ${record.title}\n\nFeature: Share medical record with doctors or family members`);
}

// Filter records
function filterRecords() {
    const searchTerm = document.getElementById('searchRecords').value.toLowerCase();
    const typeFilter = document.getElementById('recordTypeFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    
    // Implement filtering logic here
    alert('🔍 Filter functionality will be implemented here');
}

// Show/hide loading
function showLoading(show) {
    const loadingScreen = document.getElementById('loadingScreen');
    loadingScreen.style.display = show ? 'flex' : 'none';
}

// Show error
function showError(message) {
    alert('Error: ' + message);
}

// Logout function
async function logout() {
    if (confirm('Are you sure you want to logout?')) {
        try {
            await window.supabaseUtils.signOut();
            window.location.href = '../index.html';
        } catch (error) {
            console.error('Logout error:', error);
            window.location.href = '../index.html';
        }
    }
}

// Make functions globally available
window.openUploadModal = openUploadModal;
window.closeUploadModal = closeUploadModal;
window.triggerFileInput = triggerFileInput;
window.removeSelectedFile = removeSelectedFile;
window.uploadMedicalRecord = uploadMedicalRecord;
window.viewRecord = viewRecord;
window.closeRecordDetail = closeRecordDetail;
window.downloadRecord = downloadRecord;
window.shareRecord = shareRecord;
window.filterRecords = filterRecords;
window.logout = logout;