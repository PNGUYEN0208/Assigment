/**
 * Content Renderer - Tách biệt data và presentation
 * Load dữ liệu từ JSON và render ra HTML với real-time update
 */

class ContentRenderer {
    constructor() {
        this.data = null;
    }

    /**
     * Load dữ liệu từ localStorage hoặc JSON file
     */
    async loadData() {
        try {
            // Ưu tiên lấy từ localStorage (CMS data)
            const localData = localStorage.getItem('cmsData');
            if (localData) {
                this.data = JSON.parse(localData);
                return this.data;
            }

            // Fallback: load từ JSON file
            const response = await fetch('data/content.json');
            this.data = await response.json();
            return this.data;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    }

    /**
     * Render Services section
     */
    renderServices(containerId = 'servicesContainer') {
        const container = document.getElementById(containerId);
        if (!container || !this.data?.services) return;

        container.innerHTML = this.data.services.map(service => `
            <div class="col-lg-4 col-md-6">
                <div class="bg-white border rounded p-4 h-100 text-center shadow-sm">
                    <div class="d-inline-flex align-items-center justify-content-center bg-success text-white rounded p-3 mb-3" style="width: 60px; height: 60px;">
                        <i class="bi ${service.icon} fs-4"></i>
                    </div>
                    <h5 class="fw-bold text-secondary mb-3">${this.escapeHtml(service.title)}</h5>
                    <p class="text-secondary mb-0">${this.escapeHtml(service.content)}</p>
                </div>
            </div>
        `).join('');
    }

    /**
     * Render Testimonials section
     */
    renderTestimonials(containerId = 'testimonialsContainer') {
        const container = document.getElementById(containerId);
        if (!container || !this.data?.testimonials) return;

        // Chia testimonials thành các nhóm 3 items
        const itemsPerSlide = 3;
        const slides = [];
        for (let i = 0; i < this.data.testimonials.length; i += itemsPerSlide) {
            slides.push(this.data.testimonials.slice(i, i + itemsPerSlide));
        }

        // Render carousel
        const carouselInner = slides.map((slide, slideIndex) => `
            <div class="carousel-item ${slideIndex === 0 ? 'active' : ''}">
                <div class="row justify-content-center">
                    <div class="col-lg-10">
                        <div class="row g-4">
                            ${slide.map(testimonial => `
                                <div class="col-md-4">
                                    <div class="bg-light p-4 rounded h-100">
                                        <div class="mb-3">
                                            <i class="bi bi-quote fs-3 text-secondary"></i>
                                        </div>
                                        <p class="text-secondary fst-italic mb-4">${this.escapeHtml(testimonial.content)}</p>
                                        <div class="d-flex align-items-center">
                                            <img src="${testimonial.avatar}" class="rounded-circle me-3" alt="${this.escapeHtml(testimonial.name)}" style="width: 60px; height: 60px;">
                                            <div>
                                                <h6 class="mb-0 fw-bold">${this.escapeHtml(testimonial.name)}</h6>
                                                <small class="text-secondary">${this.escapeHtml(testimonial.job)}</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // Render indicators
        const indicators = slides.map((_, index) => `
            <button type="button" 
                    data-bs-target="#testimonialsCarousel" 
                    data-bs-slide-to="${index}" 
                    class="${index === 0 ? 'active' : ''} bg-success" 
                    aria-current="${index === 0 ? 'true' : 'false'}" 
                    aria-label="Slide ${index + 1}">
            </button>
        `).join('');

        container.innerHTML = `
            <div id="testimonialsCarousel" class="carousel slide" data-bs-ride="carousel">
                <div class="carousel-inner">
                    ${carouselInner}
                </div>
                <div class="carousel-indicators position-relative mt-4" style="bottom: auto;">
                    ${indicators}
                </div>
            </div>
        `;

        // Re-initialize Bootstrap carousel
        if (typeof bootstrap !== 'undefined') {
            const carouselElement = document.getElementById('testimonialsCarousel');
            new bootstrap.Carousel(carouselElement, {
                interval: 5000,
                wrap: true
            });
        }
    }

    /**
     * Escape HTML để tránh XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Initialize - Load và render tất cả sections với real-time update
     */
    async init() {
        await this.loadData();
        if (this.data) {
            this.renderServices();
            this.renderTestimonials();
        }
        
        // Listen for storage changes (khi admin cập nhật)
        window.addEventListener('storage', async () => {
            await this.loadData();
            this.renderServices();
            this.renderTestimonials();
        });
    }
}

// Auto initialize khi DOM loaded
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        const renderer = new ContentRenderer();
        renderer.init();
    });
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ContentRenderer;
}
