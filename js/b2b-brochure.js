/**
 * AGENCIA VECTORE — Unified B2B Corporate Brochure Controller
 * Streamlined copy, zero repetitive filler tags, dynamic Vectore Flow showcase,
 * Admin-controlled Hero + Fallback, OPEN PROJECT card, and Dual Direct-Close Funnel.
 */

(function () {
    'use strict';

    const VECTORE_FLOW_DEFAULT_IMAGE = 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1786081269/vectore-agency/xmtxp0blh5x6ftrx0ah1.avif';

    // =========================================================================
    // CURATED FALLBACK DATA (100% Real Cloudinary Assets, Zero Stock Photos)
    // =========================================================================
    const FALLBACK_SECTORS = [
        { id: 'food', name: 'Gastronomía & Restaurantes', subtitle: '', icon: 'layers', isActive: true, order: 1 },
        { id: 'wraps', name: 'Vehicle Wraps (EE. UU. & Perú)', subtitle: '', icon: 'truck', isActive: true, order: 2 },
        { id: 'tourism', name: 'Turismo & Experiencias', subtitle: '', icon: 'compass', isActive: true, order: 3 },
        { id: 'retail', name: 'Comercio Local & Retail', subtitle: '', icon: 'building', isActive: true, order: 4 },
        { id: 'whitelabel', name: 'Marca Blanca · Agencias de Lima', subtitle: '', icon: 'shield', isActive: true, order: 5 },
        { id: 'software', name: 'Software Operativo & SaaS', subtitle: '', icon: 'activity', isActive: true, order: 6 }
    ];

    const FALLBACK_CASES = [
        {
            _id: 'case-mela-van',
            title: 'Van',
            client: 'Mela Watermelon Water',
            isWhiteLabel: false,
            publicClientLabel: 'NY Wrapz',
            sector: 'Vehicle Wraps',
            location: 'New York, US.',
            category: 'Branding Vehicular',
            description: 'Rotulación integral en vinil vehicular UV para visibilidad de marca en ruta mayorista y puntos de venta.',
            deliverables: ['Plantilla 1:1', 'Diseño Vehicular', 'Pre-prensa'],
            thumbnail: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713486/vectore-agency/qyolff5pz5oyiej4ojbz.avif',
            images: [
                { url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713494/vectore-agency/x2cplpiknuk9rgbpzmcj.avif', caption: 'Vista lateral — Mela Watermelon Water (New York).' },
                { url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713494/vectore-agency/ovymojmhdnudfmhsdojx.avif', caption: 'Detalle de integración sobre carrocería.' }
            ],
            date: '2026-01-29',
            isFeatured: true
        },
        {
            _id: 'case-mati-cafe',
            title: 'Marinera',
            client: 'Mati Café',
            isWhiteLabel: false,
            sector: 'Gastronomía',
            location: 'Pucallpa, Ucayali',
            category: 'Branding',
            description: 'Identidad de marca y sistema gráfico comercial para cafetería regional.',
            deliverables: ['Identidad Visual', 'Dirección de Arte'],
            thumbnail: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769712977/vectore-agency/d4vifhner4a0rmcbejni.avif',
            images: [
                { url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769712977/vectore-agency/d4vifhner4a0rmcbejni.avif', caption: 'Branding Mati Café.' }
            ],
            date: '2026-01-29',
            isFeatured: false
        },
        {
            _id: 'case-tita-tours',
            title: 'Turismo',
            client: 'Tita Tours',
            isWhiteLabel: false,
            sector: 'Turismo',
            location: 'Pucallpa, Ucayali',
            category: 'Catálogo Virtual',
            description: 'Catálogo digital comercial y sistema visual para operadora de turismo.',
            deliverables: ['Catálogo Digital', 'Identidad Visual'],
            thumbnail: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713129/vectore-agency/mpbezdxyyf6uampjw8m2.avif',
            images: [
                { url: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769713129/vectore-agency/mpbezdxyyf6uampjw8m2.avif', caption: 'Catálogo virtual Tita Tours.' }
            ],
            date: '2026-01-29',
            isFeatured: false
        }
    ];

    const FALLBACK_TESTIMONIALS = [
        {
            _id: 'test-ny-wrapz',
            clientName: 'Emmanuel',
            businessName: 'NY Wrapz (Nueva York)',
            comment: 'Mis clientes quedan muy contentos con los diseños que Vectore hace para sus vehículos.',
            photo: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769895934/vectore-agency/gkuohopekhumifrttthg.avif'
        },
        {
            _id: 'test-pintos',
            clientName: 'Alberth',
            businessName: "Pinto's Barbershop",
            comment: 'Gracias al ojo experto de Vectore pude darle a mi local de barbería una nueva estética.',
            photo: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769893553/vectore-agency/emkjmjxcdkzjrajedmxl.avif'
        },
        {
            _id: 'test-tita-tours',
            clientName: 'Nuria',
            businessName: 'Tita Tours',
            comment: 'Desde la creación de mi Logo, mi empresa de turismo en Pucallpa se ha posicionado entre los más destacados de la región.',
            photo: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769202311/vectore-agency/t1cjgwfidmfdlicds2wm.avif'
        }
    ];

    const FALLBACK_WORKSHOP = [
        {
            _id: 'ws-1',
            name: 'Señalética Normativa',
            category: 'estructuras',
            tagLabel: 'Corpóreos & Señalética',
            imageUrl: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1774388332/vectore-agency/gshrthcay0ll2ulyrkd6.avif',
            description: 'Señalización fotoluminiscente, reflectiva y directorios en PVC, Celtex y acrílico para locales y plantas.'
        },
        {
            _id: 'ws-2',
            name: 'Viniles de Gran Formato UV',
            category: 'gran-formato',
            tagLabel: 'Gran Formato UV',
            imageUrl: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1774390071/vectore-agency/ytjbsndu4oldrlyznu58.avif',
            description: 'Impresión UV de alto tránsito, murales promocionales y vinil microperforado para retail y fachadas.'
        },
        {
            _id: 'ws-3',
            name: 'Letreros Corpóreos LED',
            category: 'estructuras',
            tagLabel: 'Corpóreos & LED',
            imageUrl: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769636974/vectore-agency/hv0yzecbqtpkmnepnm84.avif',
            description: 'Letras volumétricas en acrílico, Alucobond y acero con iluminación LED y montaje supervisado.'
        },
        {
            _id: 'ws-4',
            name: 'Banner Alta Resistencia',
            category: 'gran-formato',
            tagLabel: 'Gigantografías',
            imageUrl: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1774388343/vectore-agency/pev18oulushdyoe1dhft.avif',
            description: 'Impresión en lona gruesa de alta durabilidad exterior para fachadas, eventos y campañas.'
        },
        {
            _id: 'ws-5',
            name: 'Vinil Vehicular Parcial',
            category: 'vehicular',
            tagLabel: 'Vehicular',
            imageUrl: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1793476559/vectore-agency/nuebci2oonsiwjbe4gmt.avif',
            description: 'Rotulación comercial parcial con vinil automotriz laminado UV para flotas y reparto.'
        },
        {
            _id: 'ws-6',
            name: 'Rotulación Integral de Moto',
            category: 'vehicular',
            tagLabel: 'Vehicular',
            imageUrl: 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1769638416/vectore-agency/qdfzwge8tufb2panywyu.avif',
            description: 'Diseño a medida y aplicación con vinil adhesivo laminado de alta resistencia.'
        }
    ];

    const SECTOR_ICONS = {
        building: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="6" x2="15" y2="6"/><line x1="9" y1="10" x2="15" y2="10"/><line x1="9" y1="14" x2="15" y2="14"/><line x1="9" y1="18" x2="15" y2="18"/></svg>',
        landmark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
        film: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>',
        truck: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
        leaf: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
        shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        activity: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
        compass: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
        layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
    };

    // =========================================================================
    // STATE
    // =========================================================================
    const state = {
        whatsappNumber: '51950699910',
        floatingProject: null,
        cases: [],
        activeCaseFilter: 'all',
        workshopItems: [],
        activeWorkshopFilter: 'all'
    };

    // =========================================================================
    // HELPERS
    // =========================================================================
    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function isVideoUrl(url) {
        if (!url) return false;
        return /\.(mp4|webm|mov|ogg)(\?|$)/i.test(url) || url.includes('/video/upload/');
    }

    function formatShortDate(dateInput) {
        if (!dateInput) return '2026';
        const d = new Date(dateInput);
        if (Number.isNaN(d.getTime())) return '2026';
        const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
        return `${months[d.getMonth()]} ${d.getFullYear()}`;
    }

    // =========================================================================
    // INITIALIZATION
    // =========================================================================
    document.addEventListener('DOMContentLoaded', () => {
        const yearEl = document.getElementById('currentYear');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        initNavbarAndDrawer();
        initThemeToggle();
        initLiquidGlassSheen();
        initModals();
        initQuotationForms();
        initCopyButtons();

        // Immediate crisp first paint
        renderSectorsMarquee(FALLBACK_SECTORS);
        state.cases = FALLBACK_CASES;
        renderCasesGrid();
        renderTestimonialsGrid(FALLBACK_TESTIMONIALS);
        bindFloatingProjectCard(FALLBACK_CASES[0], 'OPEN PROJECT');
        state.workshopItems = FALLBACK_WORKSHOP;
        renderWorkshopGrid();

        // Hydrate live Admin configuration & MongoDB records in parallel
        Promise.allSettled([
            loadSiteConfig(),
            loadPortfolio(),
            loadTestimonials(),
            loadWorkshop(),
            loadSoftwarePreview()
        ]).finally(() => {
            hidePreloader();
        });

        setTimeout(hidePreloader, 800);
    });

    function hidePreloader() {
        const preloader = document.getElementById('b2bPreloader');
        if (preloader && !preloader.classList.contains('is-hidden')) {
            preloader.classList.add('is-hidden');
        }
    }

    // =========================================================================
    // NAVBAR, MOBILE DRAWER & THEME TOGGLE
    // =========================================================================
    function initNavbarAndDrawer() {
        const header = document.getElementById('b2bHeader');
        const onScroll = () => {
            if (!header) return;
            header.classList.toggle('is-scrolled', window.scrollY > 40);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        const burger = document.getElementById('mobileMenuBtn');
        const drawer = document.getElementById('mobileDrawer');
        const closeBtn = document.getElementById('mobileDrawerClose');

        const toggleDrawer = (open) => {
            if (!drawer) return;
            drawer.classList.toggle('is-open', open);
            drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
            document.body.style.overflow = open ? 'hidden' : '';
        };

        if (burger) burger.addEventListener('click', () => toggleDrawer(true));
        if (closeBtn) closeBtn.addEventListener('click', () => toggleDrawer(false));
        if (drawer) {
            drawer.addEventListener('click', (e) => {
                if (e.target === drawer) toggleDrawer(false);
            });
            drawer.querySelectorAll('[data-drawer-link], [data-open-quote]').forEach((el) => {
                el.addEventListener('click', () => toggleDrawer(false));
            });
        }
    }

    function initThemeToggle() {
        const btn = document.getElementById('themeToggleBtn');
        if (!btn) return;

        btn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            try {
                localStorage.setItem('vectore_theme', next);
            } catch (_) { /* ignore */ }
        });
    }

    function initLiquidGlassSheen() {
        let rafPending = false;
        document.addEventListener('pointermove', (e) => {
            if (rafPending) return;
            const card = e.target.closest('.liquid-glass--interactive');
            if (!card) return;
            rafPending = true;
            requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--sheen-x', `${x}px`);
                card.style.setProperty('--sheen-y', `${y}px`);
                rafPending = false;
            });
        }, { passive: true });
    }

    function initCopyButtons() {
        const copyBtn = document.getElementById('copyEmailBtn');
        if (!copyBtn) return;
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.getAttribute('data-copy-email') || 'contacto@agenciavectore.com';
            try {
                await navigator.clipboard.writeText(email);
                const prev = copyBtn.textContent;
                copyBtn.textContent = '¡Copiado!';
                setTimeout(() => { copyBtn.textContent = prev; }, 1800);
            } catch (_) {
                window.location.href = `mailto:${email}`;
            }
        });
    }

    // =========================================================================
    // FASE 2: SITE CONFIG (HERO + FALLBACK + OPEN PROJECT + SECTORS + FOOTER)
    // =========================================================================
    async function loadSiteConfig() {
        const res = await api.getSiteConfig();
        if (!res || !res.success || !res.data) return;

        const cfg = res.data;
        const hero = cfg.hero || {};

        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el && val) el.textContent = val;
        };
        setTxt('heroBadgeText', hero.badgeText);
        setTxt('heroHeadline1', hero.headlineLine1);
        setTxt('heroHeadlineHighlight', hero.headlineHighlight);
        setTxt('heroSubtitle', hero.subtitle);
        setTxt('heroPrimaryCtaLabel', hero.primaryCtaText);
        setTxt('heroSecondaryCtaLabel', hero.secondaryCtaText);

        const heroEl = document.getElementById('inicio');
        if (heroEl && typeof hero.overlayOpacity === 'number') {
            heroEl.style.setProperty('--hero-overlay', String(hero.overlayOpacity));
        }

        applyHeroBackground(hero);

        const floatingCardCfg = hero.floatingCard || {};
        const floatingEl = document.getElementById('heroFloatingProject');
        if (floatingEl) {
            if (floatingCardCfg.enabled === false) {
                floatingEl.style.display = 'none';
            } else {
                floatingEl.style.display = '';
                const targetProj = cfg.floatingProject || state.cases[0] || FALLBACK_CASES[0];
                bindFloatingProjectCard(targetProj, floatingCardCfg.label || 'OPEN PROJECT');
            }
        }

        if (Array.isArray(cfg.sectors) && cfg.sectors.length > 0) {
            const activeSectors = cfg.sectors
                .filter(s => s.isActive !== false && s.name)
                .sort((a, b) => (a.order || 0) - (b.order || 0));
            if (activeSectors.length > 0) {
                renderSectorsMarquee(activeSectors);
            }
        }

        if (cfg.corporate) {
            const corp = cfg.corporate;
            if (corp.whatsappNumber) {
                state.whatsappNumber = corp.whatsappNumber.replace(/[^\d]/g, '') || '51950699910';
            }
            if (corp.email) {
                const emailLink = document.getElementById('footerEmailLink');
                const copyBtn = document.getElementById('copyEmailBtn');
                if (emailLink) {
                    emailLink.textContent = corp.email;
                    emailLink.href = `mailto:${corp.email}`;
                }
                if (copyBtn) copyBtn.setAttribute('data-copy-email', corp.email);
            }
            if (corp.phoneDisplay) {
                const phoneLink = document.getElementById('footerPhoneLink');
                if (phoneLink) {
                    phoneLink.textContent = corp.phoneDisplay;
                    phoneLink.href = `https://wa.me/${state.whatsappNumber}`;
                }
            }
            setTxt('footerAddressText', corp.address);
            if (corp.rucInfo) {
                const normalizedRucInfo = /RUC\s*20/i.test(corp.rucInfo)
                    ? 'Facturación Electrónica & OS · Confidencialidad (NDA).'
                    : corp.rucInfo;
                setTxt('footerRucInfo', normalizedRucInfo);
            }

            if (Array.isArray(corp.businessLines) && corp.businessLines.length > 0) {
                const girosGrid = document.getElementById('footerGirosGrid');
                if (girosGrid) {
                    girosGrid.innerHTML = corp.businessLines.map(line => `
                        <div class="giro-card">
                            <span class="giro-card__code">${escapeHtml(line.code || 'GIRO')}</span>
                            <h4>${escapeHtml(line.title)}</h4>
                            <p>${escapeHtml(line.description)}</p>
                        </div>
                    `).join('');
                }
            }
        }
    }

    function applyHeroBackground(hero) {
        const mediaContainer = document.getElementById('heroCustomMedia');
        if (!mediaContainer) return;

        const isMobile = window.matchMedia('(max-width: 640px)').matches;
        const rawUrl = (isMobile && hero.mobileBackgroundUrl) ? hero.mobileBackgroundUrl : hero.backgroundUrl;

        if (!rawUrl || hero.backgroundType === 'default') {
            mediaContainer.classList.remove('is-loaded');
            mediaContainer.innerHTML = '';
            return;
        }

        const useVideo = hero.backgroundType === 'video' || isVideoUrl(rawUrl);

        if (useVideo) {
            const video = document.createElement('video');
            video.autoplay = true;
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            video.setAttribute('playsinline', '');
            video.src = rawUrl;

            video.addEventListener('loadeddata', () => {
                mediaContainer.classList.add('is-loaded');
            });
            video.addEventListener('error', () => {
                mediaContainer.classList.remove('is-loaded');
                mediaContainer.innerHTML = '';
            });

            mediaContainer.innerHTML = '';
            mediaContainer.appendChild(video);
        } else {
            const probe = new Image();
            probe.onload = () => {
                mediaContainer.innerHTML = `<img src="${escapeHtml(rawUrl)}" alt="Portada Agencia Vectore">`;
                requestAnimationFrame(() => mediaContainer.classList.add('is-loaded'));
            };
            probe.onerror = () => {
                mediaContainer.classList.remove('is-loaded');
                mediaContainer.innerHTML = '';
            };
            probe.src = rawUrl;
        }
    }

    function bindFloatingProjectCard(project, labelText = 'OPEN PROJECT') {
        if (!project) return;
        state.floatingProject = project;

        const card = document.getElementById('heroFloatingProject');
        const labelEl = document.getElementById('openProjectLabel');
        const dateEl = document.getElementById('openProjectDate');
        const mediaEl = document.getElementById('openProjectMedia');
        const catEl = document.getElementById('openProjectCategory');
        const titleEl = document.getElementById('openProjectTitle');

        if (labelEl) labelEl.textContent = labelText || 'OPEN PROJECT';
        if (dateEl) dateEl.textContent = formatShortDate(project.date || project.createdAt);
        if (catEl) catEl.textContent = project.sector || project.category || 'Caso Destacado';
        if (titleEl) titleEl.textContent = project.title || 'Ver proyecto';

        if (mediaEl && project.thumbnail) {
            const ndaBadge = project.isWhiteLabel
                ? `<span class="open-project-card__nda">🔒 NDA</span>`
                : '';
            if (isVideoUrl(project.thumbnail)) {
                mediaEl.innerHTML = `<video src="${escapeHtml(project.thumbnail)}" autoplay muted loop playsinline></video>${ndaBadge}`;
            } else {
                mediaEl.innerHTML = `<img src="${escapeHtml(project.thumbnail)}" alt="${escapeHtml(project.title)}" loading="eager">${ndaBadge}`;
            }
        }

        if (card && !card.dataset.bound) {
            card.dataset.bound = 'true';
            const triggerOpen = () => {
                if (state.floatingProject) openCaseModal(state.floatingProject);
            };
            card.addEventListener('click', triggerOpen);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerOpen();
                }
            });
        }
    }

    // =========================================================================
    // FASE 3A: SECTORS MARQUEE (Clean Single-Line Pills)
    // =========================================================================
    function renderSectorsMarquee(sectors) {
        const track = document.getElementById('sectorsMarquee');
        if (!track || !Array.isArray(sectors) || sectors.length === 0) return;

        const belt = [...sectors, ...sectors];
        track.innerHTML = belt.map((sec) => {
            const svg = SECTOR_ICONS[sec.icon] || SECTOR_ICONS.layers;
            return `
                <div class="sector-pill liquid-glass" role="button" tabindex="0"
                     data-open-quote data-quote-service="${escapeHtml(sec.name)}"
                     data-quote-ref="Rubro: ${escapeHtml(sec.name)}">
                    <span class="sector-pill__icon">${svg}</span>
                    <div>
                        <span class="sector-pill__name">${escapeHtml(sec.name)}</span>
                        ${sec.subtitle ? `<span class="sector-pill__sub">${escapeHtml(sec.subtitle)}</span>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    // =========================================================================
    // FASE 3B: PORTFOLIO B2B & MARCA BLANCA (NDA)
    // =========================================================================
    async function loadPortfolio() {
        const chipsWrap = document.getElementById('portfolioChips');
        if (chipsWrap && !chipsWrap.dataset.bound) {
            chipsWrap.dataset.bound = 'true';
            chipsWrap.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-case-filter]');
                if (!btn) return;
                chipsWrap.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                state.activeCaseFilter = btn.getAttribute('data-case-filter') || 'all';
                renderCasesGrid();
            });
        }

        const res = await api.getProjects();
        const dbProjects = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
        if (dbProjects.length > 0) {
            state.cases = dbProjects;
            renderCasesGrid();
            if (!state.floatingProject || String(state.floatingProject._id).startsWith('case-')) {
                bindFloatingProjectCard(dbProjects[0], document.getElementById('openProjectLabel')?.textContent || 'OPEN PROJECT');
            }
        }
    }

    function matchesCaseFilter(proj, filter) {
        if (filter === 'all') return true;
        const haystack = [
            proj.category,
            proj.sector,
            proj.title,
            proj.client,
            proj.description,
            ...(Array.isArray(proj.tags) ? proj.tags : [])
        ].join(' ').toLowerCase();

        if (filter === 'wraps') return /wrap|vehicul|van|flota|moto|rotul/.test(haystack);
        if (filter === 'branding') return /branding|logo|identidad|men[uú]|carta|gr[aá]fic|marinera/.test(haystack);
        if (filter === 'publicidad') return /flyer|cat[aá]logo|virtual|pantalla|led|promo|digital|turismo/.test(haystack);
        return true;
    }

    // =========================================================================
    // REAL TESTIMONIALS (/api/testimonials)
    // =========================================================================
    async function loadTestimonials() {
        try {
            const res = await api.getTestimonials();
            const items = Array.isArray(res?.data) ? res.data.filter(t => t.isActive !== false && t.comment) : [];
            if (items.length > 0) {
                renderTestimonialsGrid(items);
            }
        } catch (err) {
            console.warn('Testimonials fallback:', err.message);
        }
    }

    function renderTestimonialsGrid(items) {
        const grid = document.getElementById('testimonialsGrid');
        if (!grid || !Array.isArray(items) || items.length === 0) return;

        grid.innerHTML = items.map((t) => {
            const cleanComment = String(t.comment || '').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
            const avatar = t.photo
                ? `<img src="${escapeHtml(t.photo)}" alt="${escapeHtml(t.clientName)}" class="testimonial-card__avatar" loading="lazy">`
                : '';
            return `
                <article class="testimonial-card">
                    <div>
                        <div class="testimonial-card__stars" aria-label="5 de 5 estrellas">★★★★★</div>
                        <p class="testimonial-card__quote">“${escapeHtml(cleanComment)}”</p>
                    </div>
                    <div class="testimonial-card__author">
                        ${avatar}
                        <div>
                            <strong class="testimonial-card__name">${escapeHtml(t.clientName)}</strong>
                            <span class="testimonial-card__role">${escapeHtml(t.businessName || 'Cliente')}</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    }

    function renderCasesGrid() {
        const grid = document.getElementById('casesGrid');
        if (!grid) return;

        const filtered = state.cases.filter(p => matchesCaseFilter(p, state.activeCaseFilter));
        const list = filtered.length > 0 ? filtered : state.cases;

        grid.innerHTML = list.map((proj, idx) => {
            const clientLabel = proj.isWhiteLabel
                ? (proj.publicClientLabel || proj.client || 'Marca Blanca (NDA)')
                : (proj.client || 'Cliente Corporativo');
            const location = proj.location || 'Pucallpa';
            const mediaHtml = isVideoUrl(proj.thumbnail)
                ? `<video src="${escapeHtml(proj.thumbnail)}" autoplay muted loop playsinline></video>`
                : `<img src="${escapeHtml(proj.thumbnail)}" alt="${escapeHtml(proj.title)}" loading="lazy">`;

            return `
                <article class="case-card" data-case-idx="${idx}" role="button" tabindex="0">
                    <div class="case-card__media">
                        ${mediaHtml}
                        <div class="case-card__badges">
                            <span class="badge-pill badge-pill--cat">${escapeHtml(proj.category || 'Proyecto')}</span>
                            ${proj.isWhiteLabel ? `<span class="badge-pill badge-pill--nda">🔒 NDA</span>` : ''}
                        </div>
                    </div>
                    <div class="case-card__body">
                        <div>
                            <div class="case-card__meta">
                                <span>${escapeHtml(clientLabel)}</span>
                                <span>•</span>
                                <span>📍 ${escapeHtml(location)}</span>
                            </div>
                            <h3 class="case-card__title">${escapeHtml(proj.title)}</h3>
                            <p class="case-card__desc">${escapeHtml(String(proj.description || '').replace(/["”]+$/g, '').trim())}</p>
                        </div>
                        <div class="case-card__footer">
                            <span>Ver proyecto</span>
                            <span>↗</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        grid.querySelectorAll('[data-case-idx]').forEach((cardEl) => {
            const item = list[Number(cardEl.getAttribute('data-case-idx'))];
            if (!item) return;
            cardEl.addEventListener('click', () => openCaseModal(item));
            cardEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openCaseModal(item);
                }
            });
        });
    }

    function openCaseModal(proj) {
        const modal = document.getElementById('projectModal');
        const body = document.getElementById('projectModalBody');
        if (!modal || !body || !proj) return;

        const clientDisplay = proj.isWhiteLabel
            ? (proj.publicClientLabel || proj.client || 'Marca Blanca (NDA)')
            : (proj.client || 'Cliente Corporativo');

        const galleryItems = Array.isArray(proj.images) && proj.images.length > 0
            ? proj.images
            : (proj.thumbnail ? [{ url: proj.thumbnail, caption: proj.title }] : []);

        const deliverables = Array.isArray(proj.deliverables) && proj.deliverables.length > 0
            ? proj.deliverables
            : (Array.isArray(proj.tags) ? proj.tags : []);

        body.innerHTML = `
            <div style="padding-right:42px;">
                <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;">
                    <span class="eyebrow-tag" style="margin-bottom:0;">${escapeHtml(proj.category || 'Caso de Éxito')}</span>
                    ${proj.isWhiteLabel ? `<span class="badge-pill badge-pill--nda">🔒 Marca Blanca · NDA</span>` : ''}
                    <span class="mono" style="font-size:0.75rem;color:var(--vf-text-muted);">${escapeHtml(formatShortDate(proj.date || proj.createdAt))}</span>
                </div>

                <h2 style="font-size:clamp(1.4rem,2.5vw,2.05rem);font-weight:800;color:var(--vf-heading-contrast);line-height:1.18;margin-bottom:10px;">
                    ${escapeHtml(proj.title)}
                </h2>

                <p style="font-size:0.95rem;color:var(--vf-text-secondary);line-height:1.62;margin-bottom:18px;">
                    ${escapeHtml(String(proj.description || '').replace(/["”]+$/g, '').trim())}
                </p>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;padding:14px 16px;border-radius:var(--radius-md);background:var(--vf-bg);border:1px solid var(--vf-border-subtle);margin-bottom:18px;">
                    <div>
                        <span class="mono" style="font-size:0.68rem;color:var(--vf-text-muted);display:block;">CLIENTE / MODALIDAD</span>
                        <strong style="font-size:0.86rem;color:var(--vf-heading-contrast);">${escapeHtml(clientDisplay)}</strong>
                    </div>
                    <div>
                        <span class="mono" style="font-size:0.68rem;color:var(--vf-text-muted);display:block;">SECTOR</span>
                        <strong style="font-size:0.86rem;color:var(--vf-heading-contrast);">${escapeHtml(proj.sector || proj.category || 'Corporativo')}</strong>
                    </div>
                    <div>
                        <span class="mono" style="font-size:0.68rem;color:var(--vf-text-muted);display:block;">UBICACIÓN</span>
                        <strong style="font-size:0.86rem;color:var(--vf-heading-contrast);">📍 ${escapeHtml(proj.location || 'Pucallpa')}</strong>
                    </div>
                </div>

                ${deliverables.length > 0 ? `
                    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;">
                        ${deliverables.map(d => `<span class="workshop-spec">✓ ${escapeHtml(d)}</span>`).join('')}
                    </div>
                ` : ''}
            </div>

            <div class="case-modal__gallery">
                ${galleryItems.map((img) => {
                    const url = typeof img === 'string' ? img : img.url;
                    const cap = typeof img === 'object' && img.caption ? img.caption : '';
                    const media = isVideoUrl(url)
                        ? `<video src="${escapeHtml(url)}" controls autoplay muted loop playsinline></video>`
                        : `<img src="${escapeHtml(url)}" alt="${escapeHtml(cap || proj.title)}" loading="lazy">`;
                    return `
                        <figure style="margin:0;">
                            ${media}
                            ${cap ? `<figcaption style="font-size:0.8rem;color:var(--vf-text-muted);margin-top:8px;text-align:center;">${escapeHtml(cap)}</figcaption>` : ''}
                        </figure>
                    `;
                }).join('')}
            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding-top:16px;border-top:1px solid var(--vf-border-subtle);">
                <span style="font-size:0.86rem;color:var(--vf-text-secondary);">
                    ¿Buscas un resultado similar para tu empresa?
                </span>
                <button type="button" class="btn-cta-pill" id="quoteSimilarProjectBtn">
                    <span>Cotizar</span>
                    <span>↗</span>
                </button>
            </div>
        `;

        const quoteSimilarBtn = document.getElementById('quoteSimilarProjectBtn');
        if (quoteSimilarBtn) {
            quoteSimilarBtn.addEventListener('click', () => {
                closeModal('projectModal');
                openQuotationModal({
                    service: proj.category || 'Proyecto de Portafolio',
                    referenceItem: `Referencia: ${proj.title}`
                });
            });
        }

        body.scrollTop = 0;
        openModal('projectModal');
    }

    // =========================================================================
    // LOCAL PRODUCTION WITH ALLIED WORKSHOPS (/api/products WITHOUT REPETITIVE TAGS OR RETAIL PRICES)
    // =========================================================================
    async function loadWorkshop() {
        const chipsWrap = document.getElementById('workshopChips');
        if (chipsWrap && !chipsWrap.dataset.bound) {
            chipsWrap.dataset.bound = 'true';
            chipsWrap.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-workshop-filter]');
                if (!btn) return;
                chipsWrap.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                state.activeWorkshopFilter = btn.getAttribute('data-workshop-filter') || 'all';
                renderWorkshopGrid();
            });
        }

        const res = await api.getProducts({ limit: 30 });
        const dbItems = Array.isArray(res?.data) ? res.data : [];
        if (dbItems.length > 0) {
            const seenImages = new Set();
            const excludedPattern = /(taza|sticker|tr[ií]ptico|polo|tarjeta|fotograf[ií]a|dise[ñn]o web|manual de marca|video y animaci|identidad corporativa|render 3d|ambientaci[oó]n|displays btl|plancha de vinil|letrero luminoso circular|se[ñn]al[eé]ticas$)/i;

            const curated = dbItems
                .filter(p => p.isAvailable !== false && !excludedPattern.test((p.name || '').trim()))
                .map(mapDbProductToWorkshopItem)
                .filter((item) => {
                    // Zero emoji-only cards, zero Unsplash stock photos, zero duplicate images
                    if (!item.imageUrl || /images\.unsplash\.com/i.test(item.imageUrl)) return false;
                    if (seenImages.has(item.imageUrl)) return false;
                    seenImages.add(item.imageUrl);
                    return true;
                });

            if (curated.length > 0) {
                state.workshopItems = curated;
                renderWorkshopGrid();
            }
        }
    }

    function mapDbProductToWorkshopItem(p) {
        const rawCat = `${p.category || ''} ${p.subcategory || ''} ${p.name || ''}`.toLowerCase();
        let normCat = 'gran-formato';
        let tagLabel = p.subcategory || 'Producción Local';

        if (/moto|vehicul|wrap|flota|tuning/.test(rawCat)) {
            normCat = 'vehicular';
            tagLabel = 'Vehicular';
        } else if (/letrero|corp|acr[ií]lico|led|se[ñn]al|mdf|estructura/.test(rawCat)) {
            normCat = 'estructuras';
            tagLabel = p.subcategory || 'Corpóreos & Señalética';
        } else if (/gigantograf|banner|lona|vinil|gran formato|mall|cine|mural/.test(rawCat)) {
            normCat = 'gran-formato';
            tagLabel = p.subcategory || 'Gran Formato';
        }

        const imgUrl = Array.isArray(p.images) && p.images[0]?.url ? p.images[0].url : '';
        const specs = Array.isArray(p.features) && p.features.length > 0
            ? p.features.slice(0, 2)
            : [];
        const cleanDescription = String(p.description || 'Producción coordinada con talleres aliados locales en Pucallpa.')
            .replace(/["”]+$/g, '')
            .trim();

        return {
            _id: p._id,
            name: p.name,
            category: normCat,
            tagLabel,
            imageUrl: imgUrl,
            description: cleanDescription,
            specs
        };
    }

    function renderWorkshopGrid() {
        const grid = document.getElementById('workshopGrid');
        if (!grid) return;

        const realOnly = state.workshopItems.filter(
            item => item.imageUrl && !/images\.unsplash\.com/i.test(item.imageUrl)
        );
        const filtered = state.activeWorkshopFilter === 'all'
            ? realOnly
            : realOnly.filter(item => item.category === state.activeWorkshopFilter);

        const list = filtered.length > 0 ? filtered : realOnly;

        grid.innerHTML = list.map((item) => {
            const specsHtml = Array.isArray(item.specs) && item.specs.length > 0
                ? `<div class="workshop-specs">${item.specs.map(s => `<span class="workshop-spec">${escapeHtml(s)}</span>`).join('')}</div>`
                : '';

            return `
                <article class="workshop-card">
                    <div class="workshop-card__visual">
                        <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name)}" loading="lazy">
                        ${item.tagLabel ? `<span class="workshop-card__tag">${escapeHtml(item.tagLabel)}</span>` : ''}
                    </div>
                    <div class="workshop-card__body">
                        <div>
                            <h3 class="workshop-card__title">${escapeHtml(item.name)}</h3>
                            <p class="workshop-card__desc">${escapeHtml(item.description)}</p>
                            ${specsHtml}
                        </div>
                        <button type="button" class="btn-card-quote"
                            data-open-quote
                            data-quote-service="Producción Local (Talleres Aliados)"
                            data-quote-ref="${escapeHtml(item.name)}">
                            <span>Cotizar</span>
                            <span>↗</span>
                        </button>
                    </div>
                </article>
            `;
        }).join('');
    }

    // =========================================================================
    // VECTORE FLOW OFFICIAL ASSET PREVIEW (/api/software)
    // =========================================================================
    async function loadSoftwarePreview() {
        const frame = document.getElementById('vectoreFlowPreview');
        if (!frame) return;

        const res = await api.getSoftwareAssets();
        const assets = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
        if (assets.length === 0) return;

        // Prioritize 'hero' asset uploaded in Admin -> Vectore Flow, then 'general', then first item
        const mainShot = assets.find(a => a.section === 'hero')
            || assets.find(a => a.section === 'general' || a.section === 'mockup' || a.section === 'main_screenshot')
            || assets[0];

        const assetUrl = mainShot?.url || mainShot?.imageUrl;
        if (assetUrl) {
            frame.innerHTML = `<img src="${escapeHtml(assetUrl)}" alt="${escapeHtml(mainShot.title || 'Vectore Flow')}" loading="lazy">`;
        }
    }

    // =========================================================================
    // MODALS CONTROLLER
    // =========================================================================
    function initModals() {
        document.addEventListener('click', (e) => {
            const openQuoteTrigger = e.target.closest('[data-open-quote]');
            if (openQuoteTrigger) {
                e.preventDefault();
                openQuotationModal({
                    service: openQuoteTrigger.getAttribute('data-quote-service') || 'Proyecto Corporativo',
                    referenceItem: openQuoteTrigger.getAttribute('data-quote-ref') || ''
                });
                return;
            }

            const closeTrigger = e.target.closest('[data-close-modal]');
            if (closeTrigger) {
                closeModal(closeTrigger.getAttribute('data-close-modal'));
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal('projectModal');
                closeModal('quotationModal');
            }
        });
    }

    function openModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (!document.querySelector('.b2b-modal.is-open')) {
            document.body.style.overflow = '';
        }
    }

    function openQuotationModal({ service = 'Proyecto Corporativo', referenceItem = '' } = {}) {
        const form = document.getElementById('modalQuotationForm');
        const successBox = document.getElementById('modalQuotationSuccess');
        const serviceInput = document.getElementById('mqService');
        const refInput = document.getElementById('mqReferenceItem');
        const subEl = document.getElementById('modalQuoteContextSub');

        if (form) form.style.display = '';
        if (successBox) successBox.classList.remove('is-visible');
        if (serviceInput) serviceInput.value = service;
        if (refInput) refInput.value = referenceItem;
        if (subEl) {
            subEl.textContent = referenceItem
                ? `Referencia: ${referenceItem}`
                : `Servicio: ${service}`;
        }

        openModal('quotationModal');
    }

    // =========================================================================
    // FASE 4: DUAL DIRECT-CLOSE QUOTATION FUNNEL (WhatsApp + Email Proforma)
    // =========================================================================
    function initQuotationForms() {
        document.querySelectorAll('[data-channel-select]').forEach((tabBtn) => {
            tabBtn.addEventListener('click', () => {
                const channel = tabBtn.getAttribute('data-channel-select');
                const formId = tabBtn.getAttribute('data-target-form');
                const form = document.getElementById(formId);
                if (!form) return;

                const tabGroup = tabBtn.parentElement;
                if (tabGroup) {
                    tabGroup.querySelectorAll('.channel-tab').forEach(b => b.classList.remove('is-active'));
                }
                tabBtn.classList.add('is-active');

                form.setAttribute('data-channel', channel);
                const isProforma = channel === 'formal_proforma';
                form.classList.toggle('is-proforma-mode', isProforma);

                const submitBtn = form.querySelector('[data-submit-btn]');
                const submitLabel = form.querySelector('[data-submit-label]');
                const submitHint = form.querySelector('[data-submit-hint]');

                if (submitBtn) {
                    submitBtn.classList.toggle('btn-submit-b2b--wa', !isProforma);
                    submitBtn.classList.toggle('btn-submit-b2b--email', isProforma);
                }
                if (submitLabel) {
                    submitLabel.textContent = isProforma
                        ? 'Enviar por Correo ✉️'
                        : 'Enviar por WhatsApp ↗';
                }
                if (submitHint) {
                    submitHint.textContent = isProforma
                        ? 'Recibirás código de expediente (COT-XXXX) sin abrir WhatsApp.'
                        : 'Abre nuestro WhatsApp oficial con el resumen listo.';
                }
            });
        });

        document.querySelectorAll('input[name="companyOrRuc"]').forEach((input) => {
            input.addEventListener('input', () => {
                const field = input.closest('.b2b-field');
                const badge = field ? field.querySelector('[data-ruc-badge]') : null;
                if (!badge) return;
                const val = input.value.trim();
                const isValidRuc = /\b(10|20)\d{9}\b/.test(val);
                if (isValidRuc) {
                    badge.textContent = '✓ Facturación & OS';
                    badge.classList.add('is-visible');
                } else {
                    badge.classList.remove('is-visible');
                }
            });
        });

        document.querySelectorAll('[data-reset-form]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const form = document.getElementById(btn.getAttribute('data-reset-form'));
                if (!form) return;
                form.reset();
                form.style.display = '';
                const successBox = document.getElementById(
                    form.id === 'inlineQuotationForm' ? 'inlineQuotationSuccess' : 'modalQuotationSuccess'
                );
                if (successBox) successBox.classList.remove('is-visible');
            });
        });

        ['inlineQuotationForm', 'modalQuotationForm'].forEach((formId) => {
            const form = document.getElementById(formId);
            if (!form) return;
            form.addEventListener('submit', (e) => handleQuotationSubmit(e, form));
        });
    }

    async function handleQuotationSubmit(event, form) {
        event.preventDefault();

        const fd = new FormData(form);
        const channel = form.getAttribute('data-channel') || 'whatsapp_direct';
        const payload = {
            website_url: (fd.get('website_url') || '').toString().trim(),
            name: (fd.get('name') || '').toString().trim(),
            companyOrRuc: (fd.get('companyOrRuc') || '').toString().trim(),
            city: (fd.get('city') || '').toString().trim(),
            service: (fd.get('service') || 'Proyecto Corporativo').toString().trim(),
            referenceItem: (fd.get('referenceItem') || '').toString().trim(),
            description: (fd.get('description') || '').toString().trim(),
            email: (fd.get('email') || '').toString().trim(),
            phone: (fd.get('phone') || '').toString().trim(),
            rfpLink: (fd.get('rfpLink') || '').toString().trim(),
            channel
        };

        if (!payload.name || !payload.description) {
            alert('Por favor completa tu Nombre y cuéntanos brevemente qué necesitas.');
            return;
        }

        if (channel === 'formal_proforma') {
            const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
            if (!emailOk) {
                alert('Ingresa un correo electrónico válido para enviarte la cotización.');
                return;
            }
        }

        const submitBtn = form.querySelector('[data-submit-btn]');
        const submitLabel = form.querySelector('[data-submit-label]');
        const successBox = document.getElementById(
            form.id === 'inlineQuotationForm' ? 'inlineQuotationSuccess' : 'modalQuotationSuccess'
        );

        // CHANNEL A: INSTANT WHATSAPP BRIDGE
        if (channel === 'whatsapp_direct') {
            const waLines = [
                '*COTIZACIÓN — AGENCIA VECTORE*',
                '────────────────────────',
                `• *Contacto:* ${payload.name}`
            ];
            if (payload.companyOrRuc) waLines.push(`• *Negocio / Empresa:* ${payload.companyOrRuc}`);
            if (payload.city) waLines.push(`• *Ciudad / País:* ${payload.city}`);
            waLines.push(`• *Servicio:* ${payload.service}`);
            if (payload.referenceItem) {
                waLines.push(`• *Ítem:* ${payload.referenceItem}`);
            }
            waLines.push('────────────────────────');
            waLines.push(`*Proyecto:*\n${payload.description}`);

            const waUrl = `https://wa.me/${state.whatsappNumber}?text=${encodeURIComponent(waLines.join('\n'))}`;

            api.createQuotation(payload, true).catch((err) => {
                console.warn('CRM save warning:', err.message);
            });

            window.open(waUrl, '_blank', 'noopener,noreferrer');

            form.style.display = 'none';
            if (successBox) {
                const titleEl = successBox.querySelector('[data-success-title]');
                const msgEl = successBox.querySelector('[data-success-msg]');
                if (titleEl) titleEl.textContent = '¡Abriendo WhatsApp!';
                if (msgEl) {
                    const who = payload.companyOrRuc || payload.name;
                    msgEl.innerHTML = `Solicitud guardada para <strong>${escapeHtml(who)}</strong>. Si no abrió automáticamente, <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" style="color:var(--vf-amber-text);text-decoration:underline;font-weight:600;">pulsa aquí para ir a WhatsApp</a>.`;
                }
                successBox.classList.add('is-visible');
            }
            return;
        }

        // CHANNEL B: FORMAL EMAIL PROFORMA
        const prevText = submitLabel ? submitLabel.textContent : '';
        if (submitBtn) submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = 'Enviando...';

        try {
            const res = await api.createQuotation(payload, false);
            const code = res?.quotationCode || res?.data?.quotationCode || 'COT-OK';

            form.style.display = 'none';
            if (successBox) {
                const titleEl = successBox.querySelector('[data-success-title]');
                const msgEl = successBox.querySelector('[data-success-msg]');
                if (titleEl) titleEl.textContent = `Solicitud ${code} Recibida`;
                if (msgEl) {
                    msgEl.textContent = `Enviaremos la evaluación formal al correo ${payload.email}.`;
                }
                successBox.classList.add('is-visible');
            }
        } catch (err) {
            alert(err.message || 'No se pudo enviar. Intenta por WhatsApp.');
        } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (submitLabel) submitLabel.textContent = prevText;
        }
    }
})();
