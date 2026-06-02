/* ── localStorage helpers ── */
function getData(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; }
}
function setData(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

/* ── seed data ── */
function initData() {
    if (getData('ms_init', false)) return;

    const categorias = [
        { id: 1, nombre: 'Camisetas' },
        { id: 2, nombre: 'Pantalones' },
        { id: 3, nombre: 'Zapatos' },
        { id: 4, nombre: 'Accesorios' },
    ];

    const productos = [
        { id: 1, codigo: 'CAM-001', nombre: 'Camiseta Básica Blanca', categoria_id: 1, talla: 'M', color: 'Blanco', costo: 25, precio: 55, stock: 30, stock_minimo: 5, activo: 1 },
        { id: 2, codigo: 'CAM-002', nombre: 'Camiseta Polo Negro', categoria_id: 1, talla: 'L', color: 'Negro', costo: 35, precio: 75, stock: 3, stock_minimo: 5, activo: 1 },
        { id: 3, codigo: 'PAN-001', nombre: 'Pantalón Jean Slim', categoria_id: 2, talla: '32', color: 'Azul', costo: 80, precio: 160, stock: 15, stock_minimo: 4, activo: 1 },
        { id: 4, codigo: 'PAN-002', nombre: 'Pantalón Cargo', categoria_id: 2, talla: '34', color: 'Beige', costo: 70, precio: 140, stock: 0, stock_minimo: 3, activo: 1 },
        { id: 5, codigo: 'ZAP-001', nombre: 'Zapatilla Urbana', categoria_id: 3, talla: '42', color: 'Blanco', costo: 120, precio: 250, stock: 8, stock_minimo: 3, activo: 1 },
        { id: 6, codigo: 'ACC-001', nombre: 'Cinturón de Cuero', categoria_id: 4, talla: '', color: 'Negro', costo: 30, precio: 65, stock: 12, stock_minimo: 4, activo: 1 },
    ];

    const now = new Date();
    const movimientos = [];
    productos.forEach(p => {
        if (p.stock > 0) {
            movimientos.push({
                id: movimientos.length + 1,
                producto_id: p.id,
                tipo: 'entrada',
                cantidad: p.stock,
                costo_unitario: p.costo,
                precio_unitario: p.precio,
                motivo: 'Stock inicial',
                created_at: new Date(now - 6 * 24 * 60 * 60 * 1000).toISOString()
            });
        }
    });
    // some extra movements for charts
    const extras = [
        { producto_id: 1, tipo: 'salida', cantidad: 5, motivo: 'Venta mostrador' },
        { producto_id: 3, tipo: 'salida', cantidad: 3, motivo: 'Venta online' },
        { producto_id: 5, tipo: 'entrada', cantidad: 4, motivo: 'Reposición' },
        { producto_id: 2, tipo: 'salida', cantidad: 2, motivo: 'Venta mostrador' },
    ];
    extras.forEach((e, i) => {
        const p = productos.find(x => x.id === e.producto_id);
        movimientos.push({
            id: movimientos.length + 1,
            producto_id: e.producto_id,
            tipo: e.tipo,
            cantidad: e.cantidad,
            costo_unitario: p.costo,
            precio_unitario: p.precio,
            motivo: e.motivo,
            created_at: new Date(now - (5 - i) * 24 * 60 * 60 * 1000).toISOString()
        });
    });

    setData('ms_categorias', categorias);
    setData('ms_productos', productos);
    setData('ms_movimientos', movimientos);
    setData('ms_next_prod_id', productos.length + 1);
    setData('ms_next_mov_id', movimientos.length + 1);
    setData('ms_init', true);
}

/* ── CRUD helpers ── */
function getCategorias() { return getData('ms_categorias', []); }
function getProductos()  { return getData('ms_productos', []).filter(p => p.activo); }
function getMovimientos(){ return getData('ms_movimientos', []); }

function saveProducto(p) {
    const list = getData('ms_productos', []);
    if (p.id) {
        const idx = list.findIndex(x => x.id === p.id);
        if (idx > -1) list[idx] = { ...list[idx], ...p };
    } else {
        const newId = getData('ms_next_prod_id', 1);
        p.id = newId;
        p.activo = 1;
        list.push(p);
        setData('ms_next_prod_id', newId + 1);
    }
    setData('ms_productos', list);
    return p.id;
}

function deleteProducto(id) {
    const list = getData('ms_productos', []);
    const idx = list.findIndex(x => x.id === id);
    if (idx > -1) { list[idx].activo = 0; setData('ms_productos', list); }
}

function registrarMovimiento(mov) {
    const list = getData('ms_productos', []);
    const idx  = list.findIndex(x => x.id === mov.producto_id && x.activo);
    if (idx === -1) return false;
    const prod = list[idx];
    if (mov.tipo === 'entrada')     list[idx].stock = prod.stock + mov.cantidad;
    else if (mov.tipo === 'salida') list[idx].stock = Math.max(0, prod.stock - mov.cantidad);
    else                            list[idx].stock = mov.cantidad;
    setData('ms_productos', list);

    const movs  = getData('ms_movimientos', []);
    const newId = getData('ms_next_mov_id', 1);
    movs.unshift({
        id: newId,
        producto_id: mov.producto_id,
        tipo: mov.tipo,
        cantidad: mov.cantidad,
        costo_unitario: prod.costo,
        precio_unitario: prod.precio,
        motivo: mov.motivo || '',
        created_at: new Date().toISOString()
    });
    setData('ms_movimientos', movs);
    setData('ms_next_mov_id', newId + 1);
    return true;
}

/* ── UI shared ── */
const sidebar  = document.getElementById('sidebar');
const overlay  = document.getElementById('sidebarOverlay');
const menuTgl  = document.getElementById('menuToggle');

function openSidebar()  { sidebar.classList.add('open'); overlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('active'); document.body.style.overflow = ''; }
menuTgl && menuTgl.addEventListener('click', openSidebar);
overlay && overlay.addEventListener('click', closeSidebar);

function openModal(id)  { document.getElementById(id).classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeModal(id) { document.getElementById(id).classList.remove('active'); document.body.style.overflow = ''; }
document.querySelectorAll('.modal-overlay').forEach(o => {
    o.addEventListener('click', e => { if (e.target === o) closeModal(o.id); });
});

function showToast(message, type) {
    type = type || 'success';
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = '<span>' + message + '</span>';
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 3500);
}

function filterTable(inputId, tableId) {
    const input = document.getElementById(inputId);
    const table = document.getElementById(tableId);
    if (!input || !table) return;
    input.addEventListener('input', () => {
        const term = input.value.toLowerCase();
        table.querySelectorAll('tbody tr').forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
        });
    });
}

function confirmDelete(id, name) {
    if (confirm('Eliminar "' + name + '"? Esta acción no se puede deshacer.')) {
        deleteProducto(id);
        showToast('Producto eliminado', 'warning');
        setTimeout(() => location.reload(), 500);
    }
}

function fmtNum(n, dec) { return Number(n || 0).toLocaleString('es-BO', { minimumFractionDigits: dec ?? 0, maximumFractionDigits: dec ?? 0 }); }
function fmtDate(iso)   { const d = new Date(iso); return d.toLocaleDateString('es-BO') + ' ' + d.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }); }

/* ── nav badge ── */
function updateNavBadge() {
    const bajo = getProductos().filter(p => p.stock <= p.stock_minimo).length;
    document.querySelectorAll('.nav-badge').forEach(b => { b.textContent = bajo; b.style.display = bajo > 0 ? '' : 'none'; });
    document.querySelectorAll('.bell-badge').forEach(b => { b.style.display = bajo > 0 ? '' : 'none'; });
}

initData();
updateNavBadge();
