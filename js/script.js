/* =========================================
   NEXSTAY AI – MAIN JAVASCRIPT
   Interactions, Animations, Forms, UX
   ========================================= */

'use strict';

// ===== UTILITY FUNCTIONS =====
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initHeroParticles();
    initCounterAnimation();
    initScrollReveal();
    initBackToTop();
    initRoomFilters();
    initBookingForm();
    initContactForm();
    initNewsletterForm();
    initModalSystem();
    initActiveNavHighlight();
    initSmoothScrollOffset();
    initDateConstraints();
    initBookingSummaryPreview();
});

// ===== NAVBAR =====
function initNavbar() {
    const navbar  = $('#navbar');
    const hamburger = $('#hamburger');
    const navMenu   = $('#navMenu');

    // Scroll effect
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 40);

        // Hide/show on scroll direction
        if (scrollY > 200) {
            if (scrollY > lastScroll) {
                // Scrolling down — hide nav slightly
                navbar.style.transform = 'translateY(-100%)';
            } else {
                // Scrolling up — show nav
                navbar.style.transform = 'translateY(0)';
            }
        } else {
            navbar.style.transform = 'translateY(0)';
        }

        lastScroll = scrollY;
    }, { passive: true });

    // Hamburger toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        navMenu.classList.toggle('open');
        document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
    });

    hamburger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            hamburger.click();
        }
    });

    // Close menu on nav link click
    $$('.nav-link, .nav-btn-cta', navMenu).forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('open');
            navMenu.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && navMenu.classList.contains('open')) {
            hamburger.classList.remove('open');
            navMenu.classList.remove('open');
            document.body.style.overflow = '';
        }
    });
}

// ===== ACTIVE NAV HIGHLIGHTING =====
function initActiveNavHighlight() {
    const sections = $$('section[id]');
    const navLinks = $$('.nav-link');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    sections.forEach(section => observer.observe(section));
}

// ===== SMOOTH SCROLL WITH OFFSET =====
function initSmoothScrollOffset() {
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;

        const targetId = link.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (!target) return;

        e.preventDefault();
        const navbarHeight = document.getElementById('navbar').offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - navbarHeight - 16;

        window.scrollTo({ top, behavior: 'smooth' });
    });
}

// ===== HERO PARTICLES =====
function initHeroParticles() {
    const container = $('#heroParticles');
    if (!container) return;

    const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#818cf8', '#c4b5fd'];
    const count = window.innerWidth < 768 ? 20 : 40;

    for (let i = 0; i < count; i++) {
        createParticle(container, colors);
    }
}

function createParticle(container, colors) {
    const particle = document.createElement('div');
    particle.className = 'hero-particle';

    const size = Math.random() * 4 + 1;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100;
    const duration = Math.random() * 15 + 10;
    const delay = Math.random() * 15;

    particle.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        left: ${left}%;
        bottom: -10px;
        animation-duration: ${duration}s;
        animation-delay: ${delay}s;
        opacity: ${Math.random() * 0.6 + 0.2};
        box-shadow: 0 0 ${size * 2}px ${color};
    `;

    container.appendChild(particle);
}

// ===== COUNTER ANIMATION =====
function initCounterAnimation() {
    const counters = $$('.stat-num');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                entry.target.dataset.animated = 'true';
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString();

        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

// ===== SCROLL REVEAL =====
function initScrollReveal() {
    const reveals = $$('.reveal');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                // Stagger within parent
                const siblings = $$('.reveal', entry.target.parentElement);
                const index = siblings.indexOf(entry.target);
                const delay = Math.min(index * 80, 400);

                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);

                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(el => observer.observe(el));
}

// ===== BACK TO TOP =====
function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== ROOM FILTERS =====
function initRoomFilters() {
    const filterBtns = $$('.filter-btn');
    const roomCards  = $$('.room-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            roomCards.forEach((card, i) => {
                const category = card.dataset.category || '';
                const match = filter === 'all' || category.includes(filter);

                if (match) {
                    card.classList.remove('hidden');
                    // Stagger animation
                    setTimeout(() => {
                        card.style.animation = 'none';
                        card.offsetHeight; // reflow
                        card.style.animation = '';
                    }, i * 50);
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

// ===== DATE CONSTRAINTS =====
function initDateConstraints() {
    const checkin  = $('#checkinDate');
    const checkout = $('#checkoutDate');
    if (!checkin || !checkout) return;

    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    checkin.min = today;
    checkout.min = today;

    checkin.addEventListener('change', () => {
        if (checkin.value) {
            // Check-out must be after check-in
            const nextDay = new Date(checkin.value);
            nextDay.setDate(nextDay.getDate() + 1);
            checkout.min = nextDay.toISOString().split('T')[0];

            if (checkout.value && checkout.value <= checkin.value) {
                checkout.value = '';
            }
        }
        updateBookingSummary();
    });

    checkout.addEventListener('change', updateBookingSummary);
}

// ===== BOOKING SUMMARY PREVIEW =====
function initBookingSummaryPreview() {
    const roomSelect = $('#roomType');
    if (roomSelect) {
        roomSelect.addEventListener('change', updateBookingSummary);
    }
}

function updateBookingSummary() {
    const roomSelect = $('#roomType');
    const checkin    = $('#checkinDate');
    const checkout   = $('#checkoutDate');
    const summary    = $('#formSummary');

    if (!roomSelect || !checkin || !checkout || !summary) return;

    const roomVal  = roomSelect.value;
    const checkinVal  = checkin.value;
    const checkoutVal = checkout.value;

    if (!roomVal || !checkinVal || !checkoutVal) {
        summary.style.display = 'none';
        return;
    }

    // Calculate nights
    const nights = Math.ceil((new Date(checkoutVal) - new Date(checkinVal)) / (1000 * 60 * 60 * 24));
    if (nights <= 0) {
        summary.style.display = 'none';
        return;
    }

    // Extract price from room option text
    const priceMatch = roomVal.match(/\$(\d+)/);
    const pricePerNight = priceMatch ? parseInt(priceMatch[1]) : 0;
    const total = pricePerNight * nights;

    // Update summary
    $('#summaryRoom').textContent = roomVal.split(' –')[0];
    $('#summaryCheckin').textContent = new Date(checkinVal + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    $('#summaryCheckout').textContent = new Date(checkoutVal + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    $('#summaryTotal').textContent = `$${total.toLocaleString()} (${nights} night${nights > 1 ? 's' : ''})`;

    summary.style.display = 'block';
    summary.style.animation = 'fadeIn 0.3s ease';
}

// ===== PREFILL ROOM FROM ROOMS SECTION =====
function prefillRoom(roomName) {
    setTimeout(() => {
        const roomSelect = $('#roomType');
        if (roomSelect) {
            for (const opt of roomSelect.options) {
                if (opt.value.startsWith(roomName)) {
                    roomSelect.value = opt.value;
                    break;
                }
            }
            updateBookingSummary();

            // Flash the select
            roomSelect.style.borderColor = '#6366f1';
            roomSelect.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.25)';
            setTimeout(() => {
                roomSelect.style.borderColor = '';
                roomSelect.style.boxShadow = '';
            }, 2000);
        }
    }, 500);
}

// ===== BOOKING FORM VALIDATION =====
function initBookingForm() {
    const form = $('#bookingForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (validateBookingForm()) {
            submitBooking();
        }
    });

    // Live validation
    $$('input, select', form).forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => clearFieldError(field));
    });
}

function validateBookingForm() {
    const fields = [
        { id: 'guestName',    errorId: 'nameError',    label: 'Full name',       validator: v => v.trim().length >= 2 },
        { id: 'guestEmail',   errorId: 'emailError',   label: 'Valid email',     validator: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
        { id: 'guestPhone',   errorId: 'phoneError',   label: 'Phone number',    validator: v => /^[\+\d\s\-\(\)]{7,20}$/.test(v.trim()) },
        { id: 'roomType',     errorId: 'roomError',    label: 'Room type',       validator: v => v !== '' },
        { id: 'checkinDate',  errorId: 'checkinError', label: 'Check-in date',   validator: v => v !== '' },
        { id: 'checkoutDate', errorId: 'checkoutError',label: 'Check-out date',  validator: v => v !== '' },
        { id: 'numGuests',    errorId: 'guestsError',  label: 'Number of guests',validator: v => parseInt(v) >= 1 }
    ];

    let valid = true;

    fields.forEach(({ id, errorId, label, validator }) => {
        const input = $(`#${id}`);
        const error = $(`#${errorId}`);
        if (!input) return;

        if (!validator(input.value)) {
            showFieldError(input, error, `${label} is required`);
            valid = false;
        } else {
            clearFieldError(input, error);
        }
    });

    // Cross-validation: checkout > checkin
    const checkin  = $('#checkinDate');
    const checkout = $('#checkoutDate');
    if (checkin.value && checkout.value && checkout.value <= checkin.value) {
        showFieldError(checkout, $('#checkoutError'), 'Check-out must be after check-in');
        valid = false;
    }

    return valid;
}

function validateField(field) {
    const errorId = field.id.replace('guest', '').replace('Date', '') + 'Error';
    const error = $(`#${errorId}`);
    if (!error) return;

    if (!field.value.trim()) {
        showFieldError(field, error, 'This field is required');
    } else {
        clearFieldError(field, error);
    }
}

function showFieldError(input, errorEl, message) {
    if (input) input.classList.add('error');
    if (errorEl) errorEl.textContent = message;
}

function clearFieldError(input, errorEl) {
    if (input) input.classList.remove('error');
    if (errorEl) errorEl.textContent = '';
}

function submitBooking() {
    const btn = $('#submitBookingBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

    // Simulate async booking (would connect to AWS Lambda/API Gateway in production)
    setTimeout(() => {
        const name     = $('#guestName').value.trim();
        const email    = $('#guestEmail').value.trim();
        const room     = $('#roomType').value.split(' –')[0];
        const checkin  = new Date($('#checkinDate').value + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        const checkout = new Date($('#checkoutDate').value + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

        // Generate booking reference
        const ref = 'NSA-' + Date.now().toString(36).toUpperCase().slice(-6);

        // Show success
        $('#bookingForm').style.display = 'none';
        const successEl = $('#bookingSuccess');
        successEl.style.display = 'block';

        $('#bookingRef').textContent = `Booking Ref: ${ref}`;
        successEl.querySelector('p').textContent =
            `Thank you, ${name}! Your ${room} is confirmed from ${checkin} to ${checkout}. A confirmation email has been sent to ${email}.`;

        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Trigger confetti effect
        launchConfetti();

        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Confirm Booking';
    }, 1800);
}

function resetBookingForm() {
    $('#bookingSuccess').style.display = 'none';
    $('#bookingForm').style.display = 'block';
    $('#bookingForm').reset();
    $('#formSummary').style.display = 'none';
    $$('.field-error').forEach(el => el.textContent = '');
    $$('.error').forEach(el => el.classList.remove('error'));
}

// ===== CONFETTI EFFECT =====
function launchConfetti() {
    const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 120 }, () => ({
        x: Math.random() * canvas.width,
        y: -10,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 6
    }));

    let frame = 0;
    const maxFrames = 150;

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.x  += p.vx;
            p.y  += p.vy;
            p.vy += 0.1; // gravity
            p.rotation += p.rotationSpeed;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, 1 - frame / maxFrames);
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
        });

        frame++;
        if (frame < maxFrames) {
            requestAnimationFrame(draw);
        } else {
            canvas.remove();
        }
    }

    requestAnimationFrame(draw);
}

// ===== CONTACT FORM =====
function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const btn = $('#contactSubmitBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

        setTimeout(() => {
            form.reset();
            const success = $('#contactSuccess');
            success.style.display = 'flex';
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';

            setTimeout(() => {
                success.style.display = 'none';
            }, 6000);
        }, 1500);
    });
}

// ===== NEWSLETTER FORM =====
function initNewsletterForm() {
    const form = $('#newsletterForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        if (!input.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
            input.style.borderColor = '#f43f5e';
            setTimeout(() => { input.style.borderColor = ''; }, 2000);
            return;
        }

        form.style.display = 'none';
        $('#newsletterSuccess').style.display = 'flex';
    });
}

// ===== MODAL SYSTEM =====
function initModalSystem() {
    const overlay   = $('#modalOverlay');
    const closeBtn  = $('#modalClose');
    const modalTitle = $('#modalTitle');
    const modalBody  = $('#modalBody');

    const legalContent = {
        privacy: {
            title: 'Privacy Policy',
            body: `
                <p>Last updated: June 2026</p>
                <h4>1. Information We Collect</h4>
                <p>We collect personal information you provide when booking rooms, including name, email, phone number, and payment details. We also collect usage data through cookies and analytics.</p>
                <h4>2. How We Use Your Information</h4>
                <p>Your information is used to process bookings, send confirmation emails, improve our services, and provide personalized recommendations through our AI system.</p>
                <h4>3. Data Storage & Security</h4>
                <p>All data is encrypted using AES-256 and stored securely on AWS infrastructure. We do not sell or share your data with third parties without consent.</p>
                <h4>4. Your Rights</h4>
                <p>You have the right to access, correct, or delete your personal data at any time. Contact us at privacy@nexstay.ai for any data requests.</p>
                <h4>5. Cookies</h4>
                <p>We use essential cookies for functionality and optional analytics cookies to improve your experience. You can manage cookie preferences in your browser settings.</p>
            `
        },
        terms: {
            title: 'Terms & Conditions',
            body: `
                <p>By using NexStay AI, you agree to these terms.</p>
                <h4>1. Booking Policy</h4>
                <p>All bookings are subject to availability. NexStay AI reserves the right to cancel or modify bookings under exceptional circumstances with full refund.</p>
                <h4>2. Payment</h4>
                <p>Payment is required at time of booking. We accept all major credit cards, PayPal, and bank transfers. Prices are shown in USD and inclusive of taxes.</p>
                <h4>3. Cancellation Policy</h4>
                <p>Free cancellation up to 48 hours before check-in. Cancellations within 48 hours incur a 1-night charge. No-shows are charged the full stay amount.</p>
                <h4>4. Guest Conduct</h4>
                <p>Guests are expected to respect hotel property and other guests. Violation of conduct policies may result in immediate termination of stay without refund.</p>
                <h4>5. AI Chatbot Disclaimer</h4>
                <p>Our AI chatbot provides information and assistance but all final booking decisions rest with the user. AI responses are informational and may not reflect real-time data.</p>
            `
        },
        cookie: {
            title: 'Cookie Policy',
            body: `
                <h4>Types of Cookies We Use</h4>
                <p><strong>Essential Cookies:</strong> Required for the website to function properly. Cannot be disabled.</p>
                <p><strong>Analytics Cookies:</strong> Help us understand how visitors use our site (Google Analytics).</p>
                <p><strong>Preference Cookies:</strong> Remember your settings and preferences for a better experience.</p>
                <h4>Managing Cookies</h4>
                <p>You can disable non-essential cookies in your browser settings at any time. Note that disabling cookies may affect some website functionality.</p>
            `
        },
        refund: {
            title: 'Refund Policy',
            body: `
                <h4>Refund Timelines</h4>
                <p>Approved refunds are processed within 5-7 business days to the original payment method.</p>
                <h4>Eligible Refunds</h4>
                <p>Cancellations made 48+ hours before check-in receive 100% refund. Force majeure events (natural disasters, etc.) qualify for full refunds regardless of timing.</p>
                <h4>Non-Refundable Items</h4>
                <p>Booking fees, early check-in fees, and special package add-ons are generally non-refundable unless due to our error.</p>
                <h4>How to Request a Refund</h4>
                <p>Email bookings@nexstay.ai with your booking reference and reason for cancellation. Our team responds within 24 hours.</p>
            `
        },
        faq: {
            title: 'Frequently Asked Questions',
            body: `
                <h4>How does the AI chatbot work?</h4>
                <p>Our AI concierge uses natural language processing to understand your requests and provide instant, relevant responses about rooms, availability, and policies.</p>
                <h4>Is my payment information secure?</h4>
                <p>Yes! We use PCI-DSS compliant payment processing and never store raw card details on our servers.</p>
                <h4>Can I modify my booking after confirmation?</h4>
                <p>Yes, bookings can be modified up to 24 hours before check-in. Contact us at bookings@nexstay.ai.</p>
                <h4>What is the minimum age for booking?</h4>
                <p>Guests must be at least 18 years old to make a reservation.</p>
                <h4>Do you offer group bookings?</h4>
                <p>Yes! For groups of 5 or more rooms, contact us directly for special group rates and coordination.</p>
                <h4>Is breakfast included?</h4>
                <p>Breakfast is included with Deluxe, Family, and Executive room bookings. Single and Premium Suite bookings can add breakfast for $25/person/day.</p>
            `
        }
    };

    function openModal(key) {
        const content = legalContent[key];
        if (!content) return;
        modalTitle.textContent = content.title;
        modalBody.innerHTML = content.body;
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        overlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    // Bind footer links
    const linkMap = {
        'privacyLink':  'privacy',
        'termsLink':    'terms',
        'cookieLink':   'cookie',
        'refundLink':   'refund',
        'faqLink':      'faq',
        'sitemapLink':  'faq'
    };

    Object.entries(linkMap).forEach(([id, key]) => {
        const el = $(`#${id}`);
        if (el) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                openModal(key);
            });
        }
    });

    closeBtn.addEventListener('click', closeModal);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

// ===== WINDOW RESIZE HANDLER =====
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Re-init particles on significant resize
        const container = $('#heroParticles');
        if (container) {
            container.innerHTML = '';
            const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#818cf8', '#c4b5fd'];
            const count = window.innerWidth < 768 ? 20 : 40;
            for (let i = 0; i < count; i++) {
                createParticle(container, colors);
            }
        }
    }, 500);
}, { passive: true });
