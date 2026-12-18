/* ==========================================================================
   AGENCIA VECTORE — Software Hub Controller
   Equal-hierarchy project cards, animated expansion drawer, 16:9 promo video
   playback & dynamic Admin /api/software media loading
   ========================================================================== */

(function () {
    'use strict';

    const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:3000/api'
        : '/api';

    const DEFAULT_CUADRA_VIDEO = 'https://res.cloudinary.com/ddyrdetvm/video/upload/v1797616463/cuadra-promo-personajes-16x9.mp4';
    const DEFAULT_FLOW_IMAGE = 'https://res.cloudinary.com/ddyrdetvm/image/upload/v1786081269/vectore-agency/xmtxp0blh5x6ftrx0ah1.avif';

    const state = {
        activeProject: null,
        assets: []
    };

    function isVideoUrl(url) {
        if (!url) return false;
        return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url) || /\/video\/upload\//i.test(url);
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // =========================================================================
    // THEME TOGGLE (Synced with index.html localStorage 'vectore_theme')
    // =========================================================================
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

    // =========================================================================
    // MOBILE DRAWER
    // =========================================================================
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

    // =========================================================================
    // PAUSE ALL VIDEOS SAFELY
    // =========================================================================
    function pauseAllVideos(exceptEl) {
        document.querySelectorAll('video').forEach((vid) => {
            if (vid === exceptEl) return;
            if (!vid.hasAttribute('data-ambient-preview')) {
                try { vid.pause(); } catch (_) {}
            }
        });
    }

    // =========================================================================
    // INTERACTIVE VIDEO OVERLAY CONTROLLER
    // =========================================================================
    function bindVideoStage(stageEl) {
        if (!stageEl || stageEl.dataset.bound === '1') return;
        const video = stageEl.querySelector('video');
        const overlay = stageEl.querySelector('.sw-video-overlay');
        if (!video || !overlay) return;

        stageEl.dataset.bound = '1';

        const startPlayback = () => {
            pauseAllVideos(video);
            overlay.classList.add('is-hidden');
            video.muted = false;
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {
                    video.muted = true;
                    video.play().catch(() => {});
                });
            }
        };

        overlay.addEventListener('click', startPlayback);
        video.addEventListener('play', () => {
            pauseAllVideos(video);
            overlay.classList.add('is-hidden');
        });
        video.addEventListener('ended', () => {
            overlay.classList.remove('is-hidden');
        });
    }

    // =========================================================================
    // EXPANDABLE PROJECT SHOWCASE DRAWER
    // =========================================================================
    function setExpandedProject(projectId, options = {}) {
        const { scroll = true, updateHash = true } = options;
        const shell = document.getElementById('softwareDrawerShell');
        const cards = document.querySelectorAll('[data-software-card]');
        const panels = document.querySelectorAll('[data-software-panel]');

        if (!shell) return;

        // Toggle off if clicking the already-expanded project
        if (projectId && state.activeProject === projectId && options.allowToggle !== false) {
            projectId = null;
        }

        pauseAllVideos();
        state.activeProject = projectId;

        cards.forEach((card) => {
            const id = card.getAttribute('data-software-card');
            const isActive = id === projectId;
            card.classList.toggle('is-expanded', isActive);
            card.setAttribute('aria-expanded', isActive ? 'true' : 'false');

            const labelEl = card.querySelector('[data-expand-label]');
            if (labelEl) {
                const defaultLabel = card.getAttribute('data-default-cta') || 'Ver proyecto';
                labelEl.textContent = isActive ? 'Ocultar detalles' : defaultLabel;
            }
        });

        if (!projectId) {
            shell.classList.remove('is-open');
            shell.setAttribute('aria-hidden', 'true');
            if (updateHash && window.location.hash) {
                history.replaceState(null, '', window.location.pathname);
            }
            return;
        }

        // Show matching panel and trigger staggered reveal animation
        panels.forEach((panel) => {
            const id = panel.getAttribute('data-software-panel');
            const match = id === projectId;
            panel.hidden = !match;
            if (match) {
                // Re-trigger staggered animations cleanly when switching projects
                panel.querySelectorAll('.sw-reveal').forEach((el) => {
                    el.style.animation = 'none';
                    void el.offsetHeight;
                    el.style.animation = '';
                });
                panel.querySelectorAll('.sw-video-stage').forEach(bindVideoStage);
            }
        });

        shell.classList.add('is-open');
        shell.setAttribute('aria-hidden', 'false');

        if (updateHash) {
            history.replaceState(null, '', `#${projectId}`);
        }

        if (scroll) {
            setTimeout(() => {
                const rect = shell.getBoundingClientRect();
                const top = window.scrollY + rect.top - 102;
                window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
            }, 90);
        }
    }

    function initProjectCards() {
        document.querySelectorAll('[data-software-card]').forEach((card) => {
            const id = card.getAttribute('data-software-card');
            card.addEventListener('click', (e) => {
                if (e.target.closest('a')) return;
                setExpandedProject(id, { scroll: true, updateHash: true, allowToggle: true });
            });
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpandedProject(id, { scroll: true, updateHash: true, allowToggle: true });
                }
            });
        });

        document.querySelectorAll('[data-switch-project]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-switch-project');
                setExpandedProject(target, { scroll: true, updateHash: true, allowToggle: false });
            });
        });

        document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
            btn.addEventListener('click', () => {
                setExpandedProject(null, { scroll: false, updateHash: true });
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.activeProject) {
                setExpandedProject(null, { scroll: false, updateHash: true });
            }
        });

        // Open directly from hash (#cuadra or #vectore-flow)
        const handleHash = () => {
            const raw = (window.location.hash || '').replace('#', '').toLowerCase();
            if (raw === 'cuadra' || raw === 'vectore-flow') {
                setExpandedProject(raw, { scroll: true, updateHash: false, allowToggle: false });
            }
        };
        handleHash();
        window.addEventListener('hashchange', handleHash);
    }

    // =========================================================================
    // DYNAMIC ASSETS & PROMO VIDEOS FROM ADMIN (/api/software)
    // =========================================================================
    function renderStageVideo(stageEl, videoUrl, labelText) {
        if (!stageEl || !videoUrl) return;
        stageEl.dataset.bound = '0';
        stageEl.innerHTML = `
            <video src="${escapeHtml(videoUrl)}" controls playsinline preload="metadata"></video>
            <div class="sw-video-overlay" role="button" tabindex="0" aria-label="Reproducir video promocional">
                <span class="sw-video-play-btn">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                </span>
                <span class="sw-video-overlay__label">${escapeHtml(labelText)}</span>
            </div>
        `;
        bindVideoStage(stageEl);
    }

    function renderGalleryBlock(containerId, wrapperId, items) {
        const grid = document.getElementById(containerId);
        const wrapper = document.getElementById(wrapperId);
        if (!grid || !wrapper || !items.length) return;

        wrapper.hidden = false;
        grid.innerHTML = items.map((asset) => {
            const url = escapeHtml(asset.url);
            const title = escapeHtml(asset.title || 'Captura');
            if (isVideoUrl(asset.url)) {
                return `
                    <div class="sw-gallery-item">
                        <video src="${url}" controls playsinline preload="metadata" aria-label="${title}"></video>
                    </div>
                `;
            }
            return `
                <div class="sw-gallery-item">
                    <img src="${url}" alt="${title}" loading="lazy">
                </div>
            `;
        }).join('');
    }

    async function loadDynamicSoftwareAssets() {
        try {
            const res = await fetch(`${API_BASE}/software`);
            const json = await res.json();
            if (!json?.success || !Array.isArray(json.data)) return;

            const assets = json.data;
            state.assets = assets;

            // 1. Vectore Flow Promo Video (if uploaded via Admin section 'flow-video')
            const flowVideo = assets.find((a) =>
                a.section === 'flow-video' ||
                (a.section === 'video' && /flow/i.test(a.title || '')) ||
                (a.section === 'hero' && isVideoUrl(a.url))
            );
            const flowHeroImg = assets.find((a) =>
                (a.section === 'hero' || a.section === 'mockup') && !isVideoUrl(a.url)
            );

            const flowStage = document.getElementById('flowMediaStage');
            const flowCardMedia = document.getElementById('flowCardMedia');

            if (flowVideo && flowVideo.url) {
                renderStageVideo(flowStage, flowVideo.url, '▶ Reproducir Video Promo · Vectore Flow');
                if (flowCardMedia) {
                    const img = flowCardMedia.querySelector('img');
                    if (img) {
                        const v = document.createElement('video');
                        v.src = flowVideo.url;
                        v.muted = true;
                        v.loop = true;
                        v.playsInline = true;
                        v.autoplay = true;
                        v.setAttribute('data-ambient-preview', '1');
                        img.replaceWith(v);
                    }
                    const badge = document.getElementById('flowMediaBadge');
                    if (badge) {
                        badge.textContent = '▶ VIDEO PROMO';
                        badge.classList.add('sw-media-pill--flow-video');
                    }
                }
            } else if (flowHeroImg && flowHeroImg.url) {
                if (flowStage) {
                    flowStage.innerHTML = `<img src="${escapeHtml(flowHeroImg.url)}" alt="${escapeHtml(flowHeroImg.title || 'Vectore Flow')}">`;
                }
                if (flowCardMedia) {
                    const img = flowCardMedia.querySelector('img');
                    if (img) img.src = flowHeroImg.url;
                }
            } else if (flowStage && !flowStage.querySelector('img, video')) {
                flowStage.innerHTML = `<img src="${DEFAULT_FLOW_IMAGE}" alt="Vectore Flow">`;
            }

            // 2. Cuadra Promo Video (allows override from Admin section 'cuadra-video')
            const cuadraVideo = assets.find((a) =>
                a.section === 'cuadra-video' ||
                (a.section === 'video' && /cuadra/i.test(a.title || ''))
            );
            const cuadraStage = document.getElementById('cuadraMediaStage');
            if (cuadraVideo && cuadraVideo.url) {
                renderStageVideo(cuadraStage, cuadraVideo.url, '▶ Reproducir Video Promo · Cuadra');
                const cardVid = document.querySelector('#cuadraCardMedia video');
                if (cardVid) cardVid.src = cuadraVideo.url;
            } else if (cuadraStage) {
                bindVideoStage(cuadraStage);
            }

            // 3. Feature Icons for Vectore Flow
            const updateIcon = (id, keywords) => {
                const iconAsset = assets.find((a) =>
                    a.section === 'features' &&
                    keywords.some((k) => (a.title || '').toLowerCase().includes(k))
                );
                if (iconAsset && iconAsset.url) {
                    const el = document.getElementById(id);
                    if (el) {
                        el.innerHTML = `<img src="${escapeHtml(iconAsset.url)}" alt="${escapeHtml(iconAsset.title)}" style="width:36px;height:36px;object-fit:contain;">`;
                    }
                }
            };
            updateIcon('icon-sales', ['recepcion', 'ventas', 'sales', 'money']);
            updateIcon('icon-design', ['diseño', 'design', 'art']);
            updateIcon('icon-print', ['impresion', 'print', 'cola']);
            updateIcon('icon-install', ['instalacion', 'install', 'tools']);

            // 4. Galleries per project
            const flowGallery = assets.filter((a) => a.section === 'gallery' || a.section === 'galería');
            renderGalleryBlock('flowGalleryGrid', 'flowGalleryWrapper', flowGallery);

            const cuadraGallery = assets.filter((a) => a.section === 'cuadra-gallery');
            renderGalleryBlock('cuadraGalleryGrid', 'cuadraGalleryWrapper', cuadraGallery);
        } catch (err) {
            console.warn('Software Hub dynamic assets fallback:', err.message);
        }
    }

    // =========================================================================
    // INIT
    // =========================================================================
    document.addEventListener('DOMContentLoaded', () => {
        const yearEl = document.getElementById('currentYear');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        initThemeToggle();
        initMobileDrawer();
        initProjectCards();

        // Bind default Cuadra stage immediately
        const cuadraStage = document.getElementById('cuadraMediaStage');
        if (cuadraStage) {
            const vid = cuadraStage.querySelector('video');
            if (vid && !vid.getAttribute('src')) vid.src = DEFAULT_CUADRA_VIDEO;
            bindVideoStage(cuadraStage);
        }

        loadDynamicSoftwareAssets();
    });
})();
