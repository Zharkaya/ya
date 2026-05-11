// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all sections
document.querySelectorAll('section').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(20px)';
    section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(section);
});

// Plane animation on scroll
const planeElement = document.querySelector('.grid-item-7');
if (planeElement) {
    const planeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-plane');
                planeObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.3
    });
    
    planeObserver.observe(planeElement);
}

// Grid items animation on scroll
const gridItems = document.querySelectorAll('.grid-item');
if (gridItems.length > 0) {
    const gridObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    gridItems.forEach(item => {
        gridObserver.observe(item);
    });
}

// Slider functionality
const slider = document.querySelector('.slider-track');
const prevBtn = document.querySelector('.slider-btn-prev');
const nextBtn = document.querySelector('.slider-btn-next');
const sliderCurrent = document.querySelector('.slider-current');
const sliderTotal = document.querySelector('.slider-total');

if (slider && prevBtn && nextBtn) {
    const cards = document.querySelectorAll('.slider-card');
    let currentIndex = 0;
    const totalCards = cards.length;
    let visibleCards = 3;
    let autoSlideInterval;

    // Function to get visible cards based on screen width
    function getVisibleCards() {
        if (window.innerWidth <= 768) {
            return 1;
        } else if (window.innerWidth <= 1033) {
            return 2;
        }
        return 3;
    }

    // Function to get card width
    function getCardWidth() {
        return cards[0].offsetWidth + 20; // card width + gap
    }

    // Update visibleCards on load and resize
    visibleCards = getVisibleCards();

    // Calculate total slides (positions, not cards)
    let totalSlides = totalCards - visibleCards + 1;
    
    // Initialize counter on page load
    if (sliderCurrent) {
        sliderCurrent.textContent = currentIndex + 1;
    }
    if (sliderTotal) {
        sliderTotal.textContent = totalSlides;
    }

    function updateSlider() {
        const cardWidth = getCardWidth();
        const offset = -currentIndex * cardWidth;
        slider.style.transform = `translateX(${offset}px)`;
        
        // Update counter
        if (sliderCurrent) {
            sliderCurrent.textContent = currentIndex + 1;
        }
    }

    function nextSlide() {
        currentIndex++;
        if (currentIndex > totalCards - visibleCards) {
            currentIndex = 0;
        }
        updateSlider();
    }

    function prevSlide() {
        currentIndex--;
        if (currentIndex < 0) {
            currentIndex = totalCards - visibleCards;
        }
        updateSlider();
    }

    // Auto-slide every 4 seconds
    function startAutoSlide() {
        autoSlideInterval = setInterval(nextSlide, 4000);
    }

    function stopAutoSlide() {
        clearInterval(autoSlideInterval);
    }

    // Event listeners
    nextBtn.addEventListener('click', () => {
        stopAutoSlide();
        nextSlide();
        startAutoSlide();
    });

    prevBtn.addEventListener('click', () => {
        stopAutoSlide();
        prevSlide();
        startAutoSlide();
    });

    // Start auto-slide
    startAutoSlide();

    // Pause on hover
    slider.addEventListener('mouseenter', stopAutoSlide);
    slider.addEventListener('mouseleave', startAutoSlide);

    // Handle window resize
    window.addEventListener('resize', () => {
        visibleCards = getVisibleCards();
        totalSlides = totalCards - visibleCards + 1;
        
        // Reset to first slide if current index is out of bounds
        if (currentIndex > totalCards - visibleCards) {
            currentIndex = 0;
        }
        
        // Update total counter
        if (sliderTotal) {
            sliderTotal.textContent = totalSlides;
        }
        
        updateSlider();
    });
}

// Grid Carousel functionality
const gridCarousel = document.querySelector('.grid-carousel');
const gridPrevBtn = document.querySelector('.grid-carousel-btn-prev');
const gridNextBtn = document.querySelector('.grid-carousel-btn-next');
const gridDotsContainer = document.querySelector('.grid-carousel-dots');

if (gridCarousel && gridPrevBtn && gridNextBtn && gridDotsContainer) {
    const gridItems = document.querySelectorAll('.grid-item');
    let currentSlideIndex = 0;
    let slides = [];
    let isCarouselActive = false;
    let dots = [];

    // Function to check if carousel should be active
    function shouldActivateCarousel() {
        return window.innerWidth <= 768;
    }

    // Group items by data-slide attribute
    function groupItemsBySlide() {
        slides = [];
        const slideMap = new Map();

        gridItems.forEach(item => {
            const slideNum = item.getAttribute('data-slide');
            if (!slideMap.has(slideNum)) {
                slideMap.set(slideNum, []);
            }
            slideMap.get(slideNum).push(item);
        });

        // Convert map to sorted array
        const sortedKeys = Array.from(slideMap.keys()).sort((a, b) => parseInt(a) - parseInt(b));
        sortedKeys.forEach(key => {
            slides.push(slideMap.get(key));
        });

        return slides.length;
    }

    // Create dots for pagination
    function createDots() {
        gridDotsContainer.innerHTML = '';
        dots = [];
        
        for (let i = 0; i < slides.length; i++) {
            const dot = document.createElement('div');
            dot.classList.add('grid-carousel-dot');
            if (i === 0) {
                dot.classList.add('active');
            }
            dot.addEventListener('click', () => goToSlide(i));
            gridDotsContainer.appendChild(dot);
            dots.push(dot);
        }
    }

    // Update button states
    function updateButtonStates() {
        // Disable prev button on first slide
        if (currentSlideIndex === 0) {
            gridPrevBtn.classList.add('disabled');
        } else {
            gridPrevBtn.classList.remove('disabled');
        }

        // Disable next button on last slide
        if (currentSlideIndex === slides.length - 1) {
            gridNextBtn.classList.add('disabled');
        } else {
            gridNextBtn.classList.remove('disabled');
        }
    }

    // Update dots
    function updateDots() {
        dots.forEach((dot, index) => {
            if (index === currentSlideIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    // Update slide visibility
    function updateGridCarousel() {
        if (!isCarouselActive) return;

        // Hide all items first
        gridItems.forEach(item => {
            item.classList.remove('active-slide');
        });

        // Show items in current slide
        if (slides[currentSlideIndex]) {
            slides[currentSlideIndex].forEach(item => {
                item.classList.add('active-slide');
            });
        }

        // Update dots and buttons
        updateDots();
        updateButtonStates();
    }

    // Go to specific slide
    function goToSlide(index) {
        if (index >= 0 && index < slides.length) {
            currentSlideIndex = index;
            updateGridCarousel();
        }
    }

    // Next slide (non-looping)
    function nextGridSlide() {
        if (currentSlideIndex < slides.length - 1) {
            currentSlideIndex++;
            updateGridCarousel();
        }
    }

    // Previous slide (non-looping)
    function prevGridSlide() {
        if (currentSlideIndex > 0) {
            currentSlideIndex--;
            updateGridCarousel();
        }
    }

    // Initialize or destroy carousel based on screen size
    function toggleGridCarousel() {
        const shouldActivate = shouldActivateCarousel();

        if (shouldActivate && !isCarouselActive) {
            // Activate carousel
            isCarouselActive = true;
            groupItemsBySlide();
            createDots();
            currentSlideIndex = 0;
            updateGridCarousel();
        } else if (!shouldActivate && isCarouselActive) {
            // Deactivate carousel - show all items
            isCarouselActive = false;
            gridItems.forEach(item => {
                item.classList.remove('active-slide');
            });
            gridDotsContainer.innerHTML = '';
            gridPrevBtn.classList.remove('disabled');
            gridNextBtn.classList.remove('disabled');
        }
    }

    // Event listeners
    gridNextBtn.addEventListener('click', nextGridSlide);
    gridPrevBtn.addEventListener('click', prevGridSlide);

    // Initialize on load
    toggleGridCarousel();

    // Handle window resize
    window.addEventListener('resize', toggleGridCarousel);
}
