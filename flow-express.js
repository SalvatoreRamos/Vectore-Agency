// ============================================
// FLOW EXPRESS & INSTALACIONES — Mobile PWA
// ============================================

const SUPABASE_URL = 'https://ppdirywkrmuexufadekw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwZGlyeXdrcm11ZXh1ZmFkZWt3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyMTAzNzUsImV4cCI6MjA4Njc4NjM3NX0.SRfTT08pn-x1sEUk9yUvulhZuWHBY1NzgXUyZRHrH9w';

const INSTALL_CHECKLIST = [
    { id: 'mat', label: 'Materiales completos' },
    { id: 'tool', label: 'Herramientas y escalera' },
    { id: 'safe', label: 'Implementos de seguridad' },
    { id: 'perm', label: 'Permisos de instalación' },
    { id: 'clean', label: 'Limpieza del área' },
    { id: 'photo', label: 'Foto de conformidad' },
];

const ROLE_LABELS = {
    admin: 'Administrador',
    vendedor: 'Vendedor',
    disenador: 'Diseñador',
    impresor: 'Impresor',
    instalador: 'Instalador',
};

let supabaseClient = null;
let currentUser = null;
let currentProfile = null;
let currentWorkspace = null;

let orders = [];
let installOrders = [];
let installHistory = [];
let signedPhotoUrls = {};

let selectedJoinRole = 'instalador';
let activeMainMode = 'express';
let activeInstallSubTab = 'pending';
let realtimeChannel = null;
let realtimeRefreshTimer = null;

// Modal state
let activeInstallOrder = null;
let modalChecklist = {};
let modalPhotos = []; // Array<{ blob: Blob, previewUrl: string }>
let modalGps = null; // { lat, lng, accuracy }
let isSubmittingInstall = false;
let isStartingRoute = false;
let isHydratingSession = false;

// Signature pad state
let sigCtx = null;
let isDrawingSig = false;
let hasSignatureStroke = false;
let sigLogicalWidth = 0;
let sigLogicalHeight = 0;

// ============================================
// Init
// ============================================

async function initFlowExpress() {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
        }
    });

    initSignatureCanvasListeners();

    const searchParams = new URLSearchParams(window.location.search);
    const hashRaw = window.location.hash.startsWith('#') ? window.location.hash.substring(1) : window.location.hash;
    const hashParams = new URLSearchParams(hashRaw);

    const oauthError =
        searchParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error_description') ||
        hashParams.get('error');

    const authCode = searchParams.get('code');
    const hashAccessToken = hashParams.get('access_token');
    const hashRefreshToken = hashParams.get('refresh_token');
    const hasOAuthCallback = Boolean(authCode || hashAccessToken);

    const googleBtn = document.querySelector('.fe-google-btn');
    const originalGoogleBtnHtml = googleBtn ? googleBtn.innerHTML : '';
    if (hasOAuthCallback && googleBtn) {
        googleBtn.disabled = true;
        googleBtn.textContent = 'Conectando con Google...';
    }

    // Register listener BEFORE resolving initial session so OAuth events are never missed
    supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
            teardownRealtime();
            currentUser = null;
            currentProfile = null;
            currentWorkspace = null;
            orders = [];
            installOrders = [];
            installHistory = [];
            signedPhotoUrls = {};
            showLogin();
            return;
        }

        if ((event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
            setTimeout(() => {
                void hydrateAuthenticatedSession(session.user);
            }, 0);
        }
    });

    try {
        if (oauthError) {
            throw new Error(oauthError);
        }

        let { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
        if (sessionError) throw sessionError;

        // Fallback explicit PKCE exchange if detectSessionInUrl did not complete automatically
        if (!session && authCode && typeof supabaseClient.auth.exchangeCodeForSession === 'function') {
            const { data, error } = await supabaseClient.auth.exchangeCodeForSession(authCode);
            if (error) throw error;
            session = data?.session || null;
        }

        // Fallback explicit hash token session restore
        if (!session && hashAccessToken) {
            const { data, error } = await supabaseClient.auth.setSession({
                access_token: hashAccessToken,
                refresh_token: hashRefreshToken || '',
            });
            if (error) throw error;
            session = data?.session || null;
        }

        if (session?.user) {
            if (hasOAuthCallback || oauthError) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
            await hydrateAuthenticatedSession(session.user);
        } else {
            showLogin();
        }
    } catch (err) {
        console.error('[FlowExpress] OAuth/init error:', err);
        if (hasOAuthCallback || oauthError) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
        showLogin();
        const errorEl = document.getElementById('feLoginError');
        if (errorEl) {
            errorEl.textContent = err?.message || 'No se pudo completar el inicio de sesión con Google.';
            errorEl.style.display = 'block';
        }
    } finally {
        if (googleBtn) {
            googleBtn.disabled = false;
            if (hasOAuthCallback && originalGoogleBtnHtml) {
                googleBtn.innerHTML = originalGoogleBtnHtml;
            }
        }
    }
}

async function hydrateAuthenticatedSession(user) {
    if (isHydratingSession) return;
    isHydratingSession = true;
    try {
        const isSameUser = currentUser && currentUser.id === user.id && currentProfile;
        currentUser = user;
        if (!isSameUser) {
            await loadProfile();
            showApp();
            subscribeRealtime();
        }
        await loadAllRoleData();
    } catch (err) {
        console.error('[FlowExpress] Session hydration error:', err);
        showToast('Error cargando tu perfil: ' + (err?.message || 'reintenta'), 'error');
        const errorEl = document.getElementById('feLoginError');
        if (errorEl) {
            errorEl.textContent = err?.message || 'Error cargando tu perfil.';
            errorEl.style.display = 'block';
        }
    } finally {
        isHydratingSession = false;
    }
}

async function loadProfile() {
    if (!currentUser) return;
    const { data, error } = await supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .single();

    if (!error && data) {
        currentProfile = data;
        if (data.workspace_id) {
            const { data: ws } = await supabaseClient
                .from('workspaces')
                .select('id, name, logo_url')
                .eq('id', data.workspace_id)
                .single();
            if (ws) currentWorkspace = ws;
        }
    }
}

async function loadAllRoleData() {
    if (!currentProfile) return;
    const role = currentProfile.role;
    if (role === 'instalador') {
        await loadInstallations();
    } else {
        await Promise.all([loadOrders(), loadInstallations()]);
    }
}

// ============================================
// Auth & Onboarding with Invite Code
// ============================================

function toggleAuthMode(mode) {
    const loginTab = document.getElementById('feAuthTabLogin');
    const joinTab = document.getElementById('feAuthTabJoin');
    const loginForm = document.getElementById('feLoginForm');
    const joinForm = document.getElementById('feJoinForm');

    document.getElementById('feLoginError').style.display = 'none';
    document.getElementById('feJoinError').style.display = 'none';

    if (mode === 'join') {
        loginTab.classList.remove('active');
        joinTab.classList.add('active');
        loginForm.style.display = 'none';
        joinForm.style.display = 'flex';
    } else {
        joinTab.classList.remove('active');
        loginTab.classList.add('active');
        joinForm.style.display = 'none';
        loginForm.style.display = 'flex';
    }
}

function selectJoinRole(role) {
    selectedJoinRole = role;
    document.querySelectorAll('.fe-role-opt').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.role === role);
    });
    const joinBtn = document.getElementById('feJoinBtn');
    if (joinBtn) {
        joinBtn.textContent = role === 'instalador' ? '🔧 Unirme como Instalador' : '🛒 Unirme como Vendedor';
    }
}

async function handleEmailLogin(e) {
    e.preventDefault();
    const email = document.getElementById('feLoginEmail').value.trim();
    const password = document.getElementById('feLoginPassword').value;
    const errorEl = document.getElementById('feLoginError');
    const btn = document.getElementById('feLoginBtn');

    if (!email || !password) {
        errorEl.textContent = 'Ingresa correo y contraseña';
        errorEl.style.display = 'block';
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<div class="fe-spinner"></div> Entrando...';
    errorEl.style.display = 'none';

    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });

    btn.disabled = false;
    btn.innerHTML = '⚡ Entrar';

    if (error) {
        errorEl.textContent = error.message || 'Error al iniciar sesión';
        errorEl.style.display = 'block';
    }
}

async function handleJoinWorkspace(e) {
    e.preventDefault();
    const code = document.getElementById('feJoinCode').value.trim().toUpperCase();
    const fullName = document.getElementById('feJoinName').value.trim();
    const email = document.getElementById('feJoinEmail').value.trim();
    const password = document.getElementById('feJoinPassword').value;
    const errorEl = document.getElementById('feJoinError');
    const btn = document.getElementById('feJoinBtn');

    if (code.length < 4) {
        errorEl.textContent = 'Ingresa el código de invitación de tu taller';
        errorEl.style.display = 'block';
        return;
    }
    if (!fullName || !email || password.length < 8) {
        errorEl.textContent = 'Completa tu nombre, correo y una contraseña de al menos 8 caracteres';
        errorEl.style.display = 'block';
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<div class="fe-spinner"></div> Creando cuenta...';
    errorEl.style.display = 'none';

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
                invite_code: code,
                role: selectedJoinRole,
            }
        }
    });

    btn.disabled = false;
    selectJoinRole(selectedJoinRole);

    if (error) {
        errorEl.textContent = error.message || 'No se pudo completar el registro';
        errorEl.style.display = 'block';
        return;
    }

    if (!data?.session) {
        showToast('Cuenta creada. Revisa tu correo para confirmar e inicia sesión.', 'info');
        document.getElementById('feLoginEmail').value = email;
        toggleAuthMode('login');
    }
}

async function handleGoogleLogin() {
    const errorEl = document.getElementById('feLoginError');
    const googleBtn = document.querySelector('.fe-google-btn');
    if (errorEl) errorEl.style.display = 'none';
    if (googleBtn) {
        googleBtn.disabled = true;
    }

    const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: window.location.origin + '/vf',
        }
    });

    if (error) {
        if (googleBtn) googleBtn.disabled = false;
        if (errorEl) {
            errorEl.textContent = error.message || 'Error con Google';
            errorEl.style.display = 'block';
        }
    }
}

async function handleLogout() {
    teardownRealtime();
    await supabaseClient.auth.signOut();
    currentUser = null;
    currentProfile = null;
    currentWorkspace = null;
    orders = [];
    installOrders = [];
    installHistory = [];
    signedPhotoUrls = {};
    showLogin();
}

// ============================================
// UI Navigation & Realtime
// ============================================

function showLogin() {
    document.getElementById('feLoginScreen').style.display = 'flex';
    document.getElementById('feApp').style.display = 'none';
}

function showApp() {
    document.getElementById('feLoginScreen').style.display = 'none';
    document.getElementById('feApp').style.display = 'flex';

    const role = currentProfile?.role || 'vendedor';
    document.getElementById('feUserName').textContent = currentProfile?.full_name || currentUser?.email || 'Usuario';
    document.getElementById('feRoleBadge').textContent = ROLE_LABELS[role] || role;
    document.getElementById('feWorkspaceName').textContent = currentWorkspace?.name || 'Vectore Flow';

    const modeTabsEl = document.getElementById('feModeTabs');
    if (role === 'instalador') {
        modeTabsEl.style.display = 'none';
        switchMainMode('install');
    } else {
        modeTabsEl.style.display = 'grid';
        switchMainMode('express');
    }
}

function switchMainMode(mode) {
    activeMainMode = mode;
    const expressView = document.getElementById('feExpressView');
    const installView = document.getElementById('feInstallView');
    const tabExpress = document.getElementById('feTabExpress');
    const tabInstall = document.getElementById('feTabInstall');
    const headerBadge = document.getElementById('feHeaderBadge');

    if (mode === 'install') {
        expressView.style.display = 'none';
        installView.style.display = 'block';
        tabExpress.classList.remove('active');
        tabInstall.classList.add('active');
        headerBadge.textContent = 'CAMPO';
    } else {
        installView.style.display = 'none';
        expressView.style.display = 'block';
        tabInstall.classList.remove('active');
        tabExpress.classList.add('active');
        headerBadge.textContent = 'EXPRESS';
    }
}

function switchInstallSubTab(subTab) {
    activeInstallSubTab = subTab;
    const btnPending = document.getElementById('feSubTabPending');
    const btnHistory = document.getElementById('feSubTabHistory');
    const listPending = document.getElementById('feInstallPendingList');
    const listHistory = document.getElementById('feInstallHistoryList');

    if (subTab === 'history') {
        btnPending.classList.remove('active');
        btnHistory.classList.add('active');
        listPending.style.display = 'none';
        listHistory.style.display = 'flex';
    } else {
        btnHistory.classList.remove('active');
        btnPending.classList.add('active');
        listHistory.style.display = 'none';
        listPending.style.display = 'flex';
    }
}

function subscribeRealtime() {
    teardownRealtime();
    const workspaceId = currentProfile?.workspace_id;
    if (!workspaceId) return;

    const scheduleSync = () => {
        if (realtimeRefreshTimer) clearTimeout(realtimeRefreshTimer);
        realtimeRefreshTimer = setTimeout(() => {
            void loadAllRoleData();
        }, 400);
    };

    const filter = `workspace_id=eq.${workspaceId}`;
    realtimeChannel = supabaseClient
        .channel(`vf_mobile_${workspaceId}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter }, scheduleSync)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'quick_orders', filter }, scheduleSync)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'installations', filter }, scheduleSync)
        .subscribe();
}

function teardownRealtime() {
    if (realtimeRefreshTimer) {
        clearTimeout(realtimeRefreshTimer);
        realtimeRefreshTimer = null;
    }
    if (realtimeChannel && supabaseClient) {
        void supabaseClient.removeChannel(realtimeChannel);
        realtimeChannel = null;
    }
}

// ============================================
// Quick Orders CRUD (Express)
// ============================================

async function loadOrders() {
    if (!currentProfile?.workspace_id) return;

    const { data, error } = await supabaseClient
        .from('quick_orders')
        .select('*')
        .eq('workspace_id', currentProfile.workspace_id)
        .order('created_at', { ascending: false })
        .limit(30);

    if (!error && data) {
        orders = data;
        renderOrders();
    }
}

async function handleCreateOrder(e) {
    e.preventDefault();

    const clientName = document.getElementById('feClientName').value.trim();
    const detail = document.getElementById('feDetail').value.trim();
    const priceStr = document.getElementById('fePrice').value.trim();
    const btn = document.getElementById('feSubmitBtn');

    if (!clientName || !detail || !priceStr) {
        showToast('Completa los 3 campos', 'error');
        return;
    }

    const price = parseFloat(priceStr);
    if (isNaN(price) || price < 0) {
        showToast('Precio inválido', 'error');
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<div class="fe-spinner"></div> Guardando...';

    const { data, error } = await supabaseClient
        .from('quick_orders')
        .insert({
            workspace_id: currentProfile.workspace_id,
            created_by: currentUser.id,
            client_name: clientName,
            detail: detail,
            price: price,
            status: 'pendiente'
        })
        .select()
        .single();

    btn.disabled = false;
    btn.innerHTML = '⚡ Guardar Pedido';

    if (error) {
        showToast('Error: ' + (error.message || 'No se pudo guardar'), 'error');
        return;
    }

    showToast('¡Pedido registrado! ✓', 'success');

    document.getElementById('feClientName').value = '';
    document.getElementById('feDetail').value = '';
    document.getElementById('fePrice').value = '';
    document.getElementById('feClientName').focus();

    orders.unshift(data);
    renderOrders();
}

async function handleExpressComplete(orderId) {
    const { data, error } = await supabaseClient
        .from('quick_orders')
        .update({
            status: 'completado',
            completed_at: new Date().toISOString()
        })
        .eq('id', orderId)
        .select()
        .single();

    if (error) {
        showToast('Error al completar', 'error');
        return;
    }

    const idx = orders.findIndex(o => o.id === orderId);
    if (idx !== -1) orders[idx] = data;
    renderOrders();
    showToast('Completado Express ⚡', 'success');
}

function renderOrders() {
    const listEl = document.getElementById('feOrdersList');
    const countEl = document.getElementById('feOrdersCount');
    const pendingCount = orders.filter(o => o.status === 'pendiente').length;

    countEl.textContent = pendingCount > 0 ? `${pendingCount} pendiente${pendingCount > 1 ? 's' : ''}` : 'Todo al día';

    if (orders.length === 0) {
        listEl.innerHTML = `
            <div class="fe-empty">
                <div class="fe-empty-icon">📋</div>
                <p>Aún no hay pedidos.<br>Registra tu primer pedido arriba.</p>
            </div>
        `;
        return;
    }

    listEl.innerHTML = orders.map(order => {
        const date = new Date(order.created_at);
        const dateStr = date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

        const expressBtn = order.status === 'pendiente'
            ? `<button class="fe-express-btn" onclick="handleExpressComplete('${escapeHtml(order.id)}')">⚡ Express</button>`
            : `<span class="fe-status-badge ${escapeHtml(order.status)}">${escapeHtml(order.status)}</span>`;

        return `
            <div class="fe-order-card">
                <div class="fe-order-top">
                    <span class="fe-order-client">${escapeHtml(order.client_name)}</span>
                    <span class="fe-order-price">S/. ${Number(order.price).toFixed(2)}</span>
                </div>
                <div class="fe-order-detail">${escapeHtml(order.detail)}</div>
                <div class="fe-order-bottom">
                    <span class="fe-order-date">${escapeHtml(dateStr)}</span>
                    ${expressBtn}
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// Field Installations Module
// ============================================

async function refreshInstallations() {
    await loadInstallations();
    showToast('Ruta actualizada', 'info');
}

async function loadInstallations() {
    if (!currentProfile?.workspace_id) return;
    const workspaceId = currentProfile.workspace_id;

    const [ordersRes, historyRes] = await Promise.all([
        supabaseClient
            .from('orders')
            .select('*, client:clients(name, phone, email, address), material:materials(name)')
            .eq('workspace_id', workspaceId)
            .in('status', ['impreso', 'en_instalacion'])
            .order('due_date', { ascending: true, nullsFirst: false })
            .order('created_at', { ascending: false }),
        supabaseClient
            .from('installations')
            .select('*, order:orders(order_number, width_cm, height_cm, budget_amount, advance_payment, finish_details, client:clients(name, phone, address), material:materials(name))')
            .eq('workspace_id', workspaceId)
            .order('completed_at', { ascending: false })
            .limit(20)
    ]);

    if (!ordersRes.error && ordersRes.data) {
        installOrders = ordersRes.data.filter(o => {
            const deliveryMethod = o.finish_details?.deliveryMethod || o.delivery_type;
            const isPickup = deliveryMethod === 'store_pickup' || deliveryMethod === 'pickup';
            return !isPickup || o.status === 'en_instalacion';
        });
    }

    if (!historyRes.error && historyRes.data) {
        installHistory = historyRes.data;
        await hydrateSignedInstallationPhotos(installHistory);
    }

    renderInstallations();
    renderInstallHistory();
}

async function hydrateSignedInstallationPhotos(records) {
    const pathsSet = new Set();
    records.forEach((rec) => {
        if (rec.completion_photo_url && !rec.completion_photo_url.startsWith('http')) {
            pathsSet.add(rec.completion_photo_url);
        }
        const parsed = safeJsonParse(rec.signature_data);
        if (Array.isArray(parsed?.photos)) {
            parsed.photos.forEach((p) => {
                if (typeof p === 'string' && p && !p.startsWith('http')) {
                    pathsSet.add(p);
                }
            });
        }
    });

    const paths = Array.from(pathsSet);
    if (paths.length === 0) return;

    const { data, error } = await supabaseClient.storage
        .from('installation-photos')
        .createSignedUrls(paths, 3600);

    if (!error && Array.isArray(data)) {
        data.forEach((item) => {
            if (item?.path && item?.signedUrl) {
                signedPhotoUrls[item.path] = item.signedUrl;
            }
        });
    }
}

function renderInstallations() {
    const listEl = document.getElementById('feInstallPendingList');
    const subtitleEl = document.getElementById('feInstallSubtitle');
    const badgeEl = document.getElementById('feInstallPendingBadge');

    const count = installOrders.length;
    subtitleEl.textContent = count > 0
        ? `${count} parada${count > 1 ? 's' : ''} pendiente${count > 1 ? 's' : ''}`
        : 'Sin instalaciones pendientes';

    if (count > 0) {
        badgeEl.textContent = String(count);
        badgeEl.style.display = 'inline-block';
    } else {
        badgeEl.style.display = 'none';
    }

    if (count === 0) {
        listEl.innerHTML = `
            <div class="fe-empty">
                <div class="fe-empty-icon">✅</div>
                <p>No tienes instalaciones pendientes.<br>Cuando un pedido termine de imprimirse aparecerá aquí.</p>
            </div>
        `;
        return;
    }

    listEl.innerHTML = installOrders.map((order) => {
        const isInProgress = order.status === 'en_instalacion';
        const clientName = order.client?.name || 'Cliente sin nombre';
        const address = order.client?.address || 'Sin dirección registrada';
        const phone = order.client?.phone || '';
        const materialName = order.material?.name || 'Material';
        const isUnit = order.finish_details?.calculationType === 'unit';
        const measureText = isUnit
            ? `${order.finish_details?.quantity || 1} und(s)`
            : `${(Number(order.width_cm || 0) / 100).toFixed(2)} × ${(Number(order.height_cm || 0) / 100).toFixed(2)} m`;
        const notes = order.finish_details?.notes || order.notes || '';
        const dueStr = order.due_date
            ? new Date(order.due_date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
            : '';

        const balance = Math.max(0, Number(order.budget_amount || 0) - Number(order.advance_payment || 0));
        const mapsHref = buildMapsUrl(order.finish_details?.mapsUrl, address);
        const telHref = phone ? `tel:${phone.replace(/[^0-9+]/g, '')}` : '';
        const waHref = buildWhatsAppUrl(phone, `Hola ${clientName}, soy del equipo de instalación de ${currentWorkspace?.name || 'Vectore Flow'}. Estamos coordinando tu pedido ${order.order_number}.`);

        const actionButtons = isInProgress
            ? `<button type="button" class="fe-submit-btn" onclick="openInstallModal('${escapeHtml(order.id)}')">✅ Registrar Entrega y Firma</button>`
            : `
                <div class="fe-install-actions dual">
                    <button type="button" class="fe-primary-btn" onclick="startInstallRoute('${escapeHtml(order.id)}')">🚚 Iniciar Ruta</button>
                    <button type="button" class="fe-submit-btn" onclick="openInstallModal('${escapeHtml(order.id)}')">✅ Registrar</button>
                </div>
            `;

        return `
            <div class="fe-install-card ${isInProgress ? 'active-route' : ''}">
                <div class="fe-order-top" style="margin-bottom: 0;">
                    <div>
                        <span class="fe-order-code">${escapeHtml(order.order_number)}</span>
                        <div class="fe-order-client" style="margin-top: 2px;">${escapeHtml(clientName)}</div>
                    </div>
                    <span class="fe-status-badge ${escapeHtml(order.status)}">
                        ${isInProgress ? 'EN CURSO' : 'LISTO P/ SALIR'}
                    </span>
                </div>

                <div class="fe-install-meta">
                    <div>📍 ${escapeHtml(address)}</div>
                    <div>🧱 ${escapeHtml(materialName)} · <strong>${escapeHtml(measureText)}</strong></div>
                    ${dueStr ? `<div>🕒 Entrega: ${escapeHtml(dueStr)}</div>` : ''}
                </div>

                ${notes ? `<div class="fe-install-notes-box">📝 ${escapeHtml(notes)}</div>` : ''}

                ${balance > 0 ? `<div class="fe-balance-pill">💰 Saldo por cobrar: S/. ${balance.toFixed(2)}</div>` : ''}

                <div class="fe-quick-links">
                    <a class="fe-quick-chip ${mapsHref ? '' : 'disabled'}" href="${escapeHtml(mapsHref || '#')}" target="_blank" rel="noopener">
                        📍 Maps
                    </a>
                    <a class="fe-quick-chip ${telHref ? '' : 'disabled'}" href="${escapeHtml(telHref || '#')}">
                        📞 Llamar
                    </a>
                    <a class="fe-quick-chip wa ${waHref ? '' : 'disabled'}" href="${escapeHtml(waHref || '#')}" target="_blank" rel="noopener">
                        💬 WhatsApp
                    </a>
                </div>

                ${actionButtons}
            </div>
        `;
    }).join('');
}

function renderInstallHistory() {
    const listEl = document.getElementById('feInstallHistoryList');
    if (installHistory.length === 0) {
        listEl.innerHTML = `
            <div class="fe-empty">
                <div class="fe-empty-icon">🗂️</div>
                <p>Aún no hay instalaciones registradas.</p>
            </div>
        `;
        return;
    }

    listEl.innerHTML = installHistory.map((rec) => {
        const parsed = safeJsonParse(rec.signature_data) || {};
        const orderNum = rec.order?.order_number || 'ORDEN';
        const clientName = rec.order?.client?.name || 'Cliente';
        const receiver = parsed.name || 'Sin especificar';
        const notes = parsed.notes || '';
        const completedAt = rec.completed_at
            ? new Date(rec.completed_at).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
            : '';

        const photoPaths = Array.isArray(parsed.photos) && parsed.photos.length > 0
            ? parsed.photos
            : (rec.completion_photo_url ? [rec.completion_photo_url] : []);

        const thumbsHtml = photoPaths.map((p) => {
            const url = p.startsWith('http') ? p : signedPhotoUrls[p];
            if (!url) return '';
            return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener"><img class="fe-history-thumb" src="${escapeHtml(url)}" alt="Foto instalación"></a>`;
        }).join('');

        const sigHtml = parsed.signatureDataUrl && parsed.signatureDataUrl.startsWith('data:image/')
            ? `<img class="fe-history-sig" src="${escapeHtml(parsed.signatureDataUrl)}" alt="Firma cliente">`
            : '';

        return `
            <div class="fe-install-card">
                <div class="fe-order-top" style="margin-bottom: 0;">
                    <div>
                        <span class="fe-order-code">${escapeHtml(orderNum)}</span>
                        <div class="fe-order-client" style="margin-top: 2px;">${escapeHtml(clientName)}</div>
                    </div>
                    <span class="fe-status-badge instalado">INSTALADO</span>
                </div>

                <div class="fe-install-meta">
                    <div>👤 Recibió: <strong>${escapeHtml(receiver)}</strong></div>
                    ${rec.route_address ? `<div>📍 ${escapeHtml(rec.route_address)}</div>` : ''}
                    ${completedAt ? `<div>✅ ${escapeHtml(completedAt)}</div>` : ''}
                </div>

                ${notes ? `<div class="fe-install-notes-box">📝 ${escapeHtml(notes)}</div>` : ''}

                ${(thumbsHtml || sigHtml) ? `
                    <div class="fe-history-media">
                        ${thumbsHtml}
                        ${sigHtml}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

async function startInstallRoute(orderId) {
    if (isStartingRoute) return;
    isStartingRoute = true;

    try {
        const { error } = await supabaseClient
            .from('orders')
            .update({
                status: 'en_instalacion',
                assigned_installer: currentUser.id
            })
            .eq('id', orderId);

        if (error) throw error;

        showToast('Ruta iniciada 🚚', 'info');
        await loadInstallations();
    } catch (err) {
        console.error(err);
        showToast('No se pudo iniciar la ruta', 'error');
    } finally {
        isStartingRoute = false;
    }
}

// ============================================
// Modal: Checklist, Photos, GPS, Signature
// ============================================

function openInstallModal(orderId) {
    const order = installOrders.find(o => o.id === orderId);
    if (!order) {
        showToast('Orden no encontrada', 'error');
        return;
    }

    activeInstallOrder = order;
    modalChecklist = {};
    clearModalPhotos();
    modalGps = null;

    document.getElementById('feModalOrderCode').textContent = order.order_number || 'ORDEN';
    document.getElementById('feModalClientName').textContent = order.client?.name || 'Cliente';
    document.getElementById('feModalAddress').textContent = order.client?.address || 'Sin dirección';
    document.getElementById('feReceiverName').value = '';
    document.getElementById('feInstallNotes').value = '';
    document.getElementById('feNoSignatureCheck').checked = false;

    const gpsStatus = document.getElementById('feGpsStatus');
    gpsStatus.textContent = 'Sin capturar';
    gpsStatus.className = 'fe-gps-status';

    renderChecklist();
    renderPhotoPreviews();

    document.getElementById('feInstallModal').style.display = 'flex';
    setTimeout(() => {
        resizeSignatureCanvas();
        clearSignature();
    }, 30);
}

function closeInstallModal() {
    document.getElementById('feInstallModal').style.display = 'none';
    activeInstallOrder = null;
    clearModalPhotos();
}

function renderChecklist() {
    const container = document.getElementById('feChecklistContainer');
    container.innerHTML = INSTALL_CHECKLIST.map((item) => `
        <label class="fe-check-item">
            <input type="checkbox" ${modalChecklist[item.id] ? 'checked' : ''} onchange="toggleChecklistItem('${item.id}', this.checked)">
            <span>${escapeHtml(item.label)}</span>
        </label>
    `).join('');
}

function toggleChecklistItem(itemId, checked) {
    modalChecklist[itemId] = checked;
}

function checkAllChecklistItems() {
    INSTALL_CHECKLIST.forEach((item) => {
        modalChecklist[item.id] = true;
    });
    renderChecklist();
}

async function handleInstallPhotosSelected(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    const remaining = 3 - modalPhotos.length;
    if (remaining <= 0) {
        showToast('Máximo 3 fotos por registro', 'error');
        return;
    }

    const toProcess = files.slice(0, remaining);
    for (const file of toProcess) {
        try {
            const blob = await compressImageToJpeg(file, 1600, 0.82);
            const previewUrl = URL.createObjectURL(blob);
            modalPhotos.push({ blob, previewUrl });
        } catch (err) {
            console.error('Error compressing photo:', err);
            showToast('No se pudo procesar una imagen', 'error');
        }
    }
    renderPhotoPreviews();
}

function removeModalPhoto(index) {
    const item = modalPhotos[index];
    if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
    modalPhotos.splice(index, 1);
    renderPhotoPreviews();
}

function clearModalPhotos() {
    modalPhotos.forEach((p) => {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
    });
    modalPhotos = [];
}

function renderPhotoPreviews() {
    const grid = document.getElementById('fePhotoPreviews');
    const label = document.getElementById('fePhotoCountLabel');
    label.textContent = `${modalPhotos.length} / 3`;

    grid.innerHTML = modalPhotos.map((p, idx) => `
        <div class="fe-photo-item">
            <img src="${p.previewUrl}" alt="Evidencia ${idx + 1}">
            <button type="button" class="fe-photo-remove" onclick="removeModalPhoto(${idx})" aria-label="Quitar">×</button>
        </div>
    `).join('');
}

function compressImageToJpeg(file, maxDim = 1600, quality = 0.82) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('FileReader error'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Image decode error'));
            img.onload = () => {
                let width = img.naturalWidth || img.width;
                let height = img.naturalHeight || img.height;
                if (width > maxDim || height > maxDim) {
                    if (width >= height) {
                        height = Math.round((height * maxDim) / width);
                        width = maxDim;
                    } else {
                        width = Math.round((width * maxDim) / height);
                        height = maxDim;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob(
                    (blob) => {
                        if (blob) resolve(blob);
                        else reject(new Error('Canvas toBlob failed'));
                    },
                    'image/jpeg',
                    quality
                );
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function captureInstallGps() {
    if (!navigator.geolocation) {
        showToast('Tu navegador no soporta GPS', 'error');
        return;
    }
    const gpsStatus = document.getElementById('feGpsStatus');
    gpsStatus.textContent = 'Obteniendo ubicación...';
    gpsStatus.className = 'fe-gps-status';

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            modalGps = {
                lat: Number(pos.coords.latitude.toFixed(6)),
                lng: Number(pos.coords.longitude.toFixed(6)),
                accuracy: Math.round(pos.coords.accuracy || 0),
            };
            gpsStatus.textContent = `✓ ${modalGps.lat}, ${modalGps.lng} (±${modalGps.accuracy}m)`;
            gpsStatus.className = 'fe-gps-status ok';
        },
        () => {
            gpsStatus.textContent = 'No se pudo obtener GPS (opcional)';
            gpsStatus.className = 'fe-gps-status';
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
}

// ============================================
// Signature Pad (HiDPI Pointer Events)
// ============================================

function initSignatureCanvasListeners() {
    const canvas = document.getElementById('feSignatureCanvas');
    if (!canvas) return;

    const getPoint = (e) => {
        const rect = canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    canvas.addEventListener('pointerdown', (e) => {
        if (!sigCtx) resizeSignatureCanvas();
        isDrawingSig = true;
        hasSignatureStroke = true;
        document.getElementById('feSigPlaceholder').style.display = 'none';
        canvas.setPointerCapture(e.pointerId);
        const pt = getPoint(e);
        sigCtx.beginPath();
        sigCtx.moveTo(pt.x, pt.y);
    });

    canvas.addEventListener('pointermove', (e) => {
        if (!isDrawingSig || !sigCtx) return;
        const pt = getPoint(e);
        sigCtx.lineTo(pt.x, pt.y);
        sigCtx.stroke();
    });

    const endStroke = () => {
        if (!isDrawingSig || !sigCtx) return;
        isDrawingSig = false;
        sigCtx.closePath();
    };

    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);
}

function resizeSignatureCanvas() {
    const canvas = document.getElementById('feSignatureCanvas');
    if (!canvas) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const width = canvas.offsetWidth || 320;
    const height = canvas.offsetHeight || 155;
    sigLogicalWidth = width;
    sigLogicalHeight = height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    sigCtx = canvas.getContext('2d');
    sigCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    sigCtx.strokeStyle = '#FFFFFF';
    sigCtx.lineWidth = 2.6;
    sigCtx.lineCap = 'round';
    sigCtx.lineJoin = 'round';
}

function clearSignature() {
    const canvas = document.getElementById('feSignatureCanvas');
    if (sigCtx && canvas) {
        sigCtx.clearRect(0, 0, sigLogicalWidth || canvas.width, sigLogicalHeight || canvas.height);
    }
    hasSignatureStroke = false;
    const placeholder = document.getElementById('feSigPlaceholder');
    if (placeholder) placeholder.style.display = 'grid';
}

// ============================================
// Submit Installation Record
// ============================================

async function submitInstallation() {
    if (isSubmittingInstall || !activeInstallOrder) return;

    const allChecked = INSTALL_CHECKLIST.every(item => !!modalChecklist[item.id]);
    if (!allChecked) {
        showToast('Completa todo el checklist antes de finalizar', 'error');
        return;
    }

    if (modalPhotos.length === 0) {
        showToast('Sube al menos 1 foto de la instalación', 'error');
        return;
    }

    const receiverName = document.getElementById('feReceiverName').value.trim();
    if (!receiverName) {
        showToast('Ingresa el nombre de quien recibe', 'error');
        document.getElementById('feReceiverName').focus();
        return;
    }

    const noSigConfirmed = document.getElementById('feNoSignatureCheck').checked;
    if (!hasSignatureStroke && !noSigConfirmed) {
        showToast('Solicita la firma en pantalla o marca la confirmación', 'error');
        return;
    }

    const notes = document.getElementById('feInstallNotes').value.trim();
    const btn = document.getElementById('feFinishInstallBtn');
    const order = activeInstallOrder;

    isSubmittingInstall = true;
    btn.disabled = true;
    btn.innerHTML = '<div class="fe-spinner"></div> Guardando...';

    try {
        const uploadedPaths = [];
        const baseTs = Date.now();
        for (let i = 0; i < modalPhotos.length; i++) {
            const filePath = `${currentProfile.workspace_id}/${order.id}/install_${baseTs}_${i}.jpg`;
            const { error: uploadError } = await supabaseClient.storage
                .from('installation-photos')
                .upload(filePath, modalPhotos[i].blob, {
                    contentType: 'image/jpeg',
                    upsert: false
                });
            if (uploadError) throw uploadError;
            uploadedPaths.push(filePath);
        }

        const signatureDataUrl = hasSignatureStroke
            ? document.getElementById('feSignatureCanvas').toDataURL('image/png')
            : null;

        const signaturePayload = {
            name: receiverName,
            confirmed: true,
            type: hasSignatureStroke ? 'mobile_signature' : 'mobile_confirmed',
            signatureDataUrl,
            photos: uploadedPaths,
            notes: notes || null,
            gps: modalGps,
            installerName: currentProfile?.full_name || currentUser?.email || 'Instalador',
        };

        const { error: insertError } = await supabaseClient
            .from('installations')
            .insert({
                order_id: order.id,
                assigned_to: currentUser.id,
                workspace_id: currentProfile.workspace_id,
                route_address: order.client?.address || null,
                checklist_json: modalChecklist,
                completion_photo_url: uploadedPaths[0],
                signature_data: JSON.stringify(signaturePayload),
                completed_at: new Date().toISOString(),
            });

        if (insertError) throw insertError;

        const { error: orderError } = await supabaseClient
            .from('orders')
            .update({
                status: 'instalado',
                assigned_installer: currentUser.id,
            })
            .eq('id', order.id);

        if (orderError) throw orderError;

        // Non-blocking audit entry in internal log
        try {
            const summaryNote = `✅ Instalación registrada en campo (${signaturePayload.installerName}). Recibió: ${receiverName}${notes ? ` · ${notes}` : ''}`;
            await supabaseClient.from('order_notes').insert({
                order_id: order.id,
                user_id: currentUser.id,
                workspace_id: currentProfile.workspace_id,
                note: summaryNote,
            });
        } catch (noteErr) {
            console.warn('Order note log skipped:', noteErr);
        }

        closeInstallModal();
        showToast('¡Instalación registrada con éxito! ✅', 'success');
        await loadInstallations();
    } catch (err) {
        console.error('Submit installation error:', err);
        showToast('Error al guardar: ' + (err.message || 'Intenta nuevamente'), 'error');
    } finally {
        isSubmittingInstall = false;
        btn.disabled = false;
        btn.innerHTML = '✅ Finalizar Instalación';
    }
}

// ============================================
// Utilities
// ============================================

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

function safeJsonParse(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function buildMapsUrl(explicitUrl, address) {
    if (explicitUrl && typeof explicitUrl === 'string' && /^https?:\/\//i.test(explicitUrl.trim())) {
        return explicitUrl.trim();
    }
    if (address && address !== 'Sin dirección registrada') {
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    }
    return '';
}

function buildWhatsAppUrl(phone, message) {
    if (!phone) return '';
    let digits = String(phone).replace(/[^0-9]/g, '');
    if (!digits) return '';
    if (digits.length === 9) digits = '51' + digits;
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

let toastTimeout = null;
function showToast(message, type = 'info') {
    const toast = document.getElementById('feToast');
    toast.textContent = message;
    toast.className = `fe-toast ${type}`;

    void toast.offsetWidth;
    toast.classList.add('show');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2800);
}

// ============================================
// Boot
// ============================================

document.addEventListener('DOMContentLoaded', initFlowExpress);
