/**
 * Vortex Athletics - Core Client Engine
 * Vanilla JavaScript implementation for interactive controls, 
 * micro-interactions, calculations, and performance metrics.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Common Selectors
  const preloader = document.getElementById('js-preloader');
  const header = document.getElementById('js-header');
  const navMenu = document.getElementById('js-nav-menu');
  const navToggle = document.getElementById('js-nav-toggle');
  const scrollProgress = document.getElementById('js-scroll-progress');
  const backToTop = document.getElementById('js-back-to-top');
  const cursorGlow = document.getElementById('js-cursor-glow');

  // Check user motion preferences
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     1. BRANDED PRELOADER
     ========================================================================== */
  const initPreloader = () => {
    if (!preloader) return;
    
    // Minimum load duration of 1.0s to ensure clean animation cycles
    setTimeout(() => {
      preloader.classList.add('fade-out');
      document.body.style.overflowY = 'initial';
      
      // Initialize counters and observers after page reveal
      setTimeout(() => {
        initScrollSpy();
        initScrollReveals();
      }, 300);
    }, 1100);
  };

  /* ==========================================================================
     2. NAVIGATION & STICKY ACTIONS
     ========================================================================== */
  // Toggle mobile navigation overlay menu
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when clicking navigation links
    navMenu.querySelectorAll('.header__menu-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', false);
      });
    });
  }

  // Handle header shrink and scroll progress on page scroll
  const handleScrollEffects = () => {
    const scrollPos = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // Header shrink
    if (scrollPos > 40) {
      header.classList.add('shrink');
    } else {
      header.classList.remove('shrink');
    }

    // Scroll progress bar
    if (docHeight > 0 && scrollProgress) {
      const scrollPercent = (scrollPos / docHeight) * 100;
      scrollProgress.style.width = `${scrollPercent}%`;
    }

    // Back to top visibility
    if (backToTop) {
      if (scrollPos > 600) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }
  };

  window.addEventListener('scroll', handleScrollEffects, { passive: true });

  // Back to top scroll execution
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================================
     3. ACTIVE NAVIGATION LINK SPY
     ========================================================================== */
  let scrollSections = [];
  let navLinks = [];

  const initScrollSpy = () => {
    navLinks = Array.from(document.querySelectorAll('.header__menu-link'));
    scrollSections = navLinks.map(link => {
      const hash = link.getAttribute('href');
      if (hash.startsWith('#')) {
        return document.querySelector(hash);
      }
      return null;
    }).filter(Boolean);
  };

  const handleScrollSpy = () => {
    if (scrollSections.length === 0) return;
    
    const scrollPos = window.scrollY + window.innerHeight / 3;
    let currentSectionId = '';

    for (let i = 0; i < scrollSections.length; i++) {
      const section = scrollSections[i];
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    }

    if (currentSectionId) {
      navLinks.forEach(link => {
        const hash = link.getAttribute('href');
        if (hash === `#${currentSectionId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  };

  window.addEventListener('scroll', handleScrollSpy, { passive: true });

  /* ==========================================================================
     4. CURSOR GLOW & MAGNETIC ACTIONS (DESKTOP ONLY)
     ========================================================================== */
  if (window.innerWidth >= 1024 && !prefersReducedMotion) {
    // Desktop cursor glow tracking
    document.addEventListener('mousemove', (e) => {
      if (cursorGlow) {
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      }
    });

    // Magnetic buttons
    const magneticBtns = document.querySelectorAll('[data-magnetic]');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const bound = btn.getBoundingClientRect();
        const mouseX = e.clientX - bound.left - bound.width / 2;
        const mouseY = e.clientY - bound.top - bound.height / 2;
        
        // Magnet strength factor (tweak for more/less sensitivity)
        const strength = 0.28;
        btn.style.transform = `translate(${mouseX * strength}px, ${mouseY * strength}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
      });
    });
  }

  /* ==========================================================================
     5. SCROLL REVEALS & ANNOTATED COUNTERS
     ========================================================================== */
  const initScrollReveals = () => {
    if (prefersReducedMotion) return;

    const revealElements = document.querySelectorAll(
      '.reveal-fade, .reveal-fade-up, .reveal-fade-scale, .reveal-slide-left, .reveal-slide-offset, .reveal-stagger, .reveal-split, .reveal-horizontal, .reveal-masonry'
    );

    const observerOptions = {
      root: null,
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          
          // If the element has dynamic counters, trigger them
          const counterEl = entry.target.querySelector('[data-counter]');
          if (counterEl) {
            triggerCounter(counterEl);
          } else if (entry.target.hasAttribute('data-counter')) {
            triggerCounter(entry.target);
          }
          
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach(el => revealObserver.observe(el));
  };

  // Numeric count animations for statistic highlights
  const triggerCounter = (el) => {
    const target = parseInt(el.getAttribute('data-counter'), 10);
    const duration = prefersReducedMotion ? 10 : 1500; // instant for reduced motion
    const start = 0;
    const stepTime = Math.max(Math.floor(duration / target), 12);
    
    let current = start;
    const timer = setInterval(() => {
      current += Math.ceil(target / (duration / stepTime));
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = current;
      }
    }, stepTime);
  };

  /* ==========================================================================
     6. TRAINING GOAL FINDER MATRIX LOGIC
     ========================================================================== */
  const gfForm = document.getElementById('js-goal-finder-form');
  const gfResults = document.getElementById('js-gf-results');
  
  const recProgram = document.getElementById('js-recommendation-program');
  const recMembership = document.getElementById('js-recommendation-membership');
  const recStrategy = document.getElementById('js-recommendation-strategy');
  const recMotivation = document.getElementById('js-recommendation-motivation');

  // Matrix calculation configurations
  const goalFinderMatrix = {
    muscle: {
      '2-3': {
        program: 'Linear Hypertrophy Foundation',
        membership: 'Starter Tier ($99/mo)',
        strategy: '3-day full-body compound splits focusing on primary biomechanical machines, linear load progressions, and 48 hours recovery between sessions.'
      },
      '4-5': {
        program: 'Upper-Lower Hypertrophy Split',
        membership: 'Pro Tier ($189/mo) // Recommended',
        strategy: '4-day upper/lower targeting volume recruitment, RFID load telemetry optimization, and bio-recovery cryotherapy check-ins.'
      },
      '6+': {
        program: 'Push-Pull-Legs High Frequency',
        membership: 'Elite Tier ($299/mo)',
        strategy: '6-day high density split targeting localized recovery cycles, kinesiologist consults, and customized nutrition micro-splits.'
      },
      quote: '"Consistent loading under control triggers adaptation. Build structural integrity, then layer load parameters."'
    },
    fat: {
      '2-3': {
        program: 'Metabolic Circuit Basics',
        membership: 'Starter Tier ($99/mo)',
        strategy: '3 sessions combining strength foundations with EPOC conditioning intervals to maximize core energy expenditure.'
      },
      '4-5': {
        program: 'Vortex HIIT & Strength Hybrid',
        membership: 'Pro Tier ($189/mo) // Recommended',
        strategy: '5-day high-intensity metabolic splits tracking heart-rate profiles and hydration recovery limits.'
      },
      '6+': {
        program: 'CNS-Balanced Conditioning Protocols',
        membership: 'Elite Tier ($299/mo)',
        strategy: '6-day micro-programmed cardiorespiratory conditioning alternating with bio-recovery labs for rapid tissue restoration.'
      },
      quote: '"Fat loss is a thermodynamic equation optimized by metabolic rate. Stagger inputs, maintain output consistency."'
    },
    fitness: {
      '2-3': {
        program: 'Functional Health Foundations',
        membership: 'Starter Tier ($99/mo)',
        strategy: '3 weekly active sessions emphasizing core alignment, cardiovascular stability, and basic flexibility flows.'
      },
      '4-5': {
        program: 'Tri-Planar Athletic Movement',
        membership: 'Pro Tier ($189/mo) // Recommended',
        strategy: '5 sessions blending functional weights, bodyweight gymnastics, and recovery flow yoga.'
      },
      '6+': {
        program: 'Integrated Bio-Fitness System',
        membership: 'Elite Tier ($299/mo)',
        strategy: 'Comprehensive 6-day program combining strength, agility splits, daily recovery labs, and PhD nutritionist tracking.'
      },
      quote: '"True fitness is the integration of strength, endurance, and restoration. Maintain a balanced physical system."'
    },
    athletic: {
      '2-3': {
        program: 'Power-Velocity Acceleration',
        membership: 'Starter Tier ($99/mo)',
        strategy: '3 sessions mapping rate of force development (RFD), speed-strength bounds, and plyometrics.'
      },
      '4-5': {
        program: 'Biomechanic Power Optimization',
        membership: 'Pro Tier ($189/mo) // Recommended',
        strategy: '5 sessions using advanced force profiling stack machines, Olympic lift velocity measurements, and cryo-treatments.'
      },
      '6+': {
        program: 'Elite Sports Biology Protocol',
        membership: 'Elite Tier ($299/mo)',
        strategy: 'Unlimited scientific performance optimization, Olympic barbell training, daily recovery, and live kinesiologist coaching.'
      },
      quote: '"Elite performance is the optimization of force vectors and neurological speeds. Focus on execution precision."'
    }
  };

  const calculateGoalFinder = () => {
    if (!gfForm) return;

    // Fetch checked values
    const goalVal = gfForm.querySelector('input[name="goal"]:checked')?.value;
    const levelVal = gfForm.querySelector('input[name="level"]:checked')?.value;
    const daysVal = gfForm.querySelector('input[name="days"]:checked')?.value;

    if (!goalVal || !daysVal) return;

    const data = goalFinderMatrix[goalVal];
    const details = data[daysVal];

    // Update Output Elements
    if (recProgram) recProgram.textContent = details.program;
    if (recMembership) recMembership.textContent = details.membership;
    if (recStrategy) recStrategy.textContent = details.strategy;
    if (recMotivation) recMotivation.textContent = data.quote;

    // Re-trigger animation of results card
    if (gfResults) {
      gfResults.style.animation = 'none';
      gfResults.offsetHeight; // Trigger reflow to restart keyframe
      gfResults.style.animation = 'widget-results-fade 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    }
  };

  // Add listeners to radio inputs for real-time widget calculations
  if (gfForm) {
    gfForm.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.addEventListener('change', calculateGoalFinder);
    });
    // Trigger initial calculation on load
    calculateGoalFinder();
  }

  /* ==========================================================================
     7. MEMBERSHIP PRICING TOGGLE
     ========================================================================== */
  const priceToggle = document.getElementById('js-pricing-toggle');
  const priceValues = document.querySelectorAll('.card-pricing__price');

  if (priceToggle) {
    priceToggle.addEventListener('click', () => {
      const isAnnual = priceToggle.classList.toggle('annual');
      priceToggle.setAttribute('aria-pressed', isAnnual);

      priceValues.forEach(val => {
        const monthlyValue = val.getAttribute('data-monthly');
        const yearlyValue = val.getAttribute('data-yearly');
        
        if (isAnnual) {
          animatePriceChange(val, yearlyValue);
        } else {
          animatePriceChange(val, monthlyValue);
        }
      });
    });
  }

  const animatePriceChange = (element, targetValue) => {
    if (prefersReducedMotion) {
      element.textContent = targetValue;
      return;
    }

    element.style.opacity = '0';
    element.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
      element.textContent = targetValue;
      element.style.opacity = '1';
      element.style.transform = 'translateY(0)';
    }, 180);
  };

  /* ==========================================================================
     8. TESTIMONIAL CAROUSEL SLIDER
     ========================================================================== */
  const testimonialCarousel = document.getElementById('js-testimonials-carousel');
  const prevBtn = document.getElementById('js-test-prev');
  const nextBtn = document.getElementById('js-test-next');
  const dotsContainer = document.getElementById('js-testimonials-dots');

  if (testimonialCarousel) {
    const slides = Array.from(testimonialCarousel.querySelectorAll('.testimonials__slide'));
    let currentIndex = 0;
    let autoPlayTimer;

    // Create Navigation Dot triggers
    slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = `testimonials__dot ${index === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Navigate to slide ${index + 1}`);
      dot.addEventListener('click', () => goToSlide(index));
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.testimonials__dot'));

    const goToSlide = (index) => {
      slides[currentIndex].classList.remove('active');
      dots[currentIndex].classList.remove('active');
      
      currentIndex = (index + slides.length) % slides.length;
      
      slides[currentIndex].classList.add('active');
      dots[currentIndex].classList.add('active');
      
      resetAutoPlay();
    };

    const nextSlide = () => goToSlide(currentIndex + 1);
    const prevSlide = () => goToSlide(currentIndex - 1);

    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    const startAutoPlay = () => {
      if (prefersReducedMotion) return;
      autoPlayTimer = setInterval(nextSlide, 7000);
    };

    const resetAutoPlay = () => {
      clearInterval(autoPlayTimer);
      startAutoPlay();
    };

    // Pause slideshow on hover
    testimonialCarousel.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
    testimonialCarousel.addEventListener('mouseleave', startAutoPlay);

    startAutoPlay();
  }

  /* ==========================================================================
     9. FAQ ACCORDION COLLAPSE
     ========================================================================== */
  const faqTriggers = document.querySelectorAll('.faq__trigger');

  faqTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);

      // Close other panels (optional for accordion behavior)
      faqTriggers.forEach(otherTrigger => {
        if (otherTrigger !== trigger && otherTrigger.getAttribute('aria-expanded') === 'true') {
          otherTrigger.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(otherTrigger.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.style.maxHeight = null;
        }
      });

      // Toggle current panel
      trigger.setAttribute('aria-expanded', !isExpanded);
      
      if (panel) {
        if (!isExpanded) {
          panel.style.maxHeight = `${panel.scrollHeight}px`;
        } else {
          panel.style.maxHeight = null;
        }
      }
    });
  });

  /* ==========================================================================
     10. FORM VALIDATION & INLINE REVELATIONS
     ========================================================================== */
  const contactForm = document.getElementById('js-contact-form');
  const newsletterForm = document.getElementById('js-newsletter-form');

  // Contact form submission
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const messageInput = document.getElementById('contact-message');
      
      const errorName = document.getElementById('js-error-name');
      const errorEmail = document.getElementById('js-error-email');
      const errorMessage = document.getElementById('js-error-message');
      const inlineSuccess = document.getElementById('js-contact-success');

      let isValid = true;

      // 1. Name Check
      if (!nameInput.value.trim()) {
        errorName.textContent = 'Name is required.';
        nameInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else {
        errorName.textContent = '';
        nameInput.removeAttribute('aria-invalid');
      }

      // 2. Email Check
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput.value.trim()) {
        errorEmail.textContent = 'Email is required.';
        emailInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else if (!emailPattern.test(emailInput.value.trim())) {
        errorEmail.textContent = 'Please enter a valid email address.';
        emailInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else {
        errorEmail.textContent = '';
        emailInput.removeAttribute('aria-invalid');
      }

      // 3. Message Check
      if (!messageInput.value.trim()) {
        errorMessage.textContent = 'Message is required.';
        messageInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else {
        errorMessage.textContent = '';
        messageInput.removeAttribute('aria-invalid');
      }

      if (isValid) {
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'Submitting Request...';

        // Simulate server communication latency
        setTimeout(() => {
          contactForm.reset();
          submitBtn.disabled = false;
          submitBtn.querySelector('span').textContent = 'Submit Request';
          
          if (inlineSuccess) {
            inlineSuccess.style.display = 'flex';
            
            // Hide notification after 8 seconds
            setTimeout(() => {
              inlineSuccess.style.display = 'none';
            }, 8000);
          }
        }, 1500);
      }
    });
  }

  // Newsletter submission
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = document.getElementById('newsletter-email');
      const errorMsg = document.getElementById('js-error-newsletter');
      const successMsg = document.getElementById('js-newsletter-success');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailInput.value.trim()) {
        errorMsg.textContent = 'Email is required.';
        emailInput.setAttribute('aria-invalid', 'true');
        if (successMsg) successMsg.style.display = 'none';
      } else if (!emailPattern.test(emailInput.value.trim())) {
        errorMsg.textContent = 'Please enter a valid email address.';
        emailInput.setAttribute('aria-invalid', 'true');
        if (successMsg) successMsg.style.display = 'none';
      } else {
        errorMsg.textContent = '';
        emailInput.removeAttribute('aria-invalid');

        const submitBtn = newsletterForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;

        setTimeout(() => {
          newsletterForm.reset();
          submitBtn.disabled = false;
          if (successMsg) {
            successMsg.style.display = 'block';
            setTimeout(() => {
              successMsg.style.display = 'none';
            }, 6000);
          }
        }, 1200);
      }
    });
  }

  // Trigger loading flow initialization
  initPreloader();
});
