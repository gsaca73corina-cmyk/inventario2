/* layout.js — inyecta sidebar + topbar antes del body */
function renderLayout(pageTitle, pageSubtitle, activePage) {
    const pages = [
        { href:'index.html',        icon:'📊', label:'Dashboard',     key:'index' },
        { href:'productos.html',    icon:'👕', label:'Productos',     key:'productos' },
        { href:'categorias.html',   icon:'🏷', label:'Categorías',    key:'categorias' },
        { href:'inventario.html',   icon:'📦', label:'Stock',         key:'inventario', badge:true },
        { href:'movimientos.html',  icon:'🔄', label:'Movimientos',   key:'movimientos' },
        { href:'estadisticas.html', icon:'📈', label:'Estadísticas',  key:'estadisticas' },
    ];

    const navItems = pages.map(p => `
        <a href="${p.href}" class="nav-item${activePage===p.key?' active':''}">
            <span class="icon">${p.icon}</span>${p.label}
            ${p.badge ? '<span class="nav-badge" style="display:none">0</span>' : ''}
        </a>`).join('');

    document.body.insertAdjacentHTML('afterbegin', `
        <div class="sidebar-overlay" id="sidebarOverlay"></div>
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-brand">
                <div class="logo-icon">👗</div>
                <h2>ModaStock</h2>
                <span>Sistema de Inventario</span>
            </div>
            <nav class="sidebar-nav">
                <div class="nav-section">Principal</div>
                ${navItems}
            </nav>
        </aside>
        <div class="main" id="mainWrap">
            <header class="topbar">
                <div class="topbar-left">
                    <button class="menu-toggle" id="menuToggle" type="button">☰</button>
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

    document.body.insertAdjacentHTML('beforeend', `
            </div>
        </div>
    `);
}
