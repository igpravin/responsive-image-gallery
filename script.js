// Image Gallery Modal Functionality
class ImageGallery {
    constructor() {
        this.currentImageIndex = 0;
        this.images = [];
        this.modal = document.getElementById('imageModal');
        this.modalImage = document.getElementById('modalImage');
        this.modalCaption = document.getElementById('modalCaption');
        this.modalCounter = document.getElementById('modalCounter');
        this.closeBtn = document.getElementById('closeModal');
        this.prevBtn = document.getElementById('prevImage');
        this.nextBtn = document.getElementById('nextImage');
        this.modalOverlay = document.getElementById('modalOverlay');
        
        this.init();
    }
    
    init() {
        this.collectImages();
        this.bindEvents();
        this.preloadImages();
    }
    
    // Collect all gallery images and their data
    collectImages() {
        const galleryItems = document.querySelectorAll('.gallery-item');
        this.images = Array.from(galleryItems).map((item, index) => {
            const img = item.querySelector('.gallery-image');
            return {
                src: img.src,
                alt: img.alt,
                index: index
            };
        });
    }
    
    // Preload images for better performance
    preloadImages() {
        this.images.forEach(imageData => {
            const img = new Image();
            img.src = imageData.src;
        });
    }
    
    // Bind all event listeners
    bindEvents() {
        // Gallery item click events
        document.querySelectorAll('.gallery-item').forEach((item, index) => {
            item.addEventListener('click', () => this.openModal(index));
            
            // Add keyboard accessibility
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openModal(index);
                }
            });
            
            // Make gallery items focusable
            item.setAttribute('tabindex', '0');
        });
        
        // Modal close events
        this.closeBtn.addEventListener('click', () => this.closeModal());
        this.modalOverlay.addEventListener('click', () => this.closeModal());
        
        // Navigation events
        this.prevBtn.addEventListener('click', () => this.previousImage());
        this.nextBtn.addEventListener('click', () => this.nextImage());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Touch/swipe events for mobile
        this.addTouchEvents();
        
        // Prevent modal content from closing modal when clicked
        document.querySelector('.modal-content').addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        // Window resize event to adjust modal layout
        window.addEventListener('resize', () => this.adjustModalLayout());
    }
    
    // Open modal with specific image
    openModal(index) {
        this.currentImageIndex = index;
        this.updateModalContent();
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        
        // Focus on modal for keyboard navigation
        this.modal.focus();
        
        // Add animation delay
        setTimeout(() => {
            this.modalImage.style.opacity = '1';
        }, 100);
    }
    
    // Close modal
    closeModal() {
        this.modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        
        // Return focus to the gallery item that was clicked
        const galleryItems = document.querySelectorAll('.gallery-item');
        if (galleryItems[this.currentImageIndex]) {
            galleryItems[this.currentImageIndex].focus();
        }
    }
    
    // Navigate to previous image
    previousImage() {
        this.currentImageIndex = this.currentImageIndex === 0 
            ? this.images.length - 1 
            : this.currentImageIndex - 1;
        this.updateModalContent();
        this.addImageTransition('slide-right');
    }
    
    // Navigate to next image
    nextImage() {
        this.currentImageIndex = this.currentImageIndex === this.images.length - 1 
            ? 0 
            : this.currentImageIndex + 1;
        this.updateModalContent();
        this.addImageTransition('slide-left');
    }
    
    // Update modal content with current image
    updateModalContent() {
        const currentImage = this.images[this.currentImageIndex];
        
        // Add loading state
        this.modalImage.style.opacity = '0.5';
        
        // Create new image element to handle loading
        const newImg = new Image();
        newImg.onload = () => {
            this.modalImage.src = currentImage.src;
            this.modalImage.alt = currentImage.alt;
            this.modalCaption.textContent = currentImage.alt;
            this.modalCounter.textContent = `${this.currentImageIndex + 1} / ${this.images.length}`;
            
            // Restore opacity after loading
            this.modalImage.style.opacity = '1';
        };
        
        newImg.onerror = () => {
            this.modalCaption.textContent = 'Error loading image';
            this.modalImage.style.opacity = '1';
        };
        
        newImg.src = currentImage.src;
        
        // Update navigation button states
        this.updateNavigationButtons();
    }
    
    // Add smooth transition effects for image changes
    addImageTransition(direction) {
        this.modalImage.style.transform = direction === 'slide-left' 
            ? 'translateX(-20px)' 
            : 'translateX(20px)';
        
        setTimeout(() => {
            this.modalImage.style.transform = 'translateX(0)';
        }, 150);
    }
    
    // Update navigation button visibility/state
    updateNavigationButtons() {
        // Always show navigation buttons but could add logic to hide them
        // if there's only one image or for specific states
        this.prevBtn.style.display = this.images.length > 1 ? 'flex' : 'none';
        this.nextBtn.style.display = this.images.length > 1 ? 'flex' : 'none';
    }
    
    // Handle keyboard navigation
    handleKeyboard(e) {
        if (!this.modal.classList.contains('active')) return;
        
        switch(e.key) {
            case 'Escape':
                e.preventDefault();
                this.closeModal();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.previousImage();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.nextImage();
                break;
            case ' ':
                e.preventDefault();
                this.nextImage();
                break;
        }
    }
    
    // Add touch/swipe support for mobile devices
    addTouchEvents() {
        let startX = 0;
        let endX = 0;
        const minSwipeDistance = 50;
        
        this.modalImage.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });
        
        this.modalImage.addEventListener('touchmove', (e) => {
            e.preventDefault(); // Prevent scrolling while swiping
        }, { passive: false });
        
        this.modalImage.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            const swipeDistance = Math.abs(startX - endX);
            
            if (swipeDistance > minSwipeDistance) {
                if (startX > endX) {
                    // Swipe left - next image
                    this.nextImage();
                } else {
                    // Swipe right - previous image
                    this.previousImage();
                }
            }
        }, { passive: true });
    }
    
    // Adjust modal layout on window resize
    adjustModalLayout() {
        if (this.modal.classList.contains('active')) {
            // Recalculate modal content positioning if needed
            const modalContent = document.querySelector('.modal-content');
            const windowHeight = window.innerHeight;
            const windowWidth = window.innerWidth;
            
            // Adjust navigation button positions for small screens
            if (windowWidth < 480) {
                this.prevBtn.style.left = '10px';
                this.nextBtn.style.right = '10px';
            } else {
                this.prevBtn.style.left = '-80px';
                this.nextBtn.style.right = '-80px';
            }
        }
    }
    
    // Public method to add new images dynamically
    addImage(src, alt) {
        this.images.push({
            src: src,
            alt: alt,
            index: this.images.length
        });
        
        // Preload the new image
        const img = new Image();
        img.src = src;
    }
    
    // Public method to remove an image
    removeImage(index) {
        if (index >= 0 && index < this.images.length) {
            this.images.splice(index, 1);
            
            // Update indices
            this.images.forEach((img, i) => {
                img.index = i;
            });
            
            // Adjust current index if necessary
            if (this.currentImageIndex >= this.images.length) {
                this.currentImageIndex = this.images.length - 1;
            }
        }
    }
    
    // Get current image data
    getCurrentImage() {
        return this.images[this.currentImageIndex];
    }
    
    // Get all images data
    getAllImages() {
        return this.images;
    }
}

// Additional utility functions

// Lazy loading for gallery images (optional enhancement)
function initLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img.lazy').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Error handling for failed image loads
function handleImageErrors() {
    document.querySelectorAll('.gallery-image').forEach(img => {
        img.addEventListener('error', function() {
            this.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIG5vdCBmb3VuZDwvdGV4dD48L3N2Zz4=';
            this.alt = 'Image not found';
        });
    });
}

// Performance optimization: Throttle resize events
function throttle(func, delay) {
    let timeoutId;
    let lastExecTime = 0;
    return function (...args) {
        const currentTime = Date.now();
        
        if (currentTime - lastExecTime > delay) {
            func.apply(this, args);
            lastExecTime = currentTime;
        } else {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func.apply(this, args);
                lastExecTime = Date.now();
            }, delay - (currentTime - lastExecTime));
        }
    };
}

// Initialize the gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the image gallery
    const gallery = new ImageGallery();
    
    // Initialize additional features
    initLazyLoading();
    handleImageErrors();
    
    // Add throttled resize listener
    const throttledResize = throttle(() => {
        gallery.adjustModalLayout();
    }, 250);
    
    window.addEventListener('resize', throttledResize);
    
    // Expose gallery instance globally for debugging/external access
    window.imageGallery = gallery;
    
    // Add loading animation completion
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Service Worker registration for offline caching (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}