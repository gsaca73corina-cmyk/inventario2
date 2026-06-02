/* ═══════════════════════════════════════
   MODASTOCK — app.js
   localStorage data layer + shared UI
═══════════════════════════════════════ */

/* ── storage helpers ── */
function getData(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; }
}
function setData(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

/* ── seed inicial ── */
function initData() {
    if (getData('ms_init', false)) return;
    const cats = [
        { id: 1, nombre: 'Camisetas' },
        { id: 2, nombre: 'Pantalones' },
        { id: 3, nombre: 'Zapatos' },
        { id: 4, nombre: 'Accesorios' }
    ];
    const prods = [
        { id:1, codigo:'CAM-001', nombre:'Camiseta Básica Blanca', categoria_id:1, talla:'M', color:'Blanco', costo:25, precio:55, stock:30, stock_minimo:5, activo:1 },
        { id:2, codigo:'CAM-002', nombre:'Camiseta Polo Negro',    categoria_id:1, talla:'L', color:'Negro',  costo:35, precio:75, stock:3,  stock_minimo:5, activo:1 },
        { id:3, codigo:'PAN-001', nombre:'Pantalón Jean Slim',     categoria_id:2, talla:'32',color:'Azul',   costo:80, precio:160,stock:15, stock_minimo:4, activo:1 },
        { id:4, codigo:'PAN-002', nombre:'Pantalón Cargo',         categoria_id:2, talla:'34',color:'Beige',  costo:70, precio:140,stock:0,  stock_minimo:3, activo:1 },
        { id:5, codigo:'ZAP-001', nombre:'Zapatilla Urbana',       categoria_id:3, talla:'42',color:'Blanco', costo:120,precio:250,stock:8,  stock_minimo:3, activo:1 },
        { id:6, codigo:'ACC-001', nombre:'Cinturón de Cuero',      categoria_id:4, talla:'', color:'Negro',   costo:30, precio:65, stock:12, stock_minimo:4, activo:1 }
    ];
    const movs = [];
    const base = new Date();
    prods.forEach(p => {
        if (p.stock > 0) movs.push({ id: movs.length+1, producto_id:p.id, tipo:'entrada', cantidad:p.stock, costo_unitario:p.costo, precio_unitario:p.precio, motivo:'Stock inicial', created_at: new Date(base - 6*864e5).toISOString() });
    });
    [{ pid:1,tipo:'salida',cant:5,mot:'Venta mostrador' },
     { pid:3,tipo:'salida',cant:3,mot:'Venta online' },
     { pid:5,tipo:'entrada',cant:4,mot:'Reposición' },
     { pid:2,tipo:'salida',cant:2,mot:'Venta mostrador' }
    ].forEach((e,i) => {
        const p = prods.find(x=>x.id===e.pid);
        movs.push({ id:movs.length+1, producto_id:e.pid, tipo:e.tipo, cantidad:e.cant, costo_unitario:p.costo, precio_unitario:p.precio, motivo:e.mot, created_at:new Date(base-(5-i)*864e5).toISOString() });
    });
    setData('ms_categorias', cats);
    setData('ms_productos', prods);
    setData('ms_movimientos', movs);
    setData('ms_next_cat_id', cats.length + 1);
    setData('ms_next_prod_id', prods.length + 1);
    setData('ms_next_mov_id', movs.length + 1);
    setData('ms_init', true);
}

/* ── getters ── */
function getCategorias()  { return getData('ms_categorias', []); }
function getProductos()   { return getData('ms_productos', []).filter(p => p.activo); }
function getMovimientos() { return getData('ms_movimientos', []); }

/* ── categorías CRUD ── */
function saveCategoria(cat) {
    const list = getData('ms_categorias', []);
    if (cat.id) {
        const i = list.findIndex(x => x.id === cat.id);
        if (i > -1) list[i] = cat;
    } else {
        const newId = getData('ms_next_cat_id', 1);
        cat.id = newId;
        list.push(cat);
        setData('ms_next_cat_id', newId + 1);
    }
    setData('ms_categorias', list);
    return cat.id;
}
function deleteCategoria(id) {
    // reasignar productos a sin categoría
    const prods = getData('ms_productos', []);
    prods.forEach(p => { if (p.categoria_id === id) p.categoria_id = null; });
    setData('ms_productos', prods);
    const list = getData('ms_categorias', []).filter(c => c.id !== id);
    setData('ms_categorias', list);
}

/* ── productos CRUD ── */
function saveProducto(p) {
    const list = getData('ms_productos', []);
    if (p.id) {
        const i = list.findIndex(x => x.id === p.id);
        if (i > -1) list[i] = { ...list[i], ...p };
    } else {
        const newId = getData('ms_next_prod_id', 1);
        p.id = newId; p.activo = 1;
        list.push(p);
        setData('ms_next_prod_id', newId + 1);
    }
    setData('ms_productos', list);
    return p.id;
}
function deleteProducto(id) {
    const list = getData('ms_productos', []);
    const i = list.findIndex(x => x.id === id);
    if (i > -1) { list[i].activo = 0; setData('ms_productos', list); }
}

/* ── movimientos ── */
function registrarMovimiento(mov) {
    const list = getData('ms_productos', []);
    const i = list.findIndex(x => x.id === mov.producto_id && x.activo);
    if (i === -1) return false;
    const p = list[i];
    if (mov.tipo === 'entrada')     list[i].stock = p.stock + mov.cantidad;
    else if (mov.tipo === 'salida') list[i].stock = Math.max(0, p.stock - mov.cantidad);
    else                            list[i].stock = mov.cantidad;
    setData('ms_productos', list);
    const movs  = getData('ms_movimientos', []);
    const newId = getData('ms_next_mov_id', 1);
    movs.unshift({ id:newId, producto_id:mov.producto_id, tipo:mov.tipo, cantidad:mov.cantidad, costo_unitario:p.costo, precio_unitario:p.precio, motivo:mov.motivo||'', created_at:new Date().toISOString() });
    setData('ms_movimientos', movs);
    setData('ms_next_mov_id', newId + 1);
    return true;
}

/* ── formato ── */
function fmtNum(n, dec) { return Number(n||0).toLocaleString('es-BO', { minimumFractionDigits:dec??0, maximumFractionDigits:dec??0 }); }
function fmtDate(iso)   { const d=new Date(iso); return d.toLocaleDateString('es-BO')+' '+d.toLocaleTimeString('es-BO',{hour:'2-digit',minute:'2-digit'}); }

/* ── sidebar / overlay ── */
function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

/* ── modales ── */
function openModal(id)  { document.getElementById(id).classList.add('active');    document.body.style.overflow='hidden'; }
function closeModal(id) { document.getElementById(id).classList.remove('active'); document.body.style.overflow=''; }

/* ── toast ── */
function showToast(msg, type) {
    type = type || 'success';
    const c = document.getElementById('toastContainer');
    if (!c) return;
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.innerHTML = '<span>' + msg + '</span>';
    c.appendChild(t);
    setTimeout(() => { t.style.opacity='0'; t.style.transition='opacity 0.3s'; setTimeout(()=>t.remove(),300); }, 3500);
}

/* ── búsqueda en tabla ── */
function filterTable(inputId, tableId) {
    const inp = document.getElementById(inputId);
    const tbl = document.getElementById(tableId);
    if (!inp || !tbl) return;
    inp.addEventListener('input', () => {
        const term = inp.value.toLowerCase();
        tbl.querySelectorAll('tbody tr').forEach(r => { r.style.display = r.textContent.toLowerCase().includes(term) ? '' : 'none'; });
    });
}

/* ── confirmación borrar ── */
function confirmDeleteProducto(id, name) {
    if (!confirm('¿Eliminar "' + name + '"?\nEsta acción no se puede deshacer.')) return;
    deleteProducto(id);
    showToast('Producto eliminado', 'warning');
    setTimeout(() => location.reload(), 400);
}
function confirmDeleteCategoria(id, name) {
    if (!confirm('¿Eliminar categoría "' + name + '"?\nLos productos de esta categoría quedarán sin categoría.')) return;
    deleteCategoria(id);
    showToast('Categoría eliminada', 'warning');
    setTimeout(() => location.reload(), 400);
}

/* ── badge de stock bajo en nav ── */
function updateNavBadge() {
    const bajo = getProductos().filter(p => p.stock <= p.stock_minimo).length;
    document.querySelectorAll('.nav-badge').forEach(b => { b.textContent = bajo; b.style.display = bajo > 0 ? '' : 'none'; });
    document.querySelectorAll('.bell-badge').forEach(b => { b.style.display = bajo > 0 ? '' : 'none'; });
}

/* ── init ── */
initData();

document.addEventListener('DOMContentLoaded', function () {
    // sidebar toggle
    const menuBtn = document.getElementById('menuToggle');
    const ovl     = document.getElementById('sidebarOverlay');
    if (menuBtn) menuBtn.addEventListener('click', openSidebar);
    if (ovl)     ovl.addEventListener('click', closeSidebar);

    // cerrar modal al click fuera
    document.querySelectorAll('.modal-overlay').forEach(o => {
        o.addEventListener('click', function(e) { if (e.target === o) closeModal(o.id); });
    });

    updateNavBadge();
});
