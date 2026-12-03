/* =============================================
   SAGER-PC COMPLETO + DASHBOARD AVANZADO
   CORBAN TECNOLOGÍAS
============================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =============================================
       CARGA INICIAL
    ============================================= */

    generarFiltros();

    ejecutarEliminacionProgramada();

    cargarDashboard();

    cargarServicios();

    cargarVentas();

    actualizarTotalesDashboard();

    /* =============================================
       PRODUCTOS
    ============================================= */

    if (document.getElementById("producto")) {

        cargarProductosSistema();

        document
            .getElementById("producto")
            .addEventListener("change", cargarPrecioProducto);
    }

    /* =============================================
       BOTONES
    ============================================= */

    const btnVenta = document.getElementById("btnVenta");
    const btnServicio = document.getElementById("btnServicio");

    if (btnVenta) {
        btnVenta.addEventListener("click", () => {
            procesarOperacion("VENTA");
        });
    }

    if (btnServicio) {
        btnServicio.addEventListener("click", () => {
            procesarOperacion("SERVICIO");
        });
    }

    /* =============================================
       FILTROS
    ============================================= */

    const filtroMes = document.getElementById("filtroMes");
    const filtroAnio = document.getElementById("filtroAnio");

    if (filtroMes) {
        filtroMes.addEventListener("change", refrescarDashboard);
    }

    if (filtroAnio) {
        filtroAnio.addEventListener("change", refrescarDashboard);
    }

    /* =============================================
       OCULTAR SUGERENCIAS AL HACER CLIC FUERA
    ============================================= */

    document.addEventListener("click", function (e) {
        const buscador = getElemento("buscar-prod");
        const lista = getElemento("lista-sugerencias");

        if (lista && buscador && e.target !== buscador && !lista.contains(e.target)) {
            lista.style.display = "none";
        }
    });

});

/* =============================================
   UTILIDADES
============================================= */

function getElemento(id) {
    return document.getElementById(id);
}

function getNumeroSeguro(id) {

    const el = getElemento(id);

    if (!el) return 0;

    let valor = el.value || "0";

    let num = parseFloat(valor);

    return isNaN(num) ? 0 : num;
}

/* =============================================
   GENERAR FILTROS
============================================= */

function generarFiltros() {

    const filtroMes = getElemento("filtroMes");
    const filtroAnio = getElemento("filtroAnio");

    if (!filtroMes || !filtroAnio) return;

    const meses = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre"
    ];

    filtroMes.innerHTML =
        `<option value="">Todos los meses</option>`;

    filtroAnio.innerHTML =
        `<option value="">Todos los años</option>`;

    meses.forEach((mes, index) => {

        filtroMes.innerHTML += `
            <option value="${index}">
                ${mes}
            </option>
        `;
    });

    for (let anio = 2025; anio <= 2035; anio++) {

        filtroAnio.innerHTML += `
            <option value="${anio}">
                ${anio}
            </option>
        `;
    }
}

/* =============================================
   TABS
============================================= */

function switchTab(event, tab) {

    document
        .querySelectorAll('.tab-btn')
        .forEach(btn => btn.classList.remove('active'));

    document
        .querySelectorAll('.report-section')
        .forEach(sec => sec.classList.remove('active'));

    event.currentTarget.classList.add('active');

    document
        .getElementById('sec-' + tab)
        .classList.add('active');
}

/* =============================================
   PROCESAR OPERACIÓN
============================================= */

function procesarOperacion(tipo) {

    const clienteEl = getElemento("cliente");

    const cliente =
        clienteEl
            ? clienteEl.value.trim() || "Público General"
            : "Público General";

    const selectHard = getElemento("hardware");
    const selectSoft = getElemento("software");
    const selectProd = getElemento("producto");

    const pHard = getNumeroSeguro("price-hard");
    const pSoft = getNumeroSeguro("price-soft");
    const pProd = getNumeroSeguro("price-prod");

    const cantInput =
        parseInt(getElemento("cantidad-prod")?.value);

    const cant =
        (!isNaN(cantInput) && cantInput > 0)
            ? cantInput
            : 0;

    let totalFinal = 0;

    let detallesHTML = "";

    let listaServicios = [];

    let nombreProducto = "";

    /* =============================================
       SERVICIOS
    ============================================= */

    if (selectHard && selectHard.value && pHard > 0) {

        const nombreH =
            selectHard.options[selectHard.selectedIndex].text;

        listaServicios.push(nombreH);

        detallesHTML += `
            <p>• ${nombreH} - $${pHard.toFixed(2)}</p>
        `;

        totalFinal += pHard;
    }

    if (selectSoft && selectSoft.value && pSoft > 0) {

        const nombreS =
            selectSoft.options[selectSoft.selectedIndex].text;

        listaServicios.push(nombreS);

        detallesHTML += `
            <p>• ${nombreS} - $${pSoft.toFixed(2)}</p>
        `;

        totalFinal += pSoft;
    }

    /* =============================================
       PRODUCTOS
    ============================================= */

    if (
        selectProd &&
        selectProd.value !== "" &&
        pProd > 0 &&
        cant > 0
    ) {

        nombreProducto =
            selectProd
                .options[selectProd.selectedIndex]
                .text
                .split('(')[0]
                .trim();

        let subtotalProd = pProd * cant;

        detallesHTML += `
            <p>
                • ${nombreProducto} x${cant}
                - $${subtotalProd.toFixed(2)}
            </p>
        `;

        totalFinal += subtotalProd;
    }

    if (totalFinal === 0) {

        alert("Selecciona al menos un servicio o producto.");

        return;
    }

    /* =============================================
       FECHA
    ============================================= */

    const ahora = new Date();

    const fechaTexto = ahora.toLocaleString();

    const timestamp = ahora.getTime();

    const mes = String(ahora.getMonth() + 1).padStart(2, '0');

    const anio = ahora.getFullYear();

    /* =============================================
       GUARDAR SERVICIOS
    ============================================= */

    if (listaServicios.length > 0) {

        const keyServicios =
            `historialServicios_${anio}_${mes}`;

        let historialServicios =
            JSON.parse(localStorage.getItem(keyServicios)) || [];

        historialServicios.push({

            fecha: fechaTexto,

            timestamp: timestamp,

            cliente: cliente,

            servicios: listaServicios.join(", "),

            total: pHard + pSoft,

            tecnico: "admin"
        });

        localStorage.setItem(
            keyServicios,
            JSON.stringify(historialServicios)
        );
    }

    /* =============================================
       GUARDAR VENTAS
    ============================================= */

    if (nombreProducto) {

        const keyVentas =
            `historialVentas_${anio}_${mes}`;

        let historialVentas =
            JSON.parse(localStorage.getItem(keyVentas)) || [];

        historialVentas.push({

            fecha: fechaTexto,

            timestamp: timestamp,

            cliente: cliente,

            producto: `${nombreProducto} x${cant}`,

            total: pProd * cant,

            tecnico: "admin"
        });

        localStorage.setItem(
            keyVentas,
            JSON.stringify(historialVentas)
        );
    }

    /* =============================================
       TICKET
    ============================================= */

    const ticket = getElemento("ticket");

    if (ticket) {

        getElemento("t-tipo").innerText = tipo;

        getElemento("t-cliente").innerText = cliente;

        getElemento("t-detalles").innerHTML = detallesHTML;

        getElemento("t-total").innerText =
            totalFinal.toFixed(2);

        ticket.style.display = "block";

        window.scrollTo(0, document.body.scrollHeight);
    }

    refrescarDashboard();
}

/* =============================================
   REFRESCAR DASHBOARD
============================================= */

function refrescarDashboard() {

    cargarServicios();

    cargarVentas();

    actualizarTotalesDashboard();
}

/* =============================================
   OBTENER HISTORIAL FILTRADO
============================================= */

function obtenerHistorial(tipo) {

    const filtroMes = getElemento("filtroMes")?.value;

    const filtroAnio = getElemento("filtroAnio")?.value;

    let datos = [];

    Object.keys(localStorage).forEach(key => {

        if (!key.startsWith(tipo)) return;

        const partes = key.split("_");

        const anio = partes[1];

        const mes = parseInt(partes[2]) - 1;

        if (
            filtroAnio &&
            filtroAnio !== anio
        ) return;

        if (
            filtroMes !== "" &&
            parseInt(filtroMes) !== mes
        ) return;

        const registros =
            JSON.parse(localStorage.getItem(key)) || [];

        datos = datos.concat(registros);
    });

    datos.sort((a, b) => b.timestamp - a.timestamp);

    return datos;
}

/* =============================================
   CARGAR SERVICIOS
============================================= */

function cargarServicios() {

    const historial =
        obtenerHistorial("historialServicios");

    const tabla = getElemento("tabla-servicios");

    const foot = getElemento("foot-servicios");

    if (!tabla || !foot) return;

    let sumaTotal = 0;

    if (historial.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="5">
                    No hay servicios registrados.
                </td>
            </tr>
        `;

        foot.innerHTML = "";

        return;
    }

    tabla.innerHTML = historial.map(s => {

        sumaTotal += parseFloat(s.total || 0);

        return `
            <tr>

                <td>${s.fecha}</td>

                <td>${s.cliente}</td>

                <td>${s.servicios}</td>

                <td style="
                    color:green;
                    font-weight:bold;
                ">
                    $${parseFloat(s.total).toFixed(2)}
                </td>

                <td>${s.tecnico || 'admin'}</td>

            </tr>
        `;
    }).join("");

    foot.innerHTML = `
        <tr class="fila-total">

            <td colspan="3"
                style="text-align:right;">

                TOTAL SERVICIOS:

            </td>

            <td class="monto-total">
                $${sumaTotal.toFixed(2)}
            </td>

            <td></td>

        </tr>
    `;
}

/* =============================================
   CARGAR VENTAS
============================================= */

function cargarVentas() {

    const ventas =
        obtenerHistorial("historialVentas");

    const tabla = getElemento("tabla-productos");

    const foot = getElemento("foot-productos");

    if (!tabla || !foot) return;

    let sumaTotal = 0;

    if (ventas.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="6">
                    No hay ventas registradas.
                </td>
            </tr>
        `;

        foot.innerHTML = "";

        return;
    }

    tabla.innerHTML = ventas.map(v => {

        let nombre = "";

        let cantidad = 1;

        if (v.producto) {

            const partes = v.producto.split(" x");

            nombre = partes[0];

            cantidad = parseInt(partes[1]) || 1;
        }

        const monto = parseFloat(v.total || 0);

        sumaTotal += monto;

        const precioUnitario =
            cantidad > 0
                ? monto / cantidad
                : monto;

        return `
            <tr>

                <td>${v.fecha}</td>

                <td>${nombre}</td>

                <td>${cantidad}</td>

                <td>
                    $${precioUnitario.toFixed(2)}
                </td>

                <td style="
                    color:green;
                    font-weight:bold;
                ">
                    $${monto.toFixed(2)}
                </td>

                <td>${v.tecnico || 'admin'}</td>

            </tr>
        `;
    }).join("");

    foot.innerHTML = `
        <tr class="fila-total">

            <td colspan="4"
                style="text-align:right;">

                TOTAL VENTAS:

            </td>

            <td class="monto-total">
                $${sumaTotal.toFixed(2)}
            </td>

            <td></td>

        </tr>
    `;
}

/* =============================================
   DASHBOARD
============================================= */

function actualizarTotalesDashboard() {

    const servicios =
        obtenerHistorial("historialServicios");

    const ventas =
        obtenerHistorial("historialVentas");

    let totalServicios = 0;

    let totalVentas = 0;

    servicios.forEach(s => {
        totalServicios += parseFloat(s.total || 0);
    });

    ventas.forEach(v => {
        totalVentas += parseFloat(v.total || 0);
    });

    const totalGeneral =
        totalServicios + totalVentas;

    const operaciones =
        servicios.length + ventas.length;

    const cardServicios = getElemento("cardServicios");
    const cardVentas = getElemento("cardVentas");
    const cardOperaciones = getElemento("cardOperaciones");
    const cardMes = getElemento("cardMes");
    const cardGeneral = getElemento("cardGeneral");

    if (cardServicios) {
        cardServicios.innerText =
            "$" + totalServicios.toFixed(2);
    }

    if (cardVentas) {
        cardVentas.innerText =
            "$" + totalVentas.toFixed(2);
    }

    if (cardOperaciones) {
        cardOperaciones.innerText = operaciones;
    }

    if (cardGeneral) {
        cardGeneral.innerText =
            "$" + totalGeneral.toFixed(2);
    }

    if (cardMes) {

        const filtroMes = getElemento("filtroMes")?.value;

        const filtroAnio = getElemento("filtroAnio")?.value;

        const meses = [
            "Enero",
            "Febrero",
            "Marzo",
            "Abril",
            "Mayo",
            "Junio",
            "Julio",
            "Agosto",
            "Septiembre",
            "Octubre",
            "Noviembre",
            "Diciembre"
        ];

        if (filtroMes !== "" && filtroAnio !== "") {

            cardMes.innerText =
                meses[parseInt(filtroMes)] +
                " " +
                filtroAnio;

        } else {

            cardMes.innerText =
                "General";
        }
    }
}

/* =============================================
   PROGRAMAR ELIMINACIÓN
============================================= */

function programarEliminacion() {

    const fecha =
        prompt(
            "Ingrese fecha de eliminación (AAAA-MM-DD)"
        );

    if (!fecha) return;

    localStorage.setItem(
        "fechaEliminacionProgramada",
        fecha
    );

    alert(
        "Eliminación programada correctamente."
    );
}

/* =============================================
   EJECUTAR ELIMINACIÓN
============================================= */

function ejecutarEliminacionProgramada() {

    const fechaProgramada =
        localStorage.getItem(
            "fechaEliminacionProgramada"
        );

    if (!fechaProgramada) return;

    const hoy = new Date();

    const fechaHoy =
        hoy.toISOString().split("T")[0];

    if (fechaHoy >= fechaProgramada) {

        Object.keys(localStorage).forEach(key => {

            if (
                key.startsWith("historialServicios_") ||
                key.startsWith("historialVentas_")
            ) {

                localStorage.removeItem(key);
            }
        });

        localStorage.removeItem(
            "fechaEliminacionProgramada"
        );
    }
}

/* =============================================
   PRODUCTOS Y BÚSQUEDA AUTOCOMPLETE (FLOTANTE)
============================================= */

function cargarProductosSistema() {

    const select = getElemento("producto");

    if (!select) return;

    const productos =
        JSON.parse(localStorage.getItem("productos")) || [];

    select.innerHTML =
        '<option value="">-- Seleccionar --</option>';

    productos.forEach((p, i) => {

        if (p.stock > 0) {

            select.innerHTML += `
                <option value="${i}">
                    ${p.nombre} (Stock: ${p.stock})
                </option>
            `;
        }
    });
}

function filtrarProductos() {

    const buscador = getElemento("buscar-prod");
    const lista = getElemento("lista-sugerencias");

    if (!buscador || !lista) return;

    const textoBusqueda = buscador.value.toLowerCase().trim();
    const productos = JSON.parse(localStorage.getItem("productos")) || [];

    if (textoBusqueda === "") {
        lista.style.display = "none";
        lista.innerHTML = "";
        return;
    }

    let coincidencias = [];

    productos.forEach((p, i) => {
        if (p.stock > 0 && p.nombre.toLowerCase().includes(textoBusqueda)) {
            coincidencias.push({ index: i, ...p });
        }
    });

    if (coincidencias.length === 0) {
        lista.innerHTML = `
            <div style="padding: 10px; color: #888; font-size: 14px;">
                No se encontraron productos coincidentes
            </div>
        `;
        lista.style.display = "block";
        return;
    }

    lista.innerHTML = coincidencias.map(item => `
        <div 
            onclick="seleccionarProductoDesdeLista(${item.index}, '${item.nombre.replace(/'/g, "\\'")}', ${item.precio})"
            style="
                padding: 10px 12px;
                cursor: pointer;
                border-bottom: 1px solid #f0f0f0;
                display: flex;
                justify-content: space-between;
                align-items: center;
                transition: background 0.2s;
            "
            onmouseover="this.style.background='#f8fafc'"
            onmouseout="this.style.background='white'"
        >
            <div style="text-align: left;">
                <span style="font-weight: 500; color: #1e293b;">🔍 ${item.nombre}</span>
                <small style="color: #64748b; display: block; font-size: 12px;">Stock: ${item.stock}</small>
            </div>
            <span style="font-weight: bold; color: #02722b;">$${parseFloat(item.precio).toFixed(2)}</span>
        </div>
    `).join("");

    lista.style.display = "block";
}

function seleccionarProductoDesdeLista(index, nombre, precio) {

    const select = getElemento("producto");
    const buscador = getElemento("buscar-prod");
    const priceInput = getElemento("price-prod");
    const lista = getElemento("lista-sugerencias");

    if (select) select.value = index;
    if (buscador) buscador.value = nombre;
    if (priceInput) priceInput.value = precio;
    if (lista) lista.style.display = "none";
}

function cargarPrecioProducto() {

    const productos =
        JSON.parse(localStorage.getItem("productos")) || [];

    const idx = getElemento("producto")?.value;

    if (idx !== "" && idx !== null && idx !== undefined) {

        getElemento("price-prod").value =
            productos[idx].precio;
    } else {

        getElemento("price-prod").value = "";
    }
}

/* =============================================
   VENTANA CENTRADA
============================================= */

function abrirVentana(url) {

    const ancho = 1100;

    const alto = 750;

    const x =
        (window.screen.width / 2) - (ancho / 2);

    const y =
        (window.screen.height / 2) - (alto / 2);

    window.open(
        url,
        "_blank",
        `width=${ancho},
        height=${alto},
        left=${x},
        top=${y},
        scrollbars=yes`
    );
}

/* =============================================
   SESIÓN
============================================= */

function cerrarSesion() {

    localStorage.removeItem("usuarioActivo");

    window.location.href = "login.html";
}

/* =============================================
   IMPRESIÓN
============================================= */

function imprimirTicket() {

    window.print();
}

function cargarDashboard() {
    refrescarDashboard();
}