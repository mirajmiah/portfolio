/*--------------------------------------------------------------
# iPortfolio Interactive Script - Miraj Miah
--------------------------------------------------------------*/
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // 1. SIDEBAR MOBILE TOGGLE
  const header = document.querySelector('#header');
  const headerToggleBtn = document.querySelector('.header-toggle');

  const toggleHeader = () => {
    if (!header || !headerToggleBtn) return;
    header.classList.toggle('header-show');
    headerToggleBtn.classList.toggle('bi-list');
    headerToggleBtn.classList.toggle('bi-x');
  };

  if (headerToggleBtn) {
    headerToggleBtn.addEventListener('click', toggleHeader);
  }

  // 2. SCROLL TOP BUTTON
  const scrollTopBtn = document.querySelector('.scroll-top');
  const toggleScrollTop = () => {
    if (!scrollTopBtn) return;
    if (window.scrollY > 100) {
      scrollTopBtn.classList.add('active');
    } else {
      scrollTopBtn.classList.remove('active');
    }
  };

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop, { passive: true });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2b. DYNAMIC COPYRIGHT YEAR
  const copyrightYearEl = document.getElementById('copyrightYear');
  if (copyrightYearEl) {
    copyrightYearEl.textContent = new Date().getFullYear();
  }

  // 3. STATS NUMBER COUNTER (SMOOTH FLICKER-FREE COUNT UP)
  let statsObserved = false;
  const animateCounters = () => {
    const counters = document.querySelectorAll('.purecounter');
    if (!counters.length) return;

    counters.forEach((counter) => {
      const endVal = parseInt(counter.getAttribute('data-purecounter-end') || counter.textContent.trim(), 10) || 0;
      const startVal = 0;
      const duration = 1000;
      const startTime = performance.now();

      const step = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = Math.floor(startVal + (endVal - startVal) * ease);
        counter.textContent = current;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          counter.textContent = endVal;
        }
      };
      requestAnimationFrame(step);
    });
  };

  // 4. SKILLS PROGRESS BARS (SMOOTH FILL WITHOUT JITTER)
  const animateSkills = () => {
    const skillsSec = document.getElementById('skills');
    if (!skillsSec) return;
    const progressBars = skillsSec.querySelectorAll('.progress .progress-bar');
    if (!progressBars.length) return;

    progressBars.forEach((bar) => {
      const val = bar.getAttribute('aria-valuenow') || '0';
      bar.style.transition = 'width 1s cubic-bezier(0.16, 1, 0.3, 1)';
      bar.style.width = `${val}%`;
    });
  };

  const replaySkills = () => {
    const skillsSec = document.getElementById('skills');
    if (!skillsSec) return;
    const progressBars = skillsSec.querySelectorAll('.progress .progress-bar');
    if (!progressBars.length) return;

    progressBars.forEach((bar) => {
      bar.style.transition = 'none';
      bar.style.width = '0%';
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        progressBars.forEach((bar, idx) => {
          const val = bar.getAttribute('aria-valuenow') || '0';
          setTimeout(() => {
            bar.style.transition = 'width 0.9s cubic-bezier(0.16, 1, 0.3, 1)';
            bar.style.width = `${val}%`;
          }, idx * 40);
        });
      });
    });
  };

  // 5. SECTION ACTIVATION PULSE (NO FLICKER)
  const activateSectionEffect = (section, isClick = false) => {
    if (!section) return;

    // Remove pulse class from all sections
    document.querySelectorAll('section').forEach((s) => s.classList.remove('section-active-pulse'));

    // Trigger pulse on the target section without reflow flashing
    requestAnimationFrame(() => {
      section.classList.add('section-active-pulse');
    });

    if (section.id === 'skills' || section.querySelector('.skills-animation')) {
      if (isClick) {
        replaySkills();
      } else {
        animateSkills();
      }
    }

    if (section.id === 'stats' || section.querySelector('.purecounter')) {
      if (isClick || !statsObserved) {
        statsObserved = true;
        animateCounters();
      }
    }
  };

  // 6. INTERNAL ANCHOR NAVIGATION & SECTION SWITCHING
  let isNavClicking = false;
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const targetSection = document.querySelector(hash);
      if (!targetSection) return;

      e.preventDefault();

      // Close mobile sidebar if open
      if (header && header.classList.contains('header-show')) {
        toggleHeader();
      }

      // Update active nav link
      document.querySelectorAll('#navmenu a').forEach((link) => {
        if (link.getAttribute('href') === hash) {
          document.querySelectorAll('#navmenu a.active').forEach((activeEl) => activeEl.classList.remove('active'));
          link.classList.add('active');
        }
      });

      isNavClicking = true;
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      activateSectionEffect(targetSection, true);

      setTimeout(() => {
        isNavClicking = false;
      }, 700);
    });
  });

  // 7. NAVMENU SCROLLSPY (NATURAL, STABLE SCROLLING)
  const navmenuLinks = document.querySelectorAll('.navmenu a');
  const sections = document.querySelectorAll('section');

  let currentActiveId = '';
  const navmenuScrollspy = () => {
    if (isNavClicking) return;
    const position = window.scrollY + 200;

    sections.forEach((section) => {
      if (position >= section.offsetTop && position <= section.offsetTop + section.offsetHeight) {
        if (currentActiveId !== section.id) {
          currentActiveId = section.id;

          navmenuLinks.forEach((link) => {
            if (link.getAttribute('href') === `#${section.id}`) {
              document.querySelectorAll('.navmenu a.active').forEach((a) => a.classList.remove('active'));
              link.classList.add('active');
            }
          });

          activateSectionEffect(section, false);
        }
      }
    });
  };

  window.addEventListener('load', () => {
    navmenuScrollspy();
    const initialSec = document.querySelector('section');
    if (initialSec) activateSectionEffect(initialSec, false);
  });
  document.addEventListener('scroll', navmenuScrollspy, { passive: true });

  // 8. SECTION INTERSECTION OBSERVER FOR SKILLS / STATS FIRST VIEW
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sec = entry.target;
            if (sec.id === 'skills' || sec.querySelector('.skills-animation')) {
              animateSkills();
            }
            if (sec.id === 'stats' || sec.querySelector('.purecounter')) {
              if (!statsObserved) {
                statsObserved = true;
                animateCounters();
              }
            }
          }
        });
      },
      { threshold: 0.2 }
    );
    sections.forEach((sec) => observer.observe(sec));
  } else {
    animateSkills();
    animateCounters();
  }

  // 9. AOS INIT WITH STABLE EASING
  if (typeof window.AOS !== 'undefined') {
    window.AOS.init({
      duration: 650,
      easing: 'ease-out-cubic',
      once: true,
      mirror: false,
      offset: 40,
    });
  }

  // 10. TYPED.JS HERO SUBTITLE
  const selectTyped = document.querySelector('.typed');
  if (selectTyped) {
    const typedStrings = (selectTyped.getAttribute('data-typed-items') || 'Software Developer')
      .split(',')
      .map((s) => s.trim());

    if (typeof window.Typed !== 'undefined') {
      new window.Typed('.typed', {
        strings: typedStrings,
        loop: true,
        typeSpeed: 80,
        backSpeed: 45,
        backDelay: 1800,
      });
    } else {
      let idx = 0;
      setInterval(() => {
        idx = (idx + 1) % typedStrings.length;
        selectTyped.textContent = typedStrings[idx];
      }, 2500);
    }
  }

  // 7. GLIGHTBOX INIT
  if (typeof window.GLightbox !== 'undefined') {
    window.GLightbox({ selector: '.glightbox' });
  }

  // 8. PORTFOLIO CATEGORY FILTERS
  const filterButtons = document.querySelectorAll('.portfolio-filters li');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('filter-active'));
      btn.classList.add('filter-active');

      const filter = btn.getAttribute('data-filter');
      portfolioItems.forEach((item) => {
        if (filter === '*' || item.classList.contains(filter.replace('.', ''))) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // 9. TOAST NOTIFICATION HELPER
  const toastEl = document.getElementById('toastNotification');
  const toastMsgEl = document.getElementById('toastMessage');
  let toastTimeout;

  const showToast = (msg) => {
    if (!toastEl || !toastMsgEl) return;
    toastMsgEl.textContent = msg;
    toastEl.classList.add('active');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('active');
    }, 3400);
  };

  // 10. PROJECT FEATURE DETAILS MODAL
  const modalOverlay = document.getElementById('projectModalOverlay');
  const modalTitle = document.getElementById('modalProjectTitle');
  const modalTagline = document.getElementById('modalProjectTagline');
  const modalDesc = document.getElementById('modalProjectDesc');
  const modalFeatures = document.getElementById('modalProjectFeatures');
  const modalTechStack = document.getElementById('modalProjectTech');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalGithubLink = document.getElementById('modalGithubLink');
  const modalDemoLink = document.getElementById('modalDemoLink');

  const projectData = {
    talksy: {
      title: 'Talksy',
      tagline: 'Real-Time Communication Platform',
      description: 'Talksy is a modern communication platform designed to connect people seamlessly through username discovery, bilateral connection requests, and real-time messaging.',
      features: [
        'Secure user authentication and custom username profile handling',
        'Direct username-based user search & discovery mechanism',
        'Send, accept, and reject connection requests',
        'Active connections management dashboard',
        'Low-latency messaging interface with state synchronization',
        'Clean responsive layout engineered for desktop, tablet, and mobile'
      ],
      technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Socket.io'],
      github: 'https://github.com/mirajmiah/Talksy',
      demo: 'https://chatkaro-7cv0.onrender.com'
    },
    ecommerce: {
      title: 'E-Commerce Web Application',
      tagline: 'Full-Stack Shopping Solution',
      description: 'A full-stack e-commerce web application engineered to deliver a fluid online shopping experience with robust cart management and transaction workflows.',
      features: [
        'Dynamic product catalog with filtering and category browsing',
        'Rich product detail views with multi-image previews',
        'Interactive shopping cart with real-time total computation',
        'User authentication and protected order management views',
        'Robust MongoDB database integration for records persistence',
        'Modern responsive UI with intuitive checkout flow'
      ],
      technologies: ['JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
      github: null,
      demo: null
    },
    medicine: {
      title: 'Medicine Reminder Application',
      tagline: 'Healthcare Medication Tracker',
      description: 'A practical healthcare application concept engineered to assist patients in organizing complex medication schedules and never missing timely dosage intervals.',
      features: [
        'Intuitive medicine profile registry with dosage and timing metadata',
        'Customizable recurring schedule alarms and notification triggers',
        'Historical medication logs and adherence tracking',
        'Compact embedded database using SQLite for fast local retrieval',
        'Clean, accessible interface designed for all age demographics'
      ],
      technologies: ['Java', 'SQLite', 'OOP Design Patterns'],
      github: null,
      demo: null
    }
  };

  const openProjectModal = (key) => {
    const data = projectData[key];
    if (!data || !modalOverlay) return;

    modalTitle.textContent = data.title;
    modalTagline.textContent = data.tagline;
    modalDesc.textContent = data.description;

    if (modalGithubLink) {
      if (data.github) {
        modalGithubLink.href = data.github;
        modalGithubLink.style.display = 'inline-flex';
      } else {
        modalGithubLink.style.display = 'none';
      }
    }

    if (modalDemoLink) {
      if (data.demo) {
        modalDemoLink.href = data.demo;
        modalDemoLink.style.display = 'inline-flex';
      } else {
        modalDemoLink.style.display = 'none';
      }
    }

    modalFeatures.innerHTML = data.features
      .map((f) => `<li style="display:flex;align-items:flex-start;gap:8px;margin-bottom:6px;font-size:14px;"><i class="bi bi-check2-circle" style="color:var(--accent-glow);margin-top:2px;"></i><span>${f}</span></li>`)
      .join('');

    modalTechStack.innerHTML = data.technologies
      .map((t) => `<span class="project-tag-pill">${t}</span>`)
      .join('');

    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeProjectModal = () => {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.btn-view-features').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-project');
      openProjectModal(key);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeProjectModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('open')) {
      closeProjectModal();
    }
  });

  // 11. CONTACT FORM STRICT EMAIL VERIFICATION & REAL INBOX DELIVERY
  const contactForm = document.getElementById('contactForm');
  const contactSuccessMsg = document.getElementById('contactSuccess');
  const emailInput = document.getElementById('contactEmail');
  const emailErrorEl = document.getElementById('contactEmailError');
  const btnSendAnother = document.getElementById('btnSendAnother');
  const strictEmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const DISPOSABLE_DOMAINS = new Set([
    'tempmail.com', '10minutemail.com', 'guerrillamail.com', 'mailinator.com',
    'trashmail.com', 'yopmail.com', 'sharklasers.com', 'dispostable.com',
    'getairmail.com', 'fakeinbox.com', 'throwawaymail.com', 'temp-mail.org',
    'generator.email', 'dropmail.me'
  ]);

  const FAKE_OR_MASH_DOMAINS = new Set([
    'mahi.com', 'test.com', 'example.com', 'sample.com', 'fake.com',
    'testing.com', 'mail.com', 'demo.com', 'foo.com', 'bar.com', 'xyz.com'
  ]);

  const KNOWN_PROVIDERS = new Set([
    'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com',
    'icloud.com', 'proton.me', 'protonmail.com', 'zoho.com', 'aol.com',
    'sit.ac.in'
  ]);

  async function verifyEmailDomainExists(domain) {
    const cleanDomain = domain.toLowerCase().trim();

    if (DISPOSABLE_DOMAINS.has(cleanDomain)) {
      return { ok: false, reason: 'Disposable / temporary email addresses are not accepted.' };
    }

    if (FAKE_OR_MASH_DOMAINS.has(cleanDomain)) {
      return { ok: false, reason: `The email domain "@${cleanDomain}" is not a recognized provider.` };
    }

    if (KNOWN_PROVIDERS.has(cleanDomain)) {
      return { ok: true };
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=MX`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) return { ok: true };

      const data = await res.json();

      if (data.Status === 3) {
        return { ok: false, reason: `The email domain "@${cleanDomain}" does not exist.` };
      }
      if (data.Status !== 0) {
        return { ok: false, reason: `Could not find valid mail servers for "@${cleanDomain}".` };
      }
      if (!data.Answer || data.Answer.length === 0) {
        return { ok: false, reason: `The domain "@${cleanDomain}" has no active mail exchange (MX) servers.` };
      }

      const hasValidMx = data.Answer.some((ans) => {
        if (!ans.data) return false;
        const d = ans.data.trim();
        return d !== '0 .' && !d.endsWith(' .');
      });

      if (!hasValidMx) {
        return { ok: false, reason: `The domain "@${cleanDomain}" does not accept incoming emails.` };
      }

      return { ok: true };
    } catch (e) {
      return { ok: true };
    }
  }

  const checkEmailSyntaxAndRules = (value) => {
    if (!value) {
      return { ok: false, reason: 'Email address is required to submit.' };
    }

    if (!strictEmailRegex.test(value)) {
      return { ok: false, reason: 'Please enter a valid email address (e.g. name@domain.com).' };
    }

    const parts = value.split('@');
    const userPart = parts[0];
    const domainPart = parts[1].toLowerCase();
    const domainName = domainPart.split('.')[0];

    const TRUSTED_PROVIDERS = new Set([
      'gmail.com', 'outlook.com', 'yahoo.com', 'hotmail.com',
      'icloud.com', 'proton.me', 'protonmail.com', 'zoho.com',
      'live.com', 'aol.com', 'gmx.com', 'ymail.com', 'sit.ac.in'
    ]);

    if (!TRUSTED_PROVIDERS.has(domainPart)) {
      if (
        domainName.length < 4 &&
        !domainPart.endsWith('.edu') &&
        !domainPart.endsWith('.ac.in') &&
        !domainPart.endsWith('.gov')
      ) {
        return {
          ok: false,
          reason: 'Please use a recognized email provider (e.g. @gmail.com, @outlook.com, @yahoo.com) or your official company/college email.'
        };
      }
    }

    if (domainPart === 'gmail.com') {
      if (userPart.length < 6) {
        return { ok: false, reason: 'Gmail usernames must be at least 6 characters long.' };
      }
      if (userPart.includes('..')) {
        return { ok: false, reason: 'Gmail usernames cannot contain consecutive periods.' };
      }
    } else if (domainPart === 'yahoo.com' || domainPart === 'outlook.com') {
      if (userPart.length < 4) {
        return { ok: false, reason: `Usernames for @${domainPart} must be at least 4 characters long.` };
      }
    }

    if (FAKE_OR_MASH_DOMAINS.has(domainPart)) {
      return { ok: false, reason: `The domain "@${domainPart}" is not an accepted email provider. Please use @gmail.com or an official provider.` };
    }

    if (DISPOSABLE_DOMAINS.has(domainPart)) {
      return { ok: false, reason: 'Disposable / temporary email addresses are not accepted.' };
    }

    if (/^(.)\1+$/.test(userPart)) {
      return { ok: false, reason: 'Please enter a genuine, active email address.' };
    }

    return { ok: true, domain: domainPart };
  };

  if (emailInput) {
    emailInput.addEventListener('input', () => {
      const val = emailInput.value.trim();
      if (val.length === 0) {
        emailInput.classList.remove('is-valid', 'is-invalid');
        if (emailErrorEl) emailErrorEl.textContent = '';
        return;
      }

      if (val.includes('@') && val.includes('.')) {
        const check = checkEmailSyntaxAndRules(val);
        if (!check.ok) {
          emailInput.classList.add('is-invalid');
          if (emailErrorEl) emailErrorEl.innerHTML = `<i class="bi bi-exclamation-circle"></i> ${check.reason}`;
        } else {
          emailInput.classList.remove('is-invalid');
          if (emailErrorEl) emailErrorEl.textContent = '';
        }
      } else {
        emailInput.classList.remove('is-invalid');
        if (emailErrorEl) emailErrorEl.textContent = '';
      }
    });

    emailInput.addEventListener('blur', async () => {
      const val = emailInput.value.trim();
      if (!val) return;

      const check = checkEmailSyntaxAndRules(val);
      if (!check.ok) {
        emailInput.classList.add('is-invalid');
        if (emailErrorEl) emailErrorEl.innerHTML = `<i class="bi bi-exclamation-circle"></i> ${check.reason}`;
        return;
      }

      const domainCheck = await verifyEmailDomainExists(check.domain);
      if (!domainCheck.ok) {
        emailInput.classList.add('is-invalid');
        if (emailErrorEl) emailErrorEl.innerHTML = `<i class="bi bi-x-circle"></i> ${domainCheck.reason}`;
      } else {
        emailInput.classList.remove('is-invalid');
        if (emailErrorEl) emailErrorEl.textContent = '';
      }
    });
  }

  if (btnSendAnother && contactForm && contactSuccessMsg) {
    btnSendAnother.addEventListener('click', () => {
      contactForm.reset();
      contactForm.style.display = 'block';
      contactSuccessMsg.style.display = 'none';
      if (emailErrorEl) emailErrorEl.textContent = '';
      if (emailInput) emailInput.classList.remove('is-valid', 'is-invalid');
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('contactName');
      const subjectInput = document.getElementById('contactSubject');
      const messageInput = document.getElementById('contactMessage');
      const submitBtn = document.getElementById('contactSubmitBtn');

      let isValid = true;

      const validateField = (input, condition, errorText) => {
        const errorEl = document.getElementById(`${input.id}Error`);
        if (!condition) {
          input.classList.add('is-invalid');
          if (errorEl) errorEl.textContent = errorText;
          isValid = false;
        } else {
          input.classList.remove('is-invalid');
          if (errorEl) errorEl.textContent = '';
        }
      };

      validateField(nameInput, nameInput.value.trim().length > 0, 'Full name is required.');
      validateField(subjectInput, subjectInput.value.trim().length > 0, 'Subject is required.');
      validateField(
        messageInput,
        messageInput.value.trim().length >= 10,
        'Please enter a message with at least 10 characters.'
      );

      const emailVal = emailInput ? emailInput.value.trim() : '';
      const emailCheck = checkEmailSyntaxAndRules(emailVal);
      if (!emailCheck.ok) {
        emailInput.classList.add('is-invalid');
        if (emailErrorEl) emailErrorEl.innerHTML = `<i class="bi bi-exclamation-circle"></i> ${emailCheck.reason}`;
        emailInput.focus();
        showToast(emailCheck.reason);
        return false;
      }

      if (!isValid) return false;

      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Verifying email domain...';

      const domainCheck = await verifyEmailDomainExists(emailCheck.domain);
      if (!domainCheck.ok) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        emailInput.classList.add('is-invalid');
        if (emailErrorEl) emailErrorEl.innerHTML = `<i class="bi bi-x-circle"></i> ${domainCheck.reason}`;
        emailInput.focus();
        showToast(domainCheck.reason);
        return false;
      }

      submitBtn.innerHTML = 'Sending message...';

      try {
        const formData = new FormData(contactForm);
        const res = await fetch('https://formsubmit.co/ajax/mirajmiah964@gmail.com', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData
        });

        if (res.ok) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
          contactForm.reset();
          contactForm.style.display = 'none';
          if (contactSuccessMsg) contactSuccessMsg.style.display = 'block';
          showToast('Message delivered directly to Miraj Miah!');
          return;
        }
      } catch (err) {
        // Fallback below if fetch fails
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;

      const subjectEnc = encodeURIComponent(`[Portfolio Inquiry] ${subjectInput.value.trim()}`);
      const bodyEnc = encodeURIComponent(
        `Hi Miraj,\n\nName: ${nameInput.value.trim()}\nEmail: ${emailVal}\n\nMessage:\n${messageInput.value.trim()}\n`
      );
      window.location.href = `mailto:mirajmiah964@gmail.com?subject=${subjectEnc}&body=${bodyEnc}`;
      showToast('Opening your email client to send message...');
    });
  }
});
