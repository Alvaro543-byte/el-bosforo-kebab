const botonMenu = document.getElementById("botonMenu");
const seccionCarta = document.getElementById("carta");

const botonNavegacion =
    document.getElementById("botonNavegacion");

const enlacesNavegacion =
    document.getElementById("enlacesNavegacion");

const enlaces =
    enlacesNavegacion.querySelectorAll("a");

const estadoLocal =
    document.getElementById("estadoLocal");

const botonesPreguntas =
    document.querySelectorAll(".boton-pregunta");

const listaPedido =
    document.getElementById("listaPedido");

const pedidoVacio =
    document.getElementById("pedidoVacio");

const contenidoPedido =
    document.getElementById("contenidoPedido");

const contadorPedido =
    document.getElementById("contadorPedido");

const totalPedido =
    document.getElementById("totalPedido");

const copiarPedido =
    document.getElementById("copiarPedido");

const vaciarPedido =
    document.getElementById("vaciarPedido");

const mensajePedido =
    document.getElementById("mensajePedido");

const pedido = new Map();

const avisoCookies =
    document.getElementById("avisoCookies");

const modalCookies =
    document.getElementById("modalCookies");

const modalLegal =
    document.getElementById("modalLegal");

const permitirMapas =
    document.getElementById("permitirMapas");

const mapaGoogle =
    document.getElementById("mapaGoogle");

const mapaBloqueado =
    document.getElementById("mapaBloqueado");

// BAJAR HASTA LA CARTA
botonMenu.addEventListener("click", function () {
    seccionCarta.scrollIntoView({
        behavior: "smooth"
    });
});


// ABRIR Y CERRAR EL MENÚ MÓVIL
botonNavegacion.addEventListener("click", function () {
    enlacesNavegacion.classList.toggle("abierto");
    botonNavegacion.classList.toggle("activo");

    const menuAbierto =
        enlacesNavegacion.classList.contains("abierto");

    botonNavegacion.setAttribute(
        "aria-expanded",
        menuAbierto
    );
});


// CERRAR EL MENÚ AL PULSAR UN ENLACE
enlaces.forEach(function (enlace) {
    enlace.addEventListener("click", function () {
        enlacesNavegacion.classList.remove("abierto");
        botonNavegacion.classList.remove("activo");

        botonNavegacion.setAttribute(
            "aria-expanded",
            "false"
        );
    });
});


// ESTADO ABIERTO O CERRADO
function actualizarEstadoLocal() {
    const ahora = new Date();

    const hora = ahora.getHours();
    const minutos = ahora.getMinutes();

    const minutosActuales =
        hora * 60 + minutos;

    const apertura =
        13 * 60;

    const cierre =
        1 * 60;

    const estaAbierto =
        minutosActuales >= apertura ||
        minutosActuales < cierre;

    if (estaAbierto) {
        estadoLocal.textContent =
            "● Abierto ahora · Cerramos a la 01:00";

        estadoLocal.classList.add("abierto");
        estadoLocal.classList.remove("cerrado");
    } else {
        estadoLocal.textContent =
            "● Cerrado ahora · Abrimos a las 13:00";

        estadoLocal.classList.add("cerrado");
        estadoLocal.classList.remove("abierto");
    }
}


actualizarEstadoLocal();


// ACTUALIZAR EL ESTADO CADA MINUTO
setInterval(
    actualizarEstadoLocal,
    60000
);


// CALCULADORA DE PEDIDO
function convertirPrecio(texto) {
    return Number(
        texto
            .replace("€", "")
            .replace(",", ".")
            .trim()
    );
}


function formatearPrecio(precio) {
    return precio.toLocaleString("es-ES", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " €";
}


function guardarPedido() {
    try {
        localStorage.setItem(
            "pedidoBosforo",
            JSON.stringify(Array.from(pedido.values()))
        );
    } catch (error) {
        // La calculadora sigue funcionando aunque el navegador no guarde datos.
    }
}


function crearBotonCantidad(simbolo, accion, producto) {
    const boton = document.createElement("button");

    boton.type = "button";
    boton.textContent = simbolo;
    boton.dataset.accion = accion;
    boton.dataset.producto = producto.id;
    boton.setAttribute(
        "aria-label",
        accion === "sumar"
            ? "Añadir otro " + producto.nombre
            : "Quitar un " + producto.nombre
    );

    return boton;
}


function renderizarPedido() {
    listaPedido.replaceChildren();

    let cantidadTotal = 0;
    let precioTotal = 0;

    pedido.forEach(function (producto) {
        cantidadTotal += producto.cantidad;
        precioTotal += producto.precio * producto.cantidad;

        const linea = document.createElement("li");
        linea.className = "linea-pedido";

        const nombre = document.createElement("div");
        nombre.className = "nombre-linea";
        nombre.textContent = producto.nombre;

        if (producto.variante) {
            const variante = document.createElement("span");
            variante.className = "variante-linea";
            variante.textContent = producto.variante;
            nombre.appendChild(variante);
        }

        const cantidad = document.createElement("div");
        cantidad.className = "cantidad-linea";
        cantidad.appendChild(
            crearBotonCantidad("−", "restar", producto)
        );

        const numero = document.createElement("strong");
        numero.textContent = producto.cantidad;
        cantidad.appendChild(numero);
        cantidad.appendChild(
            crearBotonCantidad("+", "sumar", producto)
        );

        const subtotal = document.createElement("span");
        subtotal.className = "subtotal-linea";
        subtotal.textContent = formatearPrecio(
            producto.precio * producto.cantidad
        );

        linea.append(nombre, cantidad, subtotal);
        listaPedido.appendChild(linea);
    });

    const hayProductos = cantidadTotal > 0;

    pedidoVacio.hidden = hayProductos;
    contenidoPedido.hidden = !hayProductos;
    contadorPedido.textContent =
        cantidadTotal +
        (cantidadTotal === 1 ? " producto" : " productos");
    totalPedido.textContent = formatearPrecio(precioTotal);

    guardarPedido();
}


function agregarProducto(nombre, variante, precio, boton) {
    const id = nombre + "|" + variante;
    const productoGuardado = pedido.get(id);

    if (productoGuardado) {
        productoGuardado.cantidad++;
    } else {
        pedido.set(id, {
            id: id,
            nombre: nombre,
            variante: variante,
            precio: precio,
            cantidad: 1
        });
    }

    renderizarPedido();

    const textoAnterior = boton.textContent;
    boton.textContent = "Añadido ✓";

    setTimeout(function () {
        boton.textContent = textoAnterior;
    }, 800);
}


function prepararBotonesDeCarta() {
    document.querySelectorAll(".producto").forEach(function (tarjeta) {
        const nombre = tarjeta.querySelector("h4").textContent.trim();
        const opciones = tarjeta.querySelectorAll(".precios span");

        if (opciones.length > 0) {
            opciones.forEach(function (opcion) {
                const precioTexto = opcion.querySelector("strong").textContent;
                const variante = opcion.firstChild.textContent.trim();
                const boton = document.createElement("button");

                boton.type = "button";
                boton.className = "boton-agregar";
                boton.textContent = "Añadir";
                boton.setAttribute(
                    "aria-label",
                    "Añadir " + nombre + " " + variante
                );

                boton.addEventListener("click", function () {
                    agregarProducto(
                        nombre,
                        variante,
                        convertirPrecio(precioTexto),
                        boton
                    );
                });

                opcion.appendChild(boton);
            });
        } else {
            const precioUnico = tarjeta.querySelector(".precio-unico");

            if (!precioUnico) {
                return;
            }

            const precioTexto = precioUnico.textContent.trim();
            const boton = document.createElement("button");

            boton.type = "button";
            boton.className = "boton-agregar";
            boton.textContent = "Añadir";
            boton.setAttribute("aria-label", "Añadir " + nombre);

            boton.addEventListener("click", function () {
                agregarProducto(
                    nombre,
                    "",
                    convertirPrecio(precioTexto),
                    boton
                );
            });

            precioUnico.appendChild(boton);
        }
    });
}


function cargarPedidoGuardado() {
    try {
        const productosGuardados = JSON.parse(
            localStorage.getItem("pedidoBosforo") || "[]"
        );

        productosGuardados.forEach(function (producto) {
            if (
                producto.id &&
                producto.nombre &&
                Number.isFinite(producto.precio) &&
                Number.isInteger(producto.cantidad) &&
                producto.cantidad > 0
            ) {
                pedido.set(producto.id, producto);
            }
        });
    } catch (error) {
        localStorage.removeItem("pedidoBosforo");
    }
}


listaPedido.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
        return;
    }

    const producto = pedido.get(boton.dataset.producto);

    if (boton.dataset.accion === "sumar") {
        producto.cantidad++;
    } else {
        producto.cantidad--;

        if (producto.cantidad === 0) {
            pedido.delete(producto.id);
        }
    }

    mensajePedido.textContent = "";
    renderizarPedido();
});


vaciarPedido.addEventListener("click", function () {
    pedido.clear();
    mensajePedido.textContent = "";
    renderizarPedido();
});


copiarPedido.addEventListener("click", function () {
    const lineas = ["Pedido para El Bósforo:"];
    let total = 0;

    pedido.forEach(function (producto) {
        const detalle = producto.variante
            ? " (" + producto.variante + ")"
            : "";

        lineas.push(
            producto.cantidad + " × " + producto.nombre + detalle +
            " — " + formatearPrecio(producto.precio * producto.cantidad)
        );

        total += producto.precio * producto.cantidad;
    });

    lineas.push("Total orientativo: " + formatearPrecio(total));

    navigator.clipboard.writeText(lineas.join("\n"))
        .then(function () {
            mensajePedido.textContent =
                "Resumen copiado. Ya puedes pegarlo donde quieras.";
        })
        .catch(function () {
            mensajePedido.textContent =
                "No se pudo copiar automáticamente en este navegador.";
        });
});


prepararBotonesDeCarta();
cargarPedidoGuardado();
renderizarPedido();


// PRIVACIDAD, COOKIES Y CONTENIDO EXTERNO
const DURACION_CONSENTIMIENTO =
    1000 * 60 * 60 * 24 * 730;


function leerConsentimiento() {
    try {
        const consentimiento = JSON.parse(
            localStorage.getItem("consentimientoBosforo")
        );

        if (
            !consentimiento ||
            typeof consentimiento.mapas !== "boolean" ||
            Date.now() - consentimiento.fecha > DURACION_CONSENTIMIENTO
        ) {
            return null;
        }

        return consentimiento;
    } catch (error) {
        return null;
    }
}


function aplicarPreferenciaMapa(permitido) {
    permitirMapas.checked = permitido;

    if (permitido) {
        if (!mapaGoogle.src) {
            mapaGoogle.src = mapaGoogle.dataset.src;
        }

        mapaGoogle.hidden = false;
        mapaBloqueado.hidden = true;
    } else {
        mapaGoogle.removeAttribute("src");
        mapaGoogle.hidden = true;
        mapaBloqueado.hidden = false;
    }
}


function guardarConsentimiento(mapasPermitidos) {
    localStorage.setItem(
        "consentimientoBosforo",
        JSON.stringify({
            mapas: mapasPermitidos,
            fecha: Date.now()
        })
    );

    aplicarPreferenciaMapa(mapasPermitidos);
    avisoCookies.hidden = true;
    document.body.classList.remove("aviso-cookies-visible");
}


function abrirConfiguracionCookies() {
    const consentimiento = leerConsentimiento();

    permitirMapas.checked = consentimiento
        ? consentimiento.mapas
        : false;

    modalCookies.showModal();
}


document.getElementById("aceptarCookies")
    .addEventListener("click", function () {
        guardarConsentimiento(true);
    });


document.getElementById("rechazarCookies")
    .addEventListener("click", function () {
        guardarConsentimiento(false);
    });


document.getElementById("configurarCookies")
    .addEventListener("click", abrirConfiguracionCookies);


document.getElementById("abrirPreferenciasCookies")
    .addEventListener("click", abrirConfiguracionCookies);


document.getElementById("guardarCookies")
    .addEventListener("click", function () {
        guardarConsentimiento(permitirMapas.checked);
        modalCookies.close();
    });


document.getElementById("activarMapa")
    .addEventListener("click", function () {
        guardarConsentimiento(true);
    });


document.querySelectorAll(".cerrar-modal")
    .forEach(function (boton) {
        boton.addEventListener("click", function () {
            boton.closest("dialog").close();
        });
    });


const titulosLegales = {
    avisoLegal: "Aviso legal",
    privacidad: "Política de privacidad",
    cookies: "Política de cookies"
};


document.querySelectorAll("[data-documento-legal]")
    .forEach(function (boton) {
        boton.addEventListener("click", function () {
            const documento = boton.dataset.documentoLegal;
            const plantilla = document.getElementById(documento);

            document.getElementById("tituloLegal").textContent =
                titulosLegales[documento];

            document.getElementById("contenidoLegal")
                .replaceChildren(plantilla.content.cloneNode(true));

            modalLegal.showModal();
        });
    });


const consentimientoInicial = leerConsentimiento();

if (consentimientoInicial) {
    aplicarPreferenciaMapa(consentimientoInicial.mapas);
} else {
    aplicarPreferenciaMapa(false);
    avisoCookies.hidden = false;
    document.body.classList.add("aviso-cookies-visible");
}


// PREGUNTAS FRECUENTES
botonesPreguntas.forEach(function (boton) {

    boton.addEventListener("click", function () {

        const pregunta =
            boton.closest(".pregunta");

        const estabaAbierta =
            pregunta.classList.contains("abierta");


        // Cerrar las demás preguntas
        document
            .querySelectorAll(".pregunta")
            .forEach(function (otraPregunta) {

                otraPregunta.classList.remove("abierta");

                const otroBoton =
                    otraPregunta.querySelector(
                        ".boton-pregunta"
                    );

                otroBoton.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });


        // Abrir la pregunta pulsada
        if (!estabaAbierta) {
            pregunta.classList.add("abierta");

            boton.setAttribute(
                "aria-expanded",
                "true"
            );
        }

    });

});
