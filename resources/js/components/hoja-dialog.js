const ACCIONES = {
    close: (dialog) => dialog.close(),
    reload: () => window.location.reload(),
    restart: async (dialog) => {
        if (typeof window.alReiniciarPartida === "function") {
            await window.alReiniciarPartida();
            dialog.close();
            return;
        }

        window.location.reload();
    },
    href: async (_dialog, boton) => {
        if (typeof window.alSalirPartida === "function") {
            await window.alSalirPartida();
        }

        if (boton.href) {
            window.location.assign(boton.href);
        }
    },
};

const BLUEPRINTS = {
    salida: {
        title: "¿Quieres salir del nivel?",
        message: "Perderás el progreso de este nivel.",
        dismissible: true,
        buttons: [
            { label: "Sí, salir", action: "href", variant: "confirm" },
            { label: "No", action: "close", variant: "cancel" },
        ],
    },
    reiniciar: {
        title: "¡Has acabado!",
        message: null,
        dismissible: false,
        buttons: [
            { label: "Volver a intentar", action: "restart", variant: "cancel" },
            { label: "Salir", action: "href", variant: "confirm" },
        ],
    },
};

function obtenerDialogo(id = "hoja") {
    return document.getElementById(id);
}

function hrefPorDefecto(dialog) {
    return dialog.dataset.hojaDefaultHref || "/";
}

function resolverBotones(dialog, botones = []) {
    return botones.map((boton) => {
        if (boton.action !== "href") {
            return boton;
        }

        return {
            ...boton,
            href: boton.href || hrefPorDefecto(dialog),
        };
    });
}

function renderizarBotones(dialog, botones = []) {
    const contenedor = dialog.querySelector("[data-hoja-actions]");

    if (!contenedor) {
        return;
    }

    contenedor.replaceChildren();

    resolverBotones(dialog, botones).forEach((boton) => {
        const elemento = document.createElement("button");
        const variante = boton.variant === "confirm" ? "confirm" : "cancel";

        elemento.type = "button";
        elemento.className = `hoja-dialog__${variante}`;
        elemento.textContent = boton.label || "OK";
        elemento.addEventListener("click", async () => {
            if (elemento.disabled) {
                return;
            }

            const ejecutar = ACCIONES[boton.action] || ACCIONES.close;
            elemento.disabled = true;

            try {
                await ejecutar(dialog, boton);
            } finally {
                elemento.disabled = false;
            }
        });

        contenedor.append(elemento);
    });
}

function aplicarConfig(dialog, config = {}) {
    const titulo = dialog.querySelector("[data-hoja-title]");
    const mensaje = dialog.querySelector("[data-hoja-message]");
    const bloqueada = config.dismissible === false;
    const textoMensaje = typeof config.message === "string" ? config.message.trim() : "";

    if (titulo && typeof config.title === "string") {
        titulo.textContent = config.title;
    }

    if (mensaje) {
        mensaje.textContent = textoMensaje;
        mensaje.hidden = textoMensaje.length === 0;
    }

    dialog.toggleAttribute("data-hoja-locked", bloqueada);
    renderizarBotones(dialog, config.buttons || []);
}

function normalizarOverrides(overrides) {
    if (typeof overrides === "string") {
        return { message: overrides };
    }

    if (typeof overrides === "object" && overrides !== null) {
        return overrides;
    }

    return {};
}

/**
 * abrirHoja('salida')
 * abrirHoja('reiniciar')
 * abrirHoja('reiniciar', 'Pasos: 12 · Acierto: 90%')
 * abrirHoja('reiniciar', { message: 'Pasos: 12' })
 */
export function abrirHoja(blueprintOrConfig, overrides = {}) {
    const esString = typeof blueprintOrConfig === "string";
    const esConfig = typeof blueprintOrConfig === "object" && blueprintOrConfig !== null;

    const nombreBlueprint = esString
        ? blueprintOrConfig
        : esConfig
            ? blueprintOrConfig.blueprint || "salida"
            : "salida";

    const extra = esString ? normalizarOverrides(overrides) : esConfig ? blueprintOrConfig : {};
    const dialog = obtenerDialogo(extra.id || "hoja");

    if (!dialog) {
        return false;
    }

    const blueprint = BLUEPRINTS[nombreBlueprint] || BLUEPRINTS.salida;
    const config = {
        ...blueprint,
        ...extra,
        buttons: extra.buttons || blueprint.buttons,
    };

    // En reiniciar el texto es opcional: si no lo pasan, no se muestra.
    if (nombreBlueprint === "reiniciar" && !Object.prototype.hasOwnProperty.call(extra, "message")) {
        config.message = null;
    }

    aplicarConfig(dialog, config);

    if (typeof dialog.showModal === "function" && !dialog.open) {
        dialog.showModal();
    }

    return true;
}

export function iniciarHojas() {
    document.querySelectorAll("[data-hoja-open]").forEach((trigger) => {
        const dialog = obtenerDialogo(trigger.dataset.hojaOpen || "hoja");

        if (!dialog) {
            return;
        }

        trigger.addEventListener("click", () => {
            abrirHoja(trigger.dataset.hojaBlueprint || "salida", { id: dialog.id });
        });
    });

    document.querySelectorAll("[data-hoja-dialog]").forEach((dialog) => {
        dialog.addEventListener("cancel", (event) => {
            if (dialog.hasAttribute("data-hoja-locked")) {
                event.preventDefault();
            }
        });

        dialog.addEventListener("click", (event) => {
            if (dialog.hasAttribute("data-hoja-locked") || event.target !== dialog) {
                return;
            }

            dialog.close();
        });
    });
}

iniciarHojas();

window.abrirHoja = abrirHoja;
