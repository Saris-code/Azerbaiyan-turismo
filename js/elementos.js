/* ==========================================================
   ELEMENTOS DINÁMICOS - FASES 4 Y 5 (PROGRAMACIÓN WEB UNAD)
   1. Menú desplegable: mouseover/mouseout, clic, foco y Escape
   2. Carruseles independientes: setInterval, controles manuales
      y botón explícito de pausa/reanudación accesible por teclado
   3. Mensajes personalizados según hora del día e idioma
   ========================================================== */

/* ----------------------------------------------------------
   1. MENÚ DESPLEGABLE (ratón, clic, foco y tecla Escape)
   ---------------------------------------------------------- */
function configurarMenuDesplegable() {
    const itemsConSubmenu = document.querySelectorAll(
        ".menu-navegacion li.tiene-submenu, nav li.tiene-submenu"
    );
    let toqueRecienteEnlace = null;

    function cerrarSubmenu(item) {
        item.classList.remove("abierto");
        const enlacePadre = item.querySelector("a");
        if (enlacePadre) {
            enlacePadre.setAttribute("aria-expanded", "false");
        }
    }

    function abrirSubmenu(item) {
        itemsConSubmenu.forEach((otroItem) => {
            if (otroItem !== item) {
                cerrarSubmenu(otroItem);
            }
        });
        item.classList.add("abierto");
        const enlacePadre = item.querySelector("a");
        if (enlacePadre) {
            enlacePadre.setAttribute("aria-expanded", "true");
        }
    }

    itemsConSubmenu.forEach((item) => {
        const enlacePadre = item.querySelector("a");
        const submenu = item.querySelector(".submenu");

        if (!submenu) return;

        // Ratón (escritorio)
        item.addEventListener("mouseover", () => {
            if (window.innerWidth > 768) {
                abrirSubmenu(item);
            }
        });

        item.addEventListener("mouseout", (evento) => {
            if (window.innerWidth > 768 && !item.contains(evento.relatedTarget)) {
                cerrarSubmenu(item);
            }
        });

        // Teclado / foco (evita interferir con el toque en pantalla táctil)
        item.addEventListener("focusin", (evento) => {
            if (toqueRecienteEnlace === enlacePadre) return;
            if (evento.target !== enlacePadre || evento.detail === 0) {
                abrirSubmenu(item);
            }
        });

        item.addEventListener("focusout", (evento) => {
            if (!item.contains(evento.relatedTarget)) {
                cerrarSubmenu(item);
            }
        });

        if (enlacePadre) {
            enlacePadre.addEventListener("touchstart", () => {
                toqueRecienteEnlace = enlacePadre;
            }, { passive: true });

            enlacePadre.addEventListener("click", (evento) => {
                const esMovil = window.innerWidth <= 768;
                const vinoDeToque = toqueRecienteEnlace === enlacePadre;
                toqueRecienteEnlace = null;

                // En móvil, al tocar el enlace principal permite ir a cultura.html / cultura-en.html
                if (esMovil && vinoDeToque) {
                    return;
                }

                // Por teclado (Enter/Espacio sin clic de ratón) abre el submenú si aún está cerrado
                if (!esMovil && evento.detail === 0 && !item.classList.contains("abierto")) {
                    evento.preventDefault();
                    abrirSubmenu(item);
                }
            });

            enlacePadre.addEventListener("keydown", (evento) => {
                if (evento.key === "ArrowDown") {
                    evento.preventDefault();
                    abrirSubmenu(item);
                    const primerEnlaceSubmenu = submenu.querySelector("a");
                    if (primerEnlaceSubmenu) {
                        primerEnlaceSubmenu.focus();
                    }
                } else if (evento.key === "Escape") {
                    cerrarSubmenu(item);
                    enlacePadre.focus();
                }
            });
        }

        submenu.addEventListener("keydown", (evento) => {
            if (evento.key === "Escape") {
                evento.preventDefault();
                cerrarSubmenu(item);
                if (enlacePadre) {
                    enlacePadre.focus();
                }
            }
        });
    });

    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") {
            itemsConSubmenu.forEach((item) => cerrarSubmenu(item));
        }
    });

    document.addEventListener("click", (evento) => {
        itemsConSubmenu.forEach((item) => {
            if (!item.contains(evento.target)) {
                cerrarSubmenu(item);
            }
        });
    });
}
/* ----------------------------------------------------------
   2. SLIDERS / CARRUSELES INDEPENDIENTES + PAUSA EXPLÍCITA
   ---------------------------------------------------------- */
function configurarCarruseles() {
    const bloquesCarrusel = document.querySelectorAll(".bloque-carrusel");
    const esIngles = (document.documentElement.lang || "es").toLowerCase().startsWith("en");

    const textos = esIngles
        ? {
              pausar: "Pause",
              reanudar: "Resume",
              reproduciendo: "Auto-play active",
              pausado: "Paused"
          }
        : {
              pausar: "Pausar",
              reanudar: "Reanudar",
              reproduciendo: "Reproducción automática activa",
              pausado: "Pausado"
          };

    bloquesCarrusel.forEach((bloque) => {
        const contenedor = bloque.querySelector(".slideshow-container");
        const slides = bloque.querySelectorAll(".mySlides");
        const dots = bloque.querySelectorAll(".dot");
        const btnPrev = bloque.querySelector(".prev");
        const btnNext = bloque.querySelector(".next");
        const btnPausa = bloque.querySelector(".btn-pausa-carrusel");
        const estadoTexto = bloque.querySelector(".estado-carrusel");

        if (!contenedor || slides.length === 0) return;

        let indiceActual = 0;
        let intervalo = null;
        let pausadoManualmente = false;
        let pausadoPorCursor = false;

        function actualizarIndicadorEstado() {
            const estaPausado = pausadoManualmente || pausadoPorCursor;
            if (btnPausa) {
                btnPausa.textContent = pausadoManualmente ? textos.reanudar : textos.pausar;
                btnPausa.setAttribute("aria-pressed", String(pausadoManualmente));
            }
            if (estadoTexto) {
                estadoTexto.textContent = estaPausado ? textos.pausado : textos.reproduciendo;
            }
        }

        function mostrarSlide(indice) {
            if (indice >= slides.length) {
                indiceActual = 0;
            } else if (indice < 0) {
                indiceActual = slides.length - 1;
            } else {
                indiceActual = indice;
            }

            slides.forEach((slide) => {
                slide.style.display = "none";
            });

            dots.forEach((dot) => {
                dot.classList.remove("activo-dot");
            });

            slides[indiceActual].style.display = "block";
            if (dots[indiceActual]) {
                dots[indiceActual].classList.add("activo-dot");
            }
        }

        function iniciarAuto() {
            if (slides.length <= 1 || pausadoManualmente || pausadoPorCursor) {
                actualizarIndicadorEstado();
                return;
            }
            detenerIntervalo();
            intervalo = setInterval(() => {
                mostrarSlide(indiceActual + 1);
            }, 4500);
            actualizarIndicadorEstado();
        }

        function detenerIntervalo() {
            if (intervalo !== null) {
                clearInterval(intervalo);
                intervalo = null;
            }
            actualizarIndicadorEstado();
        }

        function activarTecladoBoton(elemento, accion) {
            if (!elemento) return;
            elemento.addEventListener("click", accion);
            elemento.addEventListener("keydown", (evento) => {
                if (evento.key === "Enter" || evento.key === " ") {
                    evento.preventDefault();
                    accion();
                }
            });
        }

        activarTecladoBoton(btnPrev, () => {
            mostrarSlide(indiceActual - 1);
            iniciarAuto();
        });

        activarTecladoBoton(btnNext, () => {
            mostrarSlide(indiceActual + 1);
            iniciarAuto();
        });

        dots.forEach((dot, idx) => {
            dot.setAttribute("tabindex", "0");
            dot.setAttribute("role", "button");
            activarTecladoBoton(dot, () => {
                mostrarSlide(idx);
                iniciarAuto();
            });
        });

        if (btnPausa) {
            btnPausa.addEventListener("click", () => {
                pausadoManualmente = !pausadoManualmente;
                if (pausadoManualmente) {
                    detenerIntervalo();
                } else {
                    iniciarAuto();
                }
            });
        }

        contenedor.addEventListener("mouseover", () => {
            pausadoPorCursor = true;
            detenerIntervalo();
        });

        contenedor.addEventListener("mouseout", (evento) => {
            if (!contenedor.contains(evento.relatedTarget)) {
                pausadoPorCursor = false;
                iniciarAuto();
            }
        });

        mostrarSlide(0);
        iniciarAuto();
    });
}

/* ----------------------------------------------------------
   3. MENSAJE DINÁMICO SEGÚN HORA DEL DÍA E IDIOMA
   ---------------------------------------------------------- */
function obtenerSaludoPorHora(idioma) {
    const hora = new Date().getHours();
    const esIngles = idioma === "en";

    if (hora >= 5 && hora < 12) {
        return esIngles
            ? "Good morning! Explore Azerbaijan's heritage and culture."
            : "¡Buenos días! Explora el patrimonio y la cultura de Azerbaiyán.";
    }
    if (hora >= 12 && hora < 19) {
        return esIngles
            ? "Good afternoon! Discover destinations along the Silk Road."
            : "¡Buenas tardes! Descubre destinos a lo largo de la Ruta de la Seda.";
    }
    return esIngles
        ? "Good evening! Plan your cultural journey through Azerbaijan."
        : "¡Buenas noches! Planifica tu recorrido cultural por Azerbaiyán.";
}

function actualizarMensajeBienvenida() {
    const elementoMensaje = document.getElementById("mensaje-bienvenida");
    if (!elementoMensaje) return;

    const idiomaAtributo = (document.documentElement.lang || "es").toLowerCase();
    const idioma = idiomaAtributo.startsWith("en") ? "en" : "es";
    elementoMensaje.textContent = obtenerSaludoPorHora(idioma);
}

/* ----------------------------------------------------------
   INICIALIZACIÓN GENERAL DEL DOM
   ---------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    configurarMenuDesplegable();
    configurarCarruseles();
    actualizarMensajeBienvenida();
});