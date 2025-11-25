/**
 * CMS Manager - Quản lý dữ liệu Services và Testimonials
 * Lưu trữ vào localStorage và đồng bộ với JSON
 */
class CMSManager {
    constructor() {
        this.storageKey = 'cmsData';
        this.data = null;
    }

    /**
     * Khởi tạo dữ liệu từ localStorage hoặc JSON file
     */
    async init() {
        const localData = localStorage.getItem(this.storageKey);
        
        if (localData) {
            this.data = JSON.parse(localData);
        } else {
            try {
                const response = await fetch('data/content.json');
                this.data = await response.json();
                this.saveToLocalStorage();
            } catch (error) {
                console.error('Error loading data:', error);
                this.data = { 
                    services: [], 
                    testimonials: []
                };
            }
        }
        return this.data;
    }

    /**
     * Lưu dữ liệu vào localStorage
     */
    saveToLocalStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    }

    /**
     * Reset về dữ liệu gốc từ JSON
     */
    async resetData() {
        try {
            const response = await fetch('data/content.json');
            this.data = await response.json();
            this.saveToLocalStorage();
            return this.data;
        } catch (error) {
            console.error('Error resetting data:', error);
            return null;
        }
    }

    // ==================== SERVICES MANAGEMENT ====================

    /**
     * Lấy danh sách services
     */
    getServices() {
        return this.data?.services || [];
    }

    /**
     * Thêm service mới
     */
    addService(service) {
        if (!this.data.services) this.data.services = [];
        
        const newService = {
            id: Date.now(),
            icon: service.icon || 'bi-star',
            title: service.title,
            content: service.content
        };
        
        this.data.services.push(newService);
        this.saveToLocalStorage();
        return newService;
    }

    /**
     * Cập nhật service
     */
    updateService(id, updatedService) {
        const index = this.data.services.findIndex(s => s.id === id);
        if (index !== -1) {
            this.data.services[index] = {
                ...this.data.services[index],
                ...updatedService
            };
            this.saveToLocalStorage();
            return this.data.services[index];
        }
        return null;
    }

    /**
     * Xóa service
     */
    deleteService(id) {
        const index = this.data.services.findIndex(s => s.id === id);
        if (index !== -1) {
            this.data.services.splice(index, 1);
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    /**
     * Lấy service theo ID
     */
    getServiceById(id) {
        return this.data.services.find(s => s.id === id);
    }

    // ==================== TESTIMONIALS MANAGEMENT ====================

    /**
     * Lấy danh sách testimonials
     */
    getTestimonials() {
        return this.data?.testimonials || [];
    }

    /**
     * Thêm testimonial mới
     */
    addTestimonial(testimonial) {
        if (!this.data.testimonials) this.data.testimonials = [];
        
        const newTestimonial = {
            id: Date.now(),
            name: testimonial.name,
            job: testimonial.job,
            content: testimonial.content,
            avatar: testimonial.avatar
        };
        
        this.data.testimonials.push(newTestimonial);
        this.saveToLocalStorage();
        return newTestimonial;
    }

    /**
     * Cập nhật testimonial
     */
    updateTestimonial(id, updatedTestimonial) {
        const index = this.data.testimonials.findIndex(t => t.id === id);
        if (index !== -1) {
            this.data.testimonials[index] = {
                ...this.data.testimonials[index],
                ...updatedTestimonial
            };
            this.saveToLocalStorage();
            return this.data.testimonials[index];
        }
        return null;
    }

    /**
     * Xóa testimonial
     */
    deleteTestimonial(id) {
        const index = this.data.testimonials.findIndex(t => t.id === id);
        if (index !== -1) {
            this.data.testimonials.splice(index, 1);
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    /**
     * Lấy testimonial theo ID
     */
    getTestimonialById(id) {
        return this.data.testimonials.find(t => t.id === id);
    }
}
