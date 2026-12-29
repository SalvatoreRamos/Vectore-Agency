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

    // Mela (New York) is featured ONCE in the /wraps Hero; clicking it opens all 3 views in lightbox
    const HERO_FEATURED_WRAP = {
        id: 'mela-ny-van',
        title: 'Mela Watermelon Water — Commercial Van',
        subtitle: 'New York, US · Delivered for NY Wrapz',
        photos: [
            {
                url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713494/vectore-agency/ovymojmhdnudfmhsdojx.avif',
                caption: 'Mela Watermelon Water — 4-Angle Full Van Wrap (New York, NY Wrapz)'
            },
            {
                url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713494/vectore-agency/x2cplpiknuk9rgbpzmcj.avif',
                caption: 'Mela Van — Side Elevation & Print-Ready Panel Flow'
            },
            {
                url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713486/vectore-agency/qyolff5pz5oyiej4ojbz.avif',
                caption: 'Mela Watermelon Water — Commercial Brand Concept'
            }
        ]
    };

    const MELA_DEDUP_IDS = new Set([
        'qyolff5pz5oyiej4ojbz',
        'x2cplpiknuk9rgbpzmcj',
        'ovymojmhdnudfmhsdojx'
    ]);

    // Gallery shows non-duplicate wrap projects + automatically loads new wrap projects uploaded in Admin
    const BASE_WRAP_ITEMS = [
        {
            id: 'fleet-partial',
            title: 'Commercial Fleet — Partial Vinyl Wrap',
            subtitle: 'Production Layout · Laminated UV Vinyl',
            description: 'Cost-effective high-impact partial wrap layout optimized to minimize material waste and speed up installation.',
            tag: 'PARTIAL WRAP',
            image: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1793476559/vectore-agency/nuebci2oonsiwjbe4gmt.avif',
            photos: [
                {
                    url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1793476559/vectore-agency/nuebci2oonsiwjbe4gmt.avif',
                    caption: 'Commercial Fleet — Partial Vinyl Wrap'
                }
            ],
            featured: false
        },
        {
            id: 'moto-full',
            title: 'Custom Full Motorcycle Wrap',
            subtitle: 'Bespoke Graphics · Full Coverage',
            description: 'Aggressive panel-matched contour design engineered for tight curves and multi-piece fairing installation.',
            tag: 'MOTO WRAP',
            image: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769638416/vectore-agency/qdfzwge8tufb2panywyu.avif',
            photos: [
                {
                    url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769638416/vectore-agency/qdfzwge8tufb2panywyu.avif',
                    caption: 'Custom Full Motorcycle Wrap'
                }
            ],
            featured: false
        }
    ];

    const state = {
        gallery: [...BASE_WRAP_ITEMS],
        lightboxSlides: [],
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

        grid.classList.toggle('wraps-gallery-grid--two', state.gallery.length === 2);

        grid.innerHTML = state.gallery.map((item, idx) => {
            const count = Array.isArray(item.photos) ? item.photos.length : 1;
            const footerLabel = count > 1 ? `Inspect ${count} Views` : 'Inspect Full View';
            return `
            <article class="wrap-card" data-wrap-idx="${idx}" role="button" tabindex="0">
                <div class="wrap-card__media">
                    <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
                    <div class="wrap-card__badges">
                        <span class="badge-pill badge-pill--cat">${escapeHtml(item.tag)}</span>
                        ${count > 1 ? `<span class="badge-pill badge-pill--cat">${count} PHOTOS</span>` : ''}
                    </div>
                </div>
                <div class="wrap-card__body">
                    <div>
                        <span class="wrap-card__meta">${escapeHtml(item.subtitle)}</span>
                        <h3 class="wrap-card__title">${escapeHtml(item.title)}</h3>
                        <p class="wrap-card__desc">${escapeHtml(item.description)}</p>
                    </div>
                    <div class="wrap-card__footer">
                        <span>${footerLabel}</span>
                        <span>↗</span>
                    </div>
                </div>
            </article>
        `;
        }).join('');

        grid.querySelectorAll('[data-wrap-idx]').forEach((el) => {
            const open = () => openProjectLightbox(Number(el.getAttribute('data-wrap-idx')));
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

                const rawUrls = [
                    p.thumbnail,
                    ...(Array.isArray(p.images) ? p.images.map(img => (typeof img === 'string' ? img : img?.url)) : [])
                ].filter(Boolean);

                // Skip Mela since it is already featured once in the Hero showcase
                const isMela = /mela|ny wrapz/.test(text) || rawUrls.some((u) => {
                    for (const id of MELA_DEDUP_IDS) {
                        if (u.includes(id)) return true;
                    }
                    return false;
                });
                if (isMela) return;

                const uniqueUrls = [];
                rawUrls.forEach((u) => {
                    if (!u || /images\.unsplash\.com/i.test(u) || uniqueUrls.includes(u)) return;
                    uniqueUrls.push(u);
                });
                if (!uniqueUrls.length || seenUrls.has(uniqueUrls[0])) return;

                uniqueUrls.forEach(u => seenUrls.add(u));
                const title = p.title || 'Commercial Wrap Project';
                const subtitle = `${p.location || 'International'} · ${p.publicClientLabel || p.client || 'White-Label'}`;
                state.gallery.unshift({
                    id: String(p._id || `wrap-${seenUrls.size}`),
                    title,
                    subtitle,
                    description: p.description || 'Custom commercial vehicle wrap design delivered print-ready.',
                    tag: (p.category || 'WRAP PROJECT').toUpperCase(),
                    image: uniqueUrls[0],
                    photos: uniqueUrls.map((u, i) => ({
                        url: u,
                        caption: uniqueUrls.length > 1 ? `${title} (${i + 1}/${uniqueUrls.length})` : title
                    })),
                    featured: false
                });
            });

            renderWrapGallery();
        } catch (err) {
            console.warn('Wrap gallery using verified built-in portfolio:', err.message);
        }
    }

    function openLightboxWithSlides(slides, startIdx = 0) {
        const box = document.getElementById('wrapLightbox');
        if (!box || !slides.length) return;
        state.lightboxSlides = slides;
        state.lightboxIdx = (startIdx + slides.length) % slides.length;
        renderLightboxSlide();
        box.classList.add('is-open');
        box.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function renderLightboxSlide() {
        const img = document.getElementById('wrapLightboxImg');
        const cap = document.getElementById('wrapLightboxCaption');
        const prevBtn = document.getElementById('wrapLightboxPrev');
        const nextBtn = document.getElementById('wrapLightboxNext');
        const slides = state.lightboxSlides;
        if (!img || !slides.length) return;

        const slide = slides[state.lightboxIdx];
        img.src = slide.url;
        img.alt = slide.caption || slide.title || 'Commercial vehicle wrap';
        if (cap) {
            const counter = slides.length > 1 ? ` · ${state.lightboxIdx + 1} / ${slides.length}` : '';
            cap.innerHTML = `<strong>${escapeHtml(slide.caption || slide.title)}</strong><span>${escapeHtml(slide.subtitle || '')}${counter}</span>`;
        }
        const showNav = slides.length > 1;
        if (prevBtn) prevBtn.style.display = showNav ? 'grid' : 'none';
        if (nextBtn) nextBtn.style.display = showNav ? 'grid' : 'none';
    }

    function openProjectLightbox(projectIdx) {
        const item = state.gallery[projectIdx];
        if (!item) return;
        if (Array.isArray(item.photos) && item.photos.length > 1) {
            openLightboxWithSlides(
                item.photos.map(ph => ({ url: ph.url, caption: ph.caption, subtitle: item.subtitle })),
                0
            );
            return;
        }
        // Single-photo card: allow stepping across all gallery projects
        const allSlides = state.gallery.map(g => ({
            url: g.image,
            caption: g.title,
            subtitle: g.subtitle
        }));
        openLightboxWithSlides(allSlides, projectIdx);
    }

    function stepLightbox(delta) {
        if (!state.lightboxSlides.length) return;
        state.lightboxIdx = (state.lightboxIdx + delta + state.lightboxSlides.length) % state.lightboxSlides.length;
        renderLightboxSlide();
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

        const heroShowcase = document.getElementById('heroMelaShowcase');
        if (heroShowcase) {
            heroShowcase.addEventListener('click', () => {
                openLightboxWithSlides(
                    HERO_FEATURED_WRAP.photos.map(ph => ({
                        url: ph.url,
                        caption: ph.caption,
                        subtitle: HERO_FEATURED_WRAP.subtitle
                    })),
                    0
                );
            });
        }

        const closeBtn = document.getElementById('wrapLightboxClose');
        const prevBtn = document.getElementById('wrapLightboxPrev');
        const nextBtn = document.getElementById('wrapLightboxNext');

        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        if (prevBtn) prevBtn.addEventListener('click', () => stepLightbox(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => stepLightbox(1));

        box.addEventListener('click', (e) => {
            if (e.target === box) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (!box.classList.contains('is-open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') stepLightbox(-1);
            if (e.key === 'ArrowRight') stepLightbox(1);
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
