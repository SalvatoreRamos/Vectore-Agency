/* ==========================================================================
   AGENCIA VECTORE — International Pages Controller (/en & /wraps)
   Theme toggle, Mobile Drawer, Dynamic Wrap Gallery, Lightbox & Frictionless
   English Quote Funnel (POST /api/quotations + WhatsApp Direct Bridge)
   ========================================================================== */

(function () {
    'use strict';

    const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:3000/api'
        : '/api';

    const WHATSAPP_NUMBER = '51950699910';

    // 100% Real Cloudinary Portfolio Items (Zero Stock Photos)
    const BASE_WRAP_ITEMS = [
        {
            id: 'mela-main',
            title: 'Mela Watermelon Water — Commercial Van',
            subtitle: 'New York, US · Delivered for NY Wrapz',
            description: 'Full commercial van wrap designed for high-visibility beverage distribution across New York routes. Delivered on 1:1 print-ready panels.',
            tag: 'FEATURED · NEW YORK',
            image: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713486/vectore-agency/qyolff5pz5oyiej4ojbz.avif',
            featured: true
        },
        {
            id: 'mela-side',
            title: 'Mela Van — Side Elevation & Panel Flow',
            subtitle: 'New York, US · Print-Ready Layout',
            description: 'Precision typography and seam placement around sliding doors, wheel wells, and body recesses.',
            tag: 'DETAIL VIEW',
            image: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713494/vectore-agency/x2cplpiknuk9rgbpzmcj.avif',
            featured: false
        },
        {
            id: 'mela-angle',
            title: 'Mela Van — Full-Body Brand Consistency',
            subtitle: 'New York, US · Ready to Print',
            description: 'Balanced color contrast and clean rear/side readability built for moving traffic.',
            tag: 'ANGLE VIEW',
            image: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713494/vectore-agency/ovymojmhdnudfmhsdojx.avif',
            featured: false
        },
        {
            id: 'fleet-partial',
            title: 'Commercial Fleet — Partial Vinyl Wrap',
            subtitle: 'Production Layout · Laminated UV Vinyl',
            description: 'Cost-effective high-impact partial wrap layout optimized to minimize material waste and speed up installation.',
            tag: 'PARTIAL WRAP',
            image: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1793476559/vectore-agency/nuebci2oonsiwjbe4gmt.avif',
            featured: false
        },
        {
            id: 'moto-full',
            title: 'Custom Full Motorcycle Wrap',
            subtitle: 'Bespoke Graphics · Full Coverage',
            description: 'Aggressive panel-matched contour design engineered for tight curves and multi-piece fairing installation.',
            tag: 'MOTO WRAP',
            image: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769638416/vectore-agency/qdfzwge8tufb2panywyu.avif',
            featured: false
        }
    ];

    const state = {
        gallery: [...BASE_WRAP_ITEMS],
        lightboxIdx: 0
    };

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function initThemeToggle() {
        const btn = document.getElementById('themeToggleBtn');
        if (!btn) return;
        btn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            try { localStorage.setItem('vectore_theme', next); } catch (_) {}
        });
    }

    function initMobileDrawer() {
        const drawer = document.getElementById('mobileDrawer');
        const openBtn = document.getElementById('mobileMenuBtn');
        const closeBtn = document.getElementById('mobileDrawerClose');
        if (!drawer || !openBtn) return;

        const toggle = (show) => {
            drawer.classList.toggle('is-open', show);
            drawer.setAttribute('aria-hidden', show ? 'false' : 'true');
            document.body.style.overflow = show ? 'hidden' : '';
        };
        openBtn.addEventListener('click', () => toggle(true));
        if (closeBtn) closeBtn.addEventListener('click', () => toggle(false));
        drawer.addEventListener('click', (e) => {
            if (e.target === drawer) toggle(false);
        });
        drawer.querySelectorAll('[data-drawer-link]').forEach((a) => {
            a.addEventListener('click', () => toggle(false));
        });
    }

    function renderWrapGallery() {
        const grid = document.getElementById('wrapsGalleryGrid');
        if (!grid) return;

        grid.innerHTML = state.gallery.map((item, idx) => `
            <article class="wrap-card ${item.featured ? 'wrap-card--featured' : ''}"
                data-wrap-idx="${idx}" role="button" tabindex="0">
                <div class="wrap-card__media">
                    <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="${idx === 0 ? 'eager' : 'lazy'}">
                    <div class="wrap-card__badges">
                        <span class="badge-pill badge-pill--cat">${escapeHtml(item.tag)}</span>
                    </div>
                </div>
                <div class="wrap-card__body">
                    <div>
                        <span class="wrap-card__meta">${escapeHtml(item.subtitle)}</span>
                        <h3 class="wrap-card__title">${escapeHtml(item.title)}</h3>
                        <p class="wrap-card__desc">${escapeHtml(item.description)}</p>
                    </div>
                    <div class="wrap-card__footer">
                        <span>Inspect Full View</span>
                        <span>↗</span>
                    </div>
                </div>
            </article>
        `).join('');

        grid.querySelectorAll('[data-wrap-idx]').forEach((el) => {
            const open = () => openLightbox(Number(el.getAttribute('data-wrap-idx')));
            el.addEventListener('click', open);
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    open();
                }
            });
        });
    }

    async function hydrateExtraWrapProjects() {
        if (!document.getElementById('wrapsGalleryGrid')) return;
        try {
            const res = await fetch(`${API_BASE}/projects`);
            const json = await res.json();
            const projects = Array.isArray(json?.data) ? json.data : [];
            const seenUrls = new Set(state.gallery.map(i => i.image));

            projects.forEach((p) => {
                const text = `${p.category || ''} ${p.title || ''} ${p.description || ''} ${p.client || ''}`.toLowerCase();
                if (!/wrap|vehicul|van|truck|fleet|moto|rotul/.test(text)) return;

                const urls = [
                    p.thumbnail,
                    ...(Array.isArray(p.images) ? p.images.map(img => (typeof img === 'string' ? img : img?.url)) : [])
                ].filter(Boolean);

                urls.forEach((url) => {
                    if (/images\.unsplash\.com/i.test(url) || seenUrls.has(url)) return;
                    seenUrls.add(url);
                    state.gallery.push({
                        id: `${p._id}-${seenUrls.size}`,
                        title: p.title || 'Commercial Wrap Project',
                        subtitle: `${p.location || 'International'} · ${p.publicClientLabel || p.client || 'White-Label'}`,
                        description: p.description || 'Custom commercial vehicle wrap design delivered print-ready.',
                        tag: (p.category || 'WRAP PROJECT').toUpperCase(),
                        image: url,
                        featured: false
                    });
                });
            });

            renderWrapGallery();
        } catch (err) {
            console.warn('Wrap gallery using verified built-in portfolio:', err.message);
        }
    }

    function openLightbox(idx) {
        const box = document.getElementById('wrapLightbox');
        const img = document.getElementById('wrapLightboxImg');
        const cap = document.getElementById('wrapLightboxCaption');
        if (!box || !img || !state.gallery.length) return;

        state.lightboxIdx = (idx + state.gallery.length) % state.gallery.length;
        const item = state.gallery[state.lightboxIdx];
        img.src = item.image;
        img.alt = item.title;
        if (cap) {
            cap.innerHTML = `<strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.subtitle)}</span>`;
        }
        box.classList.add('is-open');
        box.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        const box = document.getElementById('wrapLightbox');
        if (!box) return;
        box.classList.remove('is-open');
        box.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function initLightbox() {
        const box = document.getElementById('wrapLightbox');
        if (!box) return;

        const closeBtn = document.getElementById('wrapLightboxClose');
        const prevBtn = document.getElementById('wrapLightboxPrev');
        const nextBtn = document.getElementById('wrapLightboxNext');

        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        if (prevBtn) prevBtn.addEventListener('click', () => openLightbox(state.lightboxIdx - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => openLightbox(state.lightboxIdx + 1));

        box.addEventListener('click', (e) => {
            if (e.target === box) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (!box.classList.contains('is-open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') openLightbox(state.lightboxIdx - 1);
            if (e.key === 'ArrowRight') openLightbox(state.lightboxIdx + 1);
        });
    }

    function initEnglishQuoteForm() {
        const form = document.getElementById('intlQuoteForm');
        if (!form) return;

        const tabButtons = document.querySelectorAll('[data-intl-channel]');
        const submitBtn = form.querySelector('[data-submit-btn]');
        const submitLabel = form.querySelector('[data-submit-label]');
        const submitHint = form.querySelector('[data-submit-hint]');
        const successBox = document.getElementById('intlQuoteSuccess');

        tabButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const channel = btn.getAttribute('data-intl-channel');
                tabButtons.forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');

                form.setAttribute('data-channel', channel);
                const isEmail = channel === 'formal_proforma';
                form.classList.toggle('is-proforma-mode', isEmail);

                if (submitBtn) {
                    submitBtn.classList.toggle('btn-submit-b2b--wa', !isEmail);
                    submitBtn.classList.toggle('btn-submit-b2b--email', isEmail);
                }
                if (submitLabel) {
                    submitLabel.textContent = isEmail ? 'Send via Email ✉️' : 'Send via WhatsApp ↗';
                }
                if (submitHint) {
                    submitHint.textContent = isEmail
                        ? 'We will reply directly to your email with timeline and quote.'
                        : 'Opens WhatsApp with your brief pre-filled for an instant reply.';
                }
            });
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fd = new FormData(form);
            const channel = form.getAttribute('data-channel') || 'whatsapp_direct';
            const payload = {
                website_url: (fd.get('website_url') || '').toString().trim(),
                name: (fd.get('name') || '').toString().trim(),
                companyOrRuc: (fd.get('companyOrRuc') || '').toString().trim(),
                city: (fd.get('city') || '').toString().trim(),
                service: (fd.get('service') || 'Commercial Vehicle Wrap Design').toString().trim(),
                email: (fd.get('email') || '').toString().trim(),
                rfpLink: (fd.get('rfpLink') || '').toString().trim(),
                description: (fd.get('description') || '').toString().trim(),
                channel,
                source: 'en'
            };

            if (!payload.name || !payload.description) {
                alert('Please enter your name and a brief description of your project.');
                return;
            }
            if (channel === 'formal_proforma' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
                alert('Please enter a valid email address so we can reply.');
                return;
            }

            if (channel === 'whatsapp_direct') {
                const lines = [
                    '*PROJECT INQUIRY — AGENCIA VECTORE*',
                    '────────────────────────',
                    `• *Name:* ${payload.name}`
                ];
                if (payload.companyOrRuc) lines.push(`• *Shop / Brand:* ${payload.companyOrRuc}`);
                if (payload.city) lines.push(`• *Location:* ${payload.city}`);
                lines.push(`• *Service:* ${payload.service}`);
                lines.push('────────────────────────');
                lines.push(`*Brief:*\n${payload.description}`);

                const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

                fetch(`${API_BASE}/quotations`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                    keepalive: true
                }).catch(() => {});

                window.open(waUrl, '_blank', 'noopener,noreferrer');

                form.style.display = 'none';
                if (successBox) {
                    const t = successBox.querySelector('[data-success-title]');
                    const m = successBox.querySelector('[data-success-msg]');
                    if (t) t.textContent = 'Opening WhatsApp!';
                    if (m) {
                        m.innerHTML = `Inquiry saved for <strong>${escapeHtml(payload.name)}</strong>. If WhatsApp did not open automatically, <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" style="color:var(--vf-amber-text);text-decoration:underline;font-weight:600;">click here to open the chat</a>.`;
                    }
                    successBox.classList.add('is-visible');
                }
                return;
            }

            const prevLabel = submitLabel ? submitLabel.textContent : '';
            if (submitBtn) submitBtn.disabled = true;
            if (submitLabel) submitLabel.textContent = 'Sending...';

            try {
                const res = await fetch(`${API_BASE}/quotations`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const json = await res.json();
                if (!res.ok || !json.success) {
                    throw new Error(json.message || 'Could not send request. Try WhatsApp instead.');
                }
                form.style.display = 'none';
                if (successBox) {
                    const t = successBox.querySelector('[data-success-title]');
                    const m = successBox.querySelector('[data-success-msg]');
                    if (t) t.textContent = `Request ${json.quotationCode || ''} Received`;
                    if (m) m.textContent = `We will reply to ${payload.email} with availability, timeline, and pricing.`;
                    successBox.classList.add('is-visible');
                }
            } catch (err) {
                alert(err.message || 'Error sending inquiry. Please try WhatsApp.');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (submitLabel) submitLabel.textContent = prevLabel;
            }
        });

        const resetBtn = document.getElementById('intlQuoteReset');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                form.reset();
                form.style.display = '';
                if (successBox) successBox.classList.remove('is-visible');
            });
        }
    }

    function initCopyEmail() {
        const btn = document.getElementById('copyEmailBtn');
        if (!btn) return;
        btn.addEventListener('click', async () => {
            const email = btn.getAttribute('data-copy-email') || 'contacto@agenciavectore.com';
            try {
                await navigator.clipboard.writeText(email);
                const prev = btn.textContent;
                btn.textContent = 'Copied!';
                setTimeout(() => { btn.textContent = prev; }, 1800);
            } catch (_) {
                window.location.href = `mailto:${email}`;
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const yearEl = document.getElementById('currentYear');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        initThemeToggle();
        initMobileDrawer();
        renderWrapGallery();
        hydrateExtraWrapProjects();
        initLightbox();
        initEnglishQuoteForm();
        initCopyEmail();
    });
})();
