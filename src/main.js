
/* =========================================
   MICONTROL - VERSION 2
   Administración y estadísticas
   ========================================= */

import './style.css';

// =========================================
// 1. CONFIGURACIÓN Y ALMACENAMIENTO
// =========================================

const STORAGE_KEY = 'micontrol_movimientos';

const formatoMoneda = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
});

// Recuperamos los movimientos guardados.
let movimientos = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || '[]'
);

// Pantalla que se encuentra activa.
let pantallaActual = 'inicio';

// Filtros de búsqueda.
let filtroTexto = '';
let filtroTipo = 'todos';

// Guardamos los cambios en localStorage.
function guardarDatos() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(movimientos)
    );
}

// =========================================
// 2. ELEMENTO PRINCIPAL Y SEGURIDAD
// =========================================

const app = document.querySelector('#app');

// Evitamos que los textos escritos por el usuario
// se interpreten como código HTML.
function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

// =========================================
// 3. CÁLCULOS FINANCIEROS
// =========================================

function calcularIngresos() {
    return movimientos
        .filter(m => m.tipo === 'ingreso')
        .reduce((total, m) => total + m.monto, 0);
}

function calcularGastos() {
    return movimientos
        .filter(m => m.tipo === 'gasto')
        .reduce((total, m) => total + m.monto, 0);
}

function calcularSaldo() {
    return calcularIngresos() - calcularGastos();
}

// =========================================
// 4. CATEGORÍAS E ICONOS
// =========================================

function obtenerIcono(categoria) {

    const iconos = {
        Alimentación: '🍔',
        Transporte: '🚗',
        Vivienda: '🏠',
        Salud: '💊',
        Educación: '📚',
        Entretenimiento: '🎮',
        Salario: '💼',
        Ventas: '🛍️',
        Otros: '📌'
    };

    return iconos[categoria] || '📌';
}

// =========================================
// 5. GENERAR UNA TARJETA DE MOVIMIENTO
// =========================================

function crearTarjetaMovimiento(movimiento, mostrarAcciones = false) {

    const esIngreso = movimiento.tipo === 'ingreso';

    const signo = esIngreso ? '+' : '-';

    const clase = esIngreso
        ? 'income-text'
        : 'expense-text';

    return `
        <article class="transaction-item">

            <div class="transaction-info">

                <div class="transaction-icon">
                    ${obtenerIcono(movimiento.categoria)}
                </div>

                <div>
                    <h4>${escaparHTML(movimiento.descripcion)}</h4>

                    <p>
                        ${escaparHTML(movimiento.categoria)}
                        · ${escaparHTML(movimiento.fecha)}
                    </p>
                </div>

            </div>

            <div>
                <span class="transaction-amount ${clase}">
                    ${signo}${formatoMoneda.format(movimiento.monto)}
                </span>

                ${
                    mostrarAcciones
                    ? `
                        <div class="transaction-actions">

                            <button
                                class="action-button"
                                data-action="editar"
                                data-id="${escaparHTML(movimiento.id)}">
                                Editar
                            </button>

                            <button
                                class="action-button delete-button"
                                data-action="eliminar"
                                data-id="${escaparHTML(movimiento.id)}">
                                Eliminar
                            </button>

                        </div>
                    `
                    : ''
                }
            </div>

        </article>
    `;
}

// =========================================
// 6. ENCABEZADO DE LA APLICACIÓN
// =========================================

function crearEncabezado() {

    return `
        <header class="header">

            <div class="brand">

                <div class="brand-icon">▣</div>

                <div>
                    <h1>MiControl</h1>
                    <p>Tus finanzas, bajo control.</p>
                </div>

            </div>

            <div class="header-date">
                ${new Date().toLocaleDateString('es-MX', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                })}
            </div>

        </header>
    `;
}

// =========================================
// 7. PANTALLA DE INICIO
// =========================================

function mostrarInicio() {

    const ingresos = calcularIngresos();
    const gastos = calcularGastos();
    const saldo = calcularSaldo();

    const recientes = [...movimientos]
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
        .slice(0, 5);

    app.innerHTML = `

        <main class="app-container">

            ${crearEncabezado()}

            <section class="section-heading">
                <div>
                    <h2>Resumen financiero</h2>
                    <p>Consulta el estado de tus finanzas.</p>
                </div>

                <button class="primary-button" id="btnNuevo">
                    + Nuevo
                </button>
            </section>

            <section class="balance-card">

                <p class="balance-label">Saldo disponible</p>

                <h2 class="balance-amount">
                    ${formatoMoneda.format(saldo)}
                </h2>

                <div class="balance-footer">

                    <div>
                        <span>Ingresos totales</span>
                        <strong class="income-text">
                            ${formatoMoneda.format(ingresos)}
                        </strong>
                    </div>

                    <div>
                        <span>Gastos totales</span>
                        <strong class="expense-text">
                            ${formatoMoneda.format(gastos)}
                        </strong>
                    </div>

                </div>

            </section>

            <section class="summary-grid">

                <article class="summary-card">
                    <div class="summary-top">
                        <p>Ingresos</p>
                        <div class="summary-icon income-icon">↗</div>
                    </div>

                    <h3 class="income-text">
                        ${formatoMoneda.format(ingresos)}
                    </h3>
                </article>

                <article class="summary-card">
                    <div class="summary-top">
                        <p>Gastos</p>
                        <div class="summary-icon expense-icon">↘</div>
                    </div>

                    <h3 class="expense-text">
                        ${formatoMoneda.format(gastos)}
                    </h3>
                </article>

            </section>

            <section class="transactions-section">

                <div class="section-heading">
                    <div>
                        <h2>Movimientos recientes</h2>
                        <p>Últimas operaciones registradas.</p>
                    </div>

                    <button class="secondary-button" id="btnVerTodos">
                        Ver todos
                    </button>
                </div>

                <div class="transaction-list">

                    ${
                        recientes.length
                        ? recientes.map(m => crearTarjetaMovimiento(m)).join('')
                        : `
                            <div class="empty-state">
                                Todavía no tienes movimientos.
                                <br><br>
                                Registra tu primer ingreso o gasto.
                            </div>
                        `
                    }

                </div>

            </section>

        </main>
    `;

    document.querySelector('#btnNuevo')
        .addEventListener('click', () => mostrarFormulario());

    document.querySelector('#btnVerTodos')
        .addEventListener('click', () => cambiarPantalla('movimientos'));
}

// =========================================
// 8. FORMULARIO PARA CREAR Y EDITAR
// =========================================

// Si recibimos un movimiento, el formulario
// se utilizará para editarlo.
// Si no recibimos nada, será un registro nuevo.

function mostrarFormulario(id = null) {

    const movimientoEditar = movimientos.find(m => m.id === id);

    const editando = Boolean(movimientoEditar);

    const hoy = new Date();

    const fechaActual = [
        hoy.getFullYear(),
        String(hoy.getMonth() + 1).padStart(2, '0'),
        String(hoy.getDate()).padStart(2, '0')
    ].join('-');

    const categorias = [
        'Alimentación',
        'Transporte',
        'Vivienda',
        'Salud',
        'Educación',
        'Entretenimiento',
        'Salario',
        'Ventas',
        'Otros'
    ];

    const categoriasHTML = categorias.map(categoria => `
        <option value="${categoria}"
            ${movimientoEditar?.categoria === categoria ? 'selected' : ''}>
            ${categoria}
        </option>
    `).join('');

    const modal = document.createElement('div');

    modal.className = 'modal-overlay';

    modal.innerHTML = `

        <section class="modal">

            <div class="modal-header">

                <div>
                    <h2>${editando ? 'Editar movimiento' : 'Nuevo movimiento'}</h2>
                    <p style="color: #94a3b8; margin-top: 6px;">
                        ${editando ? 'Modifica los datos registrados.' : 'Registra una operación financiera.'}
                    </p>
                </div>

                <button class="close-button" id="btnCerrar"
                        aria-label="Cerrar formulario">
                    ×
                </button>

            </div>

            <form id="formMovimiento">

                <div class="form-group">
                    <label for="tipo">Tipo de movimiento</label>

                    <select id="tipo" required>
                        <option value="ingreso"
                            ${movimientoEditar?.tipo === 'ingreso' ? 'selected' : ''}>
                            Ingreso
                        </option>

                        <option value="gasto"
                            ${movimientoEditar?.tipo === 'gasto' ? 'selected' : ''}>
                            Gasto
                        </option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="descripcion">Descripción</label>

                    <input
                        type="text"
                        id="descripcion"
                        maxlength="60"
                        placeholder="Ej. Compra de alimentos"
                        value="${escaparHTML(movimientoEditar?.descripcion || '')}"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="monto">Cantidad en pesos</label>

                    <input
                        type="number"
                        id="monto"
                        min="0.01"
                        max="999999999"
                        step="0.01"
                        placeholder="Ej. 250.00"
                        value="${movimientoEditar?.monto ?? ''}"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="categoria">Categoría</label>

                    <select id="categoria" required>
                        ${categoriasHTML}
                    </select>
                </div>

                <div class="form-group">
                    <label for="fecha">Fecha</label>

                    <input
                        type="date"
                        id="fecha"
                        value="${movimientoEditar?.fecha || fechaActual}"
                        required
                    >
                </div>

                <div class="form-actions">

                    <button type="button"
                            class="secondary-button"
                            id="btnCancelar">
                        Cancelar
                    </button>

                    <button type="submit"
                            class="primary-button">
                        ${editando ? 'Guardar cambios' : 'Registrar'}
                    </button>

                </div>

            </form>

        </section>
    `;

    document.body.appendChild(modal);

    modal.querySelector('#btnCerrar')
        .addEventListener('click', () => modal.remove());

    modal.querySelector('#btnCancelar')
        .addEventListener('click', () => modal.remove());

    modal.addEventListener('click', event => {
        if (event.target === modal) {
            modal.remove();
        }
    });

    modal.querySelector('#formMovimiento')
        .addEventListener('submit', event => {

            event.preventDefault();

            const tipo = modal.querySelector('#tipo').value;

            const descripcion = modal
                .querySelector('#descripcion').value.trim();

            const monto = Number(
                modal.querySelector('#monto').value
            );

            const categoria = modal
                .querySelector('#categoria').value;

            const fecha = modal.querySelector('#fecha').value;

            // Validamos los campos antes de guardar.
            if (
                !descripcion ||
                !Number.isFinite(monto) ||
                monto <= 0 ||
                monto > 999999999 ||
                !fecha
            ) {
                alert('Verifica los datos del formulario.');
                return;
            }

            if (fecha > fechaActual) {
                alert('La fecha no puede ser posterior al día de hoy.');
                return;
            }

            if (editando) {

                // Actualizamos el movimiento existente.
                const indice = movimientos.findIndex(m => m.id === id);

                if (indice !== -1) {

                    movimientos[indice] = {
                        ...movimientos[indice],
                        tipo,
                        descripcion,
                        monto,
                        categoria,
                        fecha
                    };
                }

            } else {

                // Creamos un nuevo movimiento.
                movimientos.push({
                    id: crypto.randomUUID(),
                    tipo,
                    descripcion,
                    monto,
                    categoria,
                    fecha
                });
            }

            guardarDatos();

            modal.remove();

            renderizarAplicacion();

            mostrarMensaje(
                editando
                ? 'Movimiento actualizado correctamente.'
                : 'Movimiento registrado correctamente.'
            );
        });
}

// =========================================
// 9. ELIMINAR MOVIMIENTOS
// =========================================

function eliminarMovimiento(id) {

    const movimiento = movimientos.find(m => m.id === id);

    if (!movimiento) return;

    // Pedimos confirmación antes de eliminar.
    const confirmar = confirm(
        `¿Deseas eliminar el movimiento "${movimiento.descripcion}"?`
    );

    if (!confirmar) return;

    // Conservamos todos los movimientos excepto el seleccionado.
    movimientos = movimientos.filter(m => m.id !== id);

    guardarDatos();

    renderizarAplicacion();

    mostrarMensaje('Movimiento eliminado correctamente.');
}

// =========================================
// 10. PANTALLA DE MOVIMIENTOS Y FILTROS
// =========================================

function mostrarMovimientos() {

    app.innerHTML = `

        <main class="app-container">

            ${crearEncabezado()}

            <section class="section-heading">

                <div>
                    <h2>Mis movimientos</h2>
                    <p>Administra tus ingresos y gastos.</p>
                </div>

                <button class="primary-button" id="btnNuevo">
                    + Nuevo
                </button>

            </section>

            <div class="filters-container">

                <input
                    type="search"
                    id="buscarMovimiento"
                    placeholder="Buscar por descripción..."
                    aria-label="Buscar movimiento"
                >

                <select id="filtroTipo" aria-label="Filtrar por tipo">
                    <option value="todos">Todos los movimientos</option>
                    <option value="ingreso">Solo ingresos</option>
                    <option value="gasto">Solo gastos</option>
                </select>

            </div>

            <section class="transactions-section">

                <div class="transaction-list" id="listaCompleta">
                </div>

            </section>

        </main>
    `;

    document.querySelector('#btnNuevo')
        .addEventListener('click', () => mostrarFormulario());

    const buscador = document.querySelector('#buscarMovimiento');
    const filtro = document.querySelector('#filtroTipo');

    buscador.value = filtroTexto;
    filtro.value = filtroTipo;

    // Actualizamos los resultados al escribir.
    buscador.addEventListener('input', () => {
        filtroTexto = buscador.value;
        actualizarLista();
    });

    filtro.addEventListener('change', () => {
        filtroTipo = filtro.value;
        actualizarLista();
    });

    // Delegamos los eventos de editar y eliminar.
    document.querySelector('#listaCompleta')
        .addEventListener('click', event => {

            const boton = event.target.closest('[data-action]');

            if (!boton) return;

            const id = boton.dataset.id;

            if (boton.dataset.action === 'editar') {
                mostrarFormulario(id);
            }

            if (boton.dataset.action === 'eliminar') {
                eliminarMovimiento(id);
            }
        });

    actualizarLista();
}

// Generamos la lista según los filtros seleccionados.
function actualizarLista() {

    const contenedor = document.querySelector('#listaCompleta');

    if (!contenedor) return;

    const texto = filtroTexto.toLowerCase();

    const filtrados = movimientos
        .filter(m => {

            const coincideTexto = m.descripcion
                .toLowerCase()
                .includes(texto);

            const coincideTipo =
                filtroTipo === 'todos' || m.tipo === filtroTipo;

            return coincideTexto && coincideTipo;
        })
        .sort((a, b) => b.fecha.localeCompare(a.fecha));

    contenedor.innerHTML = filtrados.length
        ? filtrados.map(m => crearTarjetaMovimiento(m, true)).join('')
        : `
            <div class="empty-state">
                No se encontraron movimientos.
            </div>
        `;
}

// =========================================
// 11. PANTALLA DE ESTADÍSTICAS
// =========================================

function mostrarEstadisticas() {

    const ingresos = calcularIngresos();
    const gastos = calcularGastos();
    const saldo = calcularSaldo();

    // Evitamos dividir entre cero.
    const maximo = Math.max(ingresos, gastos, 1);

    const porcentajeIngresos = (ingresos / maximo) * 100;
    const porcentajeGastos = (gastos / maximo) * 100;

    // Sumamos los gastos de cada categoría.
    const gastosPorCategoria = {};

    movimientos
        .filter(m => m.tipo === 'gasto')
        .forEach(m => {

            gastosPorCategoria[m.categoria] =
                (gastosPorCategoria[m.categoria] || 0) + m.monto;
        });

    const categorias = Object.entries(gastosPorCategoria)
        .sort((a, b) => b[1] - a[1]);

    const totalGastos = gastos;

    app.innerHTML = `

        <main class="app-container">

            ${crearEncabezado()}

            <section class="section-heading">
                <div>
                    <h2>Estadísticas</h2>
                    <p>Analiza el comportamiento de tus finanzas.</p>
                </div>
            </section>

            <section class="stats-grid">

                <article class="stats-card">
                    <p>Ingresos</p>
                    <h3 class="income-text">
                        ${formatoMoneda.format(ingresos)}
                    </h3>
                </article>

                <article class="stats-card">
                    <p>Gastos</p>
                    <h3 class="expense-text">
                        ${formatoMoneda.format(gastos)}
                    </h3>
                </article>

                <article class="stats-card">
                    <p>Saldo</p>
                    <h3>${formatoMoneda.format(saldo)}</h3>
                </article>

                <article class="stats-card">
                    <p>Movimientos</p>
                    <h3>${movimientos.length}</h3>
                </article>

            </section>

            <section class="chart-container">

                <h3>Ingresos vs. gastos</h3>

                <p style="color: #94a3b8; font-size: 12px; margin-top: 7px;">
                    Comparación de todos los movimientos registrados.
                </p>

                <div class="chart-bars">

                    <div class="chart-column">

                        <span class="chart-value">
                            ${formatoMoneda.format(ingresos)}
                        </span>

                        <div class="chart-bar income"
                             style="height: ${porcentajeIngresos}%">
                        </div>

                        <span class="chart-label">Ingresos</span>

                    </div>

                    <div class="chart-column">

                        <span class="chart-value">
                            ${formatoMoneda.format(gastos)}
                        </span>

                        <div class="chart-bar expense"
                             style="height: ${porcentajeGastos}%">
                        </div>

                        <span class="chart-label">Gastos</span>

                    </div>

                </div>

            </section>

            <section class="chart-container">

                <h3>Gastos por categoría</h3>

                ${
                    categorias.length
                    ? categorias.map(([categoria, monto]) => {

                        const porcentaje = totalGastos > 0
                            ? (monto / totalGastos) * 100
                            : 0;

                        return `

                            <div class="category-row">

                                <div class="category-info">

                                    <span>
                                        ${obtenerIcono(categoria)}
                                        ${escaparHTML(categoria)}
                                    </span>

                                    <strong>
                                        ${formatoMoneda.format(monto)}
                                    </strong>

                                </div>

                                <div class="category-track">

                                    <div class="category-progress"
                                         style="width: ${porcentaje}%">
                                    </div>

                                </div>

                            </div>

                        `;
                    }).join('')
                    : `
                        <div class="empty-state">
                            Todavía no hay gastos para analizar.
                        </div>
                    `
                }

            </section>

        </main>
    `;
}

// =========================================
// 12. PANTALLA DE CONFIGURACIÓN
// =========================================

function mostrarConfiguracion() {

    app.innerHTML = `

        <main class="app-container">

            ${crearEncabezado()}

            <section class="section-heading">
                <div>
                    <h2>Configuración</h2>
                    <p>Información general de MiControl.</p>
                </div>
            </section>

            <section class="settings-card">

                <h3>Información de la aplicación</h3>

                <p>
                    MiControl es una aplicación de administración
                    financiera personal que permite registrar
                    ingresos, gastos y consultar estadísticas.
                </p>

            </section>

            <section class="settings-card">

                <h3>Almacenamiento</h3>

                <p>
                    Los movimientos se almacenan actualmente
                    en el navegador mediante localStorage.
                </p>

                <p>
                    Total de registros: ${movimientos.length}
                </p>

            </section>

            <section class="settings-card">

                <h3>Versión</h3>

                <p>MiControl 2.0 - Proyecto académico.</p>

            </section>

        </main>
    `;
}

// =========================================
// 13. NAVEGACIÓN INFERIOR
// =========================================

function actualizarNavegacion() {

    const anterior = document.querySelector('.bottom-nav');

    if (anterior) anterior.remove();

    const navegacion = document.createElement('nav');

    navegacion.className = 'bottom-nav';

    const opciones = [
        { id: 'inicio', icono: '⌂', nombre: 'Inicio' },
        { id: 'movimientos', icono: '⇄', nombre: 'Movimientos' },
        { id: 'nuevo', icono: '＋', nombre: 'Agregar' },
        { id: 'estadisticas', icono: '▥', nombre: 'Estadísticas' },
        { id: 'configuracion', icono: '⚙', nombre: 'Ajustes' }
    ];

    navegacion.innerHTML = opciones.map(opcion => `

        <button
            class="nav-button ${
                pantallaActual === opcion.id ? 'active' : ''
            }"
            data-pantalla="${opcion.id}">

            <span>${opcion.icono}</span>
            ${opcion.nombre}

        </button>

    `).join('');

    document.body.appendChild(navegacion);

    navegacion.querySelectorAll('[data-pantalla]')
        .forEach(boton => {

            boton.addEventListener('click', () => {

                const destino = boton.dataset.pantalla;

                if (destino === 'nuevo') {
                    mostrarFormulario();
                } else {
                    cambiarPantalla(destino);
                }
            });
        });
}

// =========================================
// 14. CAMBIAR ENTRE PANTALLAS
// =========================================

function cambiarPantalla(pantalla) {

    pantallaActual = pantalla;

    renderizarAplicacion();
}

function renderizarAplicacion() {

    switch (pantallaActual) {

        case 'movimientos':
            mostrarMovimientos();
            break;

        case 'estadisticas':
            mostrarEstadisticas();
            break;

        case 'configuracion':
            mostrarConfiguracion();
            break;

        default:
            pantallaActual = 'inicio';
            mostrarInicio();
    }

    actualizarNavegacion();
}

// =========================================
// 15. MENSAJES DE CONFIRMACIÓN
// =========================================

function mostrarMensaje(mensaje) {

    const anterior = document.querySelector('.toast');

    if (anterior) anterior.remove();

    const toast = document.createElement('div');

    toast.className = 'toast';
    toast.textContent = mensaje;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

// =========================================
// 16. INICIAR MICONTROL
// =========================================

renderizarAplicacion();