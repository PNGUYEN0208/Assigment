const availableIcons = [
    'bi-activity',
    'bi-broadcast',
    'bi-easel',
    'bi-bounding-box-circles',
    'bi-calendar-check',
    'bi-chat-square-text'
];

const availableAvatars = [
    'image/mat.jpg',
    'image/john.jpg',
    'image/saul.jpg',
    'image/sarah.jpg',
    'image/walter.jpg',
    'image/william.jpg'
];

const cmsManager = new CMSManager();
let currentEditingServiceId = null;
let currentEditingTestimonialId = null;

async function initAdmin() {
    await cmsManager.init();
    loadServices();
    loadTestimonials();
    setupEventListeners();
}

function setupEventListeners() {
    // Service form
    document.getElementById('serviceForm').addEventListener('submit', handleServiceSubmit);
    
    // Testimonial form
    document.getElementById('testimonialForm').addEventListener('submit', handleTestimonialSubmit);
}

function loadServices() {
    const services = cmsManager.getServices();
    const container = document.getElementById('servicesListAdmin');
    
    if (!services || services.length === 0) {
        container.innerHTML = '<div class="col-12"><p class="text-muted text-center">Chưa có service nào</p></div>';
        return;
    }
    
    container.innerHTML = services.map(service => `
        <div class="col-md-6 col-lg-4">
            <div class="card item-card h-100">
                <div class="card-body">
                    <div class="text-center mb-3">
                        <i class="${service.icon} fs-1 text-success"></i>
                    </div>
                    <h5 class="card-title text-center">${escapeHtml(service.title)}</h5>
                    <p class="card-text text-muted small">${escapeHtml(service.content)}</p>
                    <div class="d-flex gap-2 mt-3">
                        <button class="btn btn-sm btn-edit flex-fill" onclick="editService(${service.id})">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 16px; height: 16px; display: inline-block; vertical-align: middle;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                            </svg> Sửa
                        </button>
                        <button class="btn btn-sm btn-danger flex-fill" onclick="deleteService(${service.id})">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 16px; height: 16px; display: inline-block; vertical-align: middle;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg> Xóa
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

async function handleServiceSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('serviceTitle').value.trim();
    const content = document.getElementById('serviceContent').value.trim();
    
    if (!title || !content) {
        showNotification('Vui lòng điền đầy đủ thông tin', 'danger');
        return;
    }
    
    const services = cmsManager.getServices();
    const iconIndex = services.length % availableIcons.length;
    const icon = availableIcons[iconIndex];
    
    const serviceData = {
        title: title,
        content: content,
        icon: icon
    };
    
    try {
        if (currentEditingServiceId) {
            cmsManager.updateService(currentEditingServiceId, serviceData);
            showNotification('Cập nhật service thành công!', 'success');
            currentEditingServiceId = null;
        } else {
            cmsManager.addService(serviceData);
            showNotification('Thêm service thành công!', 'success');
        }
        
        document.getElementById('serviceForm').reset();
        document.getElementById('serviceFormTitle').innerHTML = '<i class="bi bi-plus-circle me-2"></i>Thêm Service mới';
        loadServices();
        updateMainPage();
        
    } catch (error) {
        showNotification('Có lỗi xảy ra: ' + error.message, 'danger');
    }
}

function editService(id) {
    const service = cmsManager.getServiceById(id);
    if (!service) return;
    
    currentEditingServiceId = id;
    document.getElementById('serviceTitle').value = service.title;
    document.getElementById('serviceContent').value = service.content;
    document.getElementById('serviceFormTitle').innerHTML = '<i class="bi bi-pencil me-2"></i>Sửa Service';
    
    document.getElementById('serviceForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteService(id) {
    if (confirm('Bạn có chắc muốn xóa service này?')) {
        cmsManager.deleteService(id);
        showNotification('Xóa service thành công!', 'success');
        loadServices();
        updateMainPage();
    }
}

function cancelServiceEdit() {
    currentEditingServiceId = null;
    document.getElementById('serviceForm').reset();
    document.getElementById('serviceFormTitle').innerHTML = '<i class="bi bi-plus-circle me-2"></i>Thêm Service mới';
}

function loadTestimonials() {
    const testimonials = cmsManager.getTestimonials();
    const container = document.getElementById('testimonialsListAdmin');
    
    if (!testimonials || testimonials.length === 0) {
        container.innerHTML = '<div class="col-12"><p class="text-muted text-center">Chưa có testimonial nào</p></div>';
        return;
    }
    
    container.innerHTML = testimonials.map(testimonial => `
        <div class="col-md-6 col-lg-4">
            <div class="card item-card testimonial-card h-100">
                <div class="card-body d-flex flex-column">
                    <div class="d-flex align-items-center mb-3">
                        <img src="${testimonial.avatar}" class="rounded-circle me-3" alt="${escapeHtml(testimonial.name)}" style="width: 50px; height: 50px; object-fit: cover;">
                        <div>
                            <h6 class="mb-0 card-title">${escapeHtml(testimonial.name)}</h6>
                            <small class="text-muted">${escapeHtml(testimonial.job)}</small>
                        </div>
                    </div>
                    <p class="card-text text-muted small flex-grow-1">${escapeHtml(testimonial.content)}</p>
                    <div class="d-flex gap-2 mt-auto">
                        <button class="btn btn-sm btn-edit flex-fill" onclick="editTestimonial(${testimonial.id})">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 16px; height: 16px; display: inline-block; vertical-align: middle;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                            </svg> Sửa
                        </button>
                        <button class="btn btn-sm btn-danger flex-fill" onclick="deleteTestimonial(${testimonial.id})">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 16px; height: 16px; display: inline-block; vertical-align: middle;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg> Xóa
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

async function handleTestimonialSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('testimonialName').value.trim();
    const job = document.getElementById('testimonialJob').value.trim();
    const content = document.getElementById('testimonialContent').value.trim();
    
    if (!name || !job || !content) {
        showNotification('Vui lòng điền đầy đủ thông tin', 'danger');
        return;
    }
    
    const testimonials = cmsManager.getTestimonials();
    const avatarIndex = testimonials.length % availableAvatars.length;
    const avatar = availableAvatars[avatarIndex];
    
    const testimonialData = {
        name: name,
        job: job,
        content: content,
        avatar: avatar
    };
    
    try {
        if (currentEditingTestimonialId) {
            cmsManager.updateTestimonial(currentEditingTestimonialId, testimonialData);
            showNotification('Cập nhật testimonial thành công!', 'success');
            currentEditingTestimonialId = null;
        } else {
            cmsManager.addTestimonial(testimonialData);
            showNotification('Thêm testimonial thành công!', 'success');
        }
        
        document.getElementById('testimonialForm').reset();
        document.getElementById('testimonialFormTitle').innerHTML = '<i class="bi bi-plus-circle me-2"></i>Thêm Testimonial mới';
        loadTestimonials();
        updateMainPage();
        
    } catch (error) {
        showNotification('Có lỗi xảy ra: ' + error.message, 'danger');
    }
}

function editTestimonial(id) {
    const testimonial = cmsManager.getTestimonialById(id);
    if (!testimonial) return;
    
    currentEditingTestimonialId = id;
    document.getElementById('testimonialName').value = testimonial.name;
    document.getElementById('testimonialJob').value = testimonial.job;
    document.getElementById('testimonialContent').value = testimonial.content;
    document.getElementById('testimonialFormTitle').innerHTML = '<i class="bi bi-pencil me-2"></i>Sửa Testimonial';
    
    document.getElementById('testimonialForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteTestimonial(id) {
    if (confirm('Bạn có chắc muốn xóa testimonial này?')) {
        cmsManager.deleteTestimonial(id);
        showNotification('Xóa testimonial thành công!', 'success');
        loadTestimonials();
        updateMainPage();
    }
}

function cancelTestimonialEdit() {
    currentEditingTestimonialId = null;
    document.getElementById('testimonialForm').reset();
    document.getElementById('testimonialFormTitle').innerHTML = '<i class="bi bi-plus-circle me-2"></i>Thêm Testimonial mới';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
    toast.style.zIndex = '9999';
    toast.style.minWidth = '300px';
    toast.innerHTML = `
        <i class="bi bi-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 150);
    }, 3000);
}

function updateMainPage() {
    window.dispatchEvent(new Event('storage'));
}

async function resetData() {
    if (confirm('Bạn có chắc muốn reset toàn bộ dữ liệu về mặc định? Hành động này không thể hoàn tác!')) {
        await cmsManager.resetData();
        loadServices();
        loadTestimonials();
        showNotification('Reset dữ liệu thành công!', 'success');
        updateMainPage();
    }
}

document.addEventListener('DOMContentLoaded', initAdmin);
