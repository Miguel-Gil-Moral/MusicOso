import { configurarTiempos } from "./timer.js";

const barra = document.createElement("aside");
barra.setAttribute("aria-label", "Ajustes de tiempo");
barra.style.cssText = "position:fixed;top:140px;right:16px;z-index:1000;display:grid;gap:8px;width:220px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:12px;border:1px solid #64748b;border-radius:12px;background:#0f172a;color:#fff;font:14px system-ui;box-shadow:0 4px 16px #0005";

function crearControl(nombre, minimo, maximo, paso) {
    const etiqueta = document.createElement("label");
    const texto = document.createElement("span");
    const control = document.createElement("input");
    control.type = "range";
    control.min = minimo;
    control.max = maximo;
    control.step = paso;
    control.value = minimo;
    control.style.cssText = "display:block;width:100%;margin:6px 0 0;accent-color:#60a5fa";
    const actualizar = () => {
        texto.textContent = `${nombre}: ${control.value} ms`;
    };
    control.addEventListener("input", actualizar);
    actualizar();
    etiqueta.append(texto, control);
    barra.append(etiqueta);

    return control;
}

const tick = crearControl("Tiempo del tick", 500, 2000, 50);
const respuesta = crearControl("Margen de respuesta", 100, 500, 10);

barra.addEventListener("change", () => {
    configurarTiempos(Number(tick.value), Number(respuesta.value));
});

// Las flechas ajustan los controles sin mover al jugador.
barra.addEventListener("keydown", (event) => event.stopPropagation());
document.body.append(barra);


