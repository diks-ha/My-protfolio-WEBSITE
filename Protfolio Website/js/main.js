/*
  js/main.js
  Purpose: Handles theme toggle (localStorage), mobile nav with focus trap, smooth scroll, intersection reveal animations,
           rendering projects dynamically, and simple contact form validation/mailto fallback.
  Pattern: Module (ESM) to avoid globals.
*/

const App = (() => {
  // ====== Data (projects array) ======
  // Replace placeholder thumbnails and URLs as needed.
  const projects = [
    {
      id: "p1",
      title: "Password Generator UI",
      description: "A responsive UI library demonstrating CSS Grid and accessibility patterns.",
      tech: ["HTML", "CSS", "JavaScript"],
      thumbnail: "assets/project1.jpg", // REPLACE: assets/project1.jpg
      liveUrl: "https://password-generator-project-ffvx.onrender.com",
      repoUrl: "https://github.com/diks-ha/Password-generator-project.git"
    },
    {
      id: "p2",
      title: "Car Registration App",
      description: "A small client-side app to manage tasks with localStorage persistence and keyboard support.",
      tech: ["PowerApps", "Power Automate", "SharePoint"],
      thumbnail: "assets/project2.jpg", // REPLACE: assets/project2.jpg
      liveUrl: "https://apps.powerapps.com/play/e/06eac8e0-96c2-e59e-8fd4-969bc5abb554/a/c3d659e4-adb1-4451-81cd-66ba032a3ae4?tenantId=e483380b-6175-4e07-9d72-9dff0d7cc7e8&hint=18b72acd-e06b-4337-9217-5abef414b3ad&source=sharebutton&sourcetime=1759829101866",
    },
    {
      id: "p3",
      title: "Portfolio Skeleton",
      description: "This very portfolio template, built with vanilla HTML/CSS/JS and deployable to GitHub Pages.",
      tech: ["HTML", "CSS", "JS"],
      thumbnail: "assets/project3.jpg", // REPLACE: assets/project3.jpg
      liveUrl: "https://example.com/portfolio",
      repoUrl: "https://github.com/USERNAME/portfolio"
    }
  ];

  // ====== Utilities ======
  const el = (selector, scope = document) => scope.querySelector(selector);
  const els = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ====== Theme handling ======
  const themeKey = 'site-theme';
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
    localStorage.setItem(themeKey, theme);
  };

  const initTheme = () => {
    const saved = localStorage.getItem(themeKey);
    if (saved) {
      applyTheme(saved);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }

    els('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    });
  };

  // ====== Year in footer ======
  const setYear = () => {
    const year = new Date().getFullYear();
    ['year', 'yearAbout', 'yearProjects', 'yearContact'].forEach(id => {
      const elYr = document.getElementById(id);
      if (elYr) elYr.textContent = year;
    });
  };

  // ====== Mobile nav with focus trap ======
  const initMobileNav = () => {
    const toggles = els('.nav-toggle');
    toggles.forEach(toggle => {
      const targetId = toggle.getAttribute('aria-controls');
      const nav = document.getElementById(targetId);
      if (!nav) return;

      const open = () => {
        nav.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Close navigation');
        // trap focus to nav
        trapFocus(nav);
      };

      const close = () => {
        nav.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
        releaseFocusTrap();
      };

      toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        if (isOpen) close(); else open();
      });

      // ensure links close nav on selection
      nav.addEventListener('click', (ev) => {
        if (ev.target.tagName === 'A') close();
      });
    });

    // Simple focus trap implementation
    let previousFocused = null;
    const trapFocus = (container) => {
      previousFocused = document.activeElement;
      container.setAttribute('tabindex', '-1');
      container.focus();
      container.addEventListener('keydown', handleTrap);
    };
    const releaseFocusTrap = () => {
      const container = document.querySelector('.primary-nav[aria-hidden="false"]');
      if (container) container.removeEventListener('keydown', handleTrap);
      if (previousFocused && previousFocused.focus) previousFocused.focus();
    };
    const handleTrap = (e) => {
      if (e.key === 'Escape') {
        // Close visible nav when Escape is pressed
        const visibleNav = document.querySelector('.primary-nav[aria-hidden="false"]');
        if (visibleNav) {
          const togg = document.querySelector(`.nav-toggle[aria-controls="${visibleNav.id}"]`);
          if (togg) togg.click();
        }
      }
      // basic tab trapping
      if (e.key === 'Tab') {
        const visibleNav = document.querySelector('.primary-nav[aria-hidden="false"]');
        if (!visibleNav) return;
        const focusable = Array.from(visibleNav.querySelectorAll('a,button,input,textarea,select,[tabindex]:not([tabindex="-1"])'))
          .filter(n => !n.hasAttribute('disabled'));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
  };

  // ====== Smooth scroll for internal links ======
  const initSmoothScroll = () => {
    if ('scrollBehavior' in document.documentElement.style) {
      document.documentElement.style.scrollBehavior = 'smooth';
    }
    // Enhance anchors
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      const href = a.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth' });
      }
    });
  };

  // ====== Scroll reveal using IntersectionObserver ======
  const initReveal = () => {
    const revealEls = els('.reveal');
    if (!revealEls.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // once visible, unobserve to improve performance
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(elm => io.observe(elm));
  };

  // ====== Projects rendering ======
  const renderProjects = (targetSelector, limit) => {
    const container = document.querySelector(targetSelector);
    if (!container) return;
    const items = typeof limit === 'number' ? projects.slice(0, limit) : projects;
    container.innerHTML = items.map(p => `
      <article class="project-card" id="${p.id}">
        <img class="project-thumb" src="${p.thumbnail}" alt="${p.title} screenshot">
        <div class="project-card__body">
          <h3 class="project-card__title">${p.title}</h3>
          <p class="project-card__desc">${p.description}</p>
          <div class="tech-tags">
            ${p.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
          </div>
          <div style="margin-top:12px; display:flex; gap:8px;">
            <a class="btn" href="${p.liveUrl}" target="_blank" rel="noopener noreferrer">Live</a>
            <a class="btn" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">Code</a>
          </div>
        </div>
      </article>
    `).join('');
  };

  // ====== Contact form validation + mailto fallback ======
  const initContactForm = () => {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const errorName = el('#errorName');
    const errorEmail = el('#errorEmail');
    const errorMessage = el('#errorMessage');
    const success = el('#formSuccess');
    const mailFallbackBtn = el('#contactMailFallback');

    const validate = (name, email, message) => {
      let ok = true;
      if (!name || name.trim().length < 2) {
        errorName.textContent = 'Please enter your name (min 2 characters).';
        ok = false;
      } else errorName.textContent = '';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        errorEmail.textContent = 'Please enter a valid email address.';
        ok = false;
      } else errorEmail.textContent = '';

      if (!message || message.trim().length < 6) {
        errorMessage.textContent = 'Please enter a message (min 6 characters).';
        ok = false;
      } else errorMessage.textContent = '';

      return ok;
    };

    const prepareMailTo = (name, email, message) => {
      const to = 'EMAIL@EXAMPLE.COM'; // REPLACE: change to your email
      const subject = encodeURIComponent(`Contact from portfolio: ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      return `mailto:${to}?subject=${subject}&body=${body}`;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value;
      const email = form.email.value;
      const message = form.message.value;

      if (!validate(name, email, message)) {
        return;
      }

      // Try to open mail client via mailto: (fallback for no backend)
      const mailto = prepareMailTo(name, email, message);
      const opened = window.location.href = mailto;
      success.hidden = false;
      // Show user-friendly message (form not actually posted to a server)
      success.textContent = 'A message has been prepared in your email client. If it did not open, use the fallback button or copy the email address.';
      form.reset();
    });

    mailFallbackBtn && mailFallbackBtn.addEventListener('click', () => {
      const mailto = prepareMailTo('NAME', 'EMAIL@EXAMPLE.COM', 'Hello'); // generic
      window.location.href = mailto;
    });
  };

  // ====== Initialize everything ======
  const init = () => {
    initTheme();
    setYear();
    initMobileNav();
    initSmoothScroll();
    initReveal();
    renderProjects('#projectsGrid'); // full projects page
    renderProjects('#projectsPreviewGrid', 3); // small preview on index
    initContactForm();
  };

  return { init, projects }; // expose for debugging if necessary
})();

// Initialize when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
