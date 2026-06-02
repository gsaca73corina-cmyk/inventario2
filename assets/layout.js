/* layout.js — injects sidebar + topbar */
function renderLayout(pageTitle, pageSubtitle, activePage) {
    const nav = [
        { href: 'index.html',       icon: '📊', label: 'Dashboard',    key: 'index' },
        { href: 'productos.html',   icon: '👕', label: 'Productos',    key: 'productos' },
        { href: 'inventario.html',  icon: '📦', label: 'Stock',        key: 'inventario', badge: true },
        { href: 'movimientos.html', icon: '🔄', label: 'Movimientos',  key: 'movimientos' },
        { href: 'estadisticas.html',icon: '📈', label: 'Estadísticas', key: 'estadisticas' },
    ];

    const navHTML = nav.map(n => `
        <a href="${n.href}" class="nav-item ${activePage === n.key ? 'active' : ''}">
            <span class="icon">${n.icon}</span> ${n.label}
            ${n.badge ? '<span class="nav-badge" style="display:none">0</span>' : ''}
        </a>
    `).join('');

    document.body.insertAdjacentHTML('afterbegin', `
        <div class="sidebar-overlay" id="sidebarOverlay"></div>
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-brand">
                <div class="logo-icon">📷</div>
                <h2>ModaStock</h2>
                <span>Sistema de Inventario</span>
            </div>
            <nav class="sidebar-nav">
                <div class="nav-section">Principal</div>
                <a href="index.html" class="nav-item ${activePage === 'index' ? 'active' : ''}">
                    <span class="icon">📊</span> Dashboard
                </a>
                <div class="nav-section">Inventario</div>
                <a href="productos.html" class="nav-item ${activePage === 'productos' ? 'active' : ''}">
                    <span class="icon">👕</span> Productos
                </a>
                <a href="inventario.html" class="nav-item ${activePage === 'inventario' ? 'active' : ''}">
                    <span class="icon">📦</span> Stock
                    <span class="nav-badge" style="display:none">0</span>
                </a>
                <a href="movimientos.html" class="nav-item ${activePage === 'movimientos' ? 'active' : ''}">
                    <span class="icon">🔄</span> Movimientos
                </a>
                <div class="nav-section">Reportes</div>
                <a href="estadisticas.html" class="nav-item ${activePage === 'estadisticas' ? 'active' : ''}">
                    <span class="icon">📈</span> Estadísticas
                </a>
            </nav>
        </aside>
        <div class="main" id="mainWrap">
            <header class="topbar">
                <div class="topbar-left">
                    <button class="menu-toggle" id="menuToggle">☰</button>
                    <div>
                        <div class="page-title">${pageTitle}</div>
                        ${pageSubtitle ? `<div class="page-subtitle">${pageSubtitle}</div>` : ''}
                    </div>
                </div>
                <div class="topbar-right">
                    <a href="inventario.html?filtro=bajo" class="btn-icon bell-badge" title="Stock bajo" style="display:none">🔔</a>
                    <div class="avatar">A</div>
                </div>
            </header>
            <div class="content">
                <div class="toast-container" id="toastContainer"></div>
    `);

    // close main wrap at end of body
    document.body.insertAdjacentHTML('beforeend', `
            </div><!-- /content -->
        </div><!-- /main -->
    `);
}
