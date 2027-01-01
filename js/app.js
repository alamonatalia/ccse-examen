const $ = s => document.querySelector(s);
const app = $('#app');
const dialogoConfirmacion = $('#confirmacion-accion');
const CLAVE = 'ccse-historial', REPARTO = { 1: 10, 2: 3, 3: 2, 4: 3, 5: 7 };
const MODOS = { examen: 'Como en el examen', azar: 'Totalmente al azar' };
const RUBROS = {
  1: 'Gobierno y participación ciudadana',
  2: 'Derechos y deberes',
  3: 'Geografía y organización territorial',
  4: 'Cultura e historia',
  5: 'Sociedad'
};
let banco = {}, historial = [], modo = 'examen';
let actualizacionPendiente = false;
try { historial = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch {}

function actualizarEspacioPrincipal() {
  const avisoInstalacion = $('#instalar');
  app.classList.toggle('-mt-20', $('#cabecera-examen').hidden && avisoInstalacion.childElementCount === 0);
}

function actualizarCabecera(enExamen = false) {
  $('#cabecera-inicio').hidden = enExamen;
  $('#cabecera-examen').hidden = !enExamen;
  $('#cabecera').classList.toggle('pb-6', enExamen);
  $('#cabecera').classList.toggle('pb-18', !enExamen);
  actualizarEspacioPrincipal();
}

function recargarSiSeguro() {
  if (!actualizacionPendiente) return;
  const siguiente = $('#siguiente');
  if (siguiente && !siguiente.disabled) return;
  location.reload();
}

function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(historial)); }
  catch { alert('No se pudo guardar el historial en este dispositivo.'); }
}
const mezclar = a => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const aciertos = s => s.respuestas.filter((r, i) => r === banco[s.preguntas[i].id].correcta).length;
const terminado = s => s.respuestas.length === s.preguntas.length;
const pendiente = () => historial.find(s => !terminado(s));
const plantilla = id => document.getElementById(id).content.cloneNode(true);
function confirmarAccion(titulo, texto, textoConfirmar, accion) {
  dialogoConfirmacion.querySelector('[data-titulo-confirmacion]').textContent = titulo;
  dialogoConfirmacion.querySelector('[data-texto-confirmacion]').textContent = texto;
  const confirmar = dialogoConfirmacion.querySelector('[data-confirmar]');
  confirmar.textContent = textoConfirmar;
  confirmar.onclick = () => {
    dialogoConfirmacion.close();
    accion();
  };
  dialogoConfirmacion.querySelector('[data-cancelar]').onclick = () => dialogoConfirmacion.close();
  dialogoConfirmacion.showModal();
}
function mostrarEstado(elemento, correcta, texto) {
  const icono = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icono.setAttribute('viewBox', '0 0 24 24');
  icono.setAttribute('fill', 'none');
  icono.setAttribute('stroke', 'currentColor');
  icono.setAttribute('stroke-width', '2.5');
  icono.setAttribute('stroke-linecap', 'round');
  icono.setAttribute('stroke-linejoin', 'round');
  icono.setAttribute('aria-hidden', 'true');
  icono.setAttribute('class', `h-5 w-5 shrink-0 ${correcta ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`);
  const trazo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  trazo.setAttribute('d', correcta ? 'm5 12 4 4L19 6' : 'm6 6 12 12M18 6 6 18');
  icono.append(trazo);
  elemento.replaceChildren(icono, document.createTextNode(texto));
}

function crear() {
  const todas = Object.values(banco);
  const lista = modo === 'azar'
    ? mezclar(todas).slice(0, 25)
    : mezclar(Object.entries(REPARTO).flatMap(([c, n]) => mezclar(todas.filter(q => q.capitulo == c)).slice(0, n)));
  const s = {
    id: Date.now(), modo, respuestas: [],
    preguntas: lista.map(q => {
      const orden = q.opciones.map((_, i) => i);
      return { id: q.id, orden: q.opciones.length === 2 ? orden : mezclar(orden) };
    })
  };
  historial.unshift(s); guardar(); pregunta(s);
}

function inicio() {
  actualizarCabecera();
  const p = pendiente(), hechos = historial.filter(terminado);
  const datos = [
    ['Aprobados', hechos.filter(s => aciertos(s) >= 15).length],
    ['Desaprobados', hechos.filter(s => aciertos(s) < 15).length],
    ['Mejor nota', hechos.length ? Math.max(...hechos.map(aciertos)) + '/25' : '-']
  ];
  app.replaceChildren(plantilla('plantilla-inicio'));

  const simulacro = app.querySelector('[data-simulacro]');
  simulacro.append(plantilla(p ? 'plantilla-pendiente' : 'plantilla-nuevo-simulacro'));
  if (p) {
    simulacro.querySelector('[data-progreso]').textContent = `Llevas ${p.respuestas.length} de 25 preguntas.`;
  } else {
    const modos = simulacro.querySelector('[data-modos]');
    Object.entries(MODOS).forEach(([clave, nombre]) => {
      const fragmento = plantilla('plantilla-modo');
      const boton = fragmento.querySelector('[data-modo]');
      const seleccionado = clave === modo;
      boton.dataset.modo = clave;
      boton.querySelector('[data-modo-label]').textContent = nombre;
      const descripcion = boton.querySelector('[data-modo-descripcion]');
      if (clave === 'examen' || clave === 'azar') {
        descripcion.textContent = clave === 'examen'
          ? 'Preguntas distribuidas como en el examen real'
          : 'Más difícil, cuando ya dominas la opción anterior.';
        descripcion.hidden = false;
      }
      boton.setAttribute('aria-pressed', String(seleccionado));
      boton.classList.toggle('elegida', seleccionado);
      boton.querySelector('[data-modo-check]').classList.toggle('invisible', !seleccionado);
      modos.append(fragmento);
    });
  }

  const estadisticas = app.querySelector('[data-estadisticas]');
  datos.forEach(([titulo, valor]) => {
    const fragmento = plantilla('plantilla-estadistica');
    if (titulo === 'Mejor nota') {
      fragmento.querySelector('div').classList.add(
        'border-green-200', 'bg-linear-to-br', 'from-green-50', 'to-emerald-50',
        'dark:border-green-900', 'dark:from-green-950/50', 'dark:to-emerald-950/40'
      );
    }
    fragmento.querySelector('[data-titulo]').textContent = titulo;
    fragmento.querySelector('[data-valor]').textContent = valor;
    estadisticas.append(fragmento);
  });

  const limpiar = $('#limpiar-historial');
  limpiar.hidden = historial.length === 0;
  const lista = app.querySelector('[data-historial]');
  if (historial.length) {
    historial.forEach(s => {
      const fragmento = plantilla('plantilla-elemento-historial');
      const boton = fragmento.querySelector('[data-ver]');
      boton.dataset.ver = s.id;
      fragmento.querySelector('[data-fecha]').textContent =
        `${new Date(s.id).toLocaleDateString('es-ES')}, ${MODOS[s.modo]}`;
      fragmento.querySelector('[data-resumen]').textContent = terminado(s)
        ? `${aciertos(s)}/25, ${aciertos(s) >= 15 ? 'aprobado ✅' : 'no aprobado ❌'}`
        : `Sin terminar: ${aciertos(s)} aciertos de ${s.respuestas.length}`;
      lista.append(fragmento);
    });
  } else {
    lista.append(plantilla('plantilla-historial-vacio'));
  }

  app.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { modo = b.dataset.modo; inicio(); });
  app.querySelectorAll('[data-ver]').forEach(b => b.onclick = () => {
    const s = historial.find(x => String(x.id) === b.dataset.ver);
    terminado(s) ? resultado(s) : pregunta(s);
  });
  limpiar.onclick = () => {
    if (confirm('¿Borrar todo el historial, incluidos los simulacros sin terminar?')) {
      try {
        localStorage.removeItem(CLAVE);
        historial = [];
        inicio();
      } catch {
        alert('No se pudo borrar el historial en este dispositivo.');
      }
    }
  };
  if (p) {
    $('#seguir').onclick = () => pregunta(p);
    $('#cancelar-pendiente').onclick = () => confirmarAccion(
      '¿Quieres cancelar el examen?',
      'Se eliminará no podrás recuperarlo. Luego deberás comenzar desde cero',
      'Sí, cancelar',
      () => { historial = historial.filter(s => s !== p); guardar(); inicio(); scrollTo(0, 0); }
    );
  } else $('#empezar').onclick = crear;
  instalacion();
  recargarSiSeguro();
}

function pregunta(s) {
  const n = s.respuestas.length, { id, orden } = s.preguntas[n], q = banco[id];
  let elegida = null;
  actualizarCabecera(true);
  const avisoInstalacionIos = $('#instalar .tarjeta-instrucciones-ios');
  if (avisoInstalacionIos) {
    $('#instalar').replaceChildren();
    actualizarEspacioPrincipal();
  }
  app.replaceChildren(plantilla('plantilla-pregunta'));
  app.querySelector('[data-numero]').textContent = `Pregunta ${n + 1} de 25`;
  app.querySelector('[data-restantes]').textContent = `Faltan ${24 - n}`;
  const barra = app.querySelector('[data-barra]');
  s.preguntas.forEach((p, i) => {
    const segmento = plantilla('plantilla-segmento').querySelector('i');
    if (i < n) {
      segmento.classList.add(s.respuestas[i] === banco[p.id].correcta ? 'bg-green-500' : 'bg-red-500');
    } else if (i === n) {
      segmento.classList.add('bg-fuchsia-600');
    } else {
      segmento.classList.add('bg-slate-200', 'dark:bg-slate-700');
    }
    barra.append(segmento);
  });
  app.querySelector('[data-rubro]').textContent = `${q.capitulo} · ${RUBROS[q.capitulo]}`;
  app.querySelector('[data-texto-pregunta]').textContent = q.pregunta;
  const contenedorOpciones = app.querySelector('[data-opciones]');
  orden.forEach((i, posicion) => {
    const boton = plantilla('plantilla-opcion').querySelector('[data-i]');
    boton.dataset.i = i;
    boton.querySelector('[data-letra]').textContent = `${String.fromCharCode(97 + posicion)})`;
    boton.querySelector('[data-texto]').textContent = q.opciones[i];
    contenedorOpciones.append(boton);
  });
  const opciones = app.querySelectorAll('[data-i]');
  opciones.forEach(b => b.onclick = () => {
    elegida = Number(b.dataset.i);
    opciones.forEach(o => {
      const seleccionada = o === b;
      o.classList.toggle('elegida', seleccionada);
      o.setAttribute('aria-pressed', seleccionada);
      o.querySelector('[data-check]').classList.toggle('invisible', !seleccionada);
    });
    $('#siguiente').disabled = false;
  });
  let correccionVisible = false;
  $('#siguiente').onclick = () => {
    if (!correccionVisible) {
      s.respuestas.push(elegida);
      guardar();
      const ok = elegida === q.correcta;
      const retroalimentacion = app.querySelector('[data-retroalimentacion]');
      const tarjeta = retroalimentacion.querySelector('[data-retro-card]');
      tarjeta.classList.add(ok ? 'bien' : 'mal');
      mostrarEstado(retroalimentacion.querySelector('[data-retro-titulo]'), ok, ok ? '¡Correcto!' : 'Ups, no has acertado');
      retroalimentacion.querySelector('[data-retro-correcta]').textContent = q.opciones[q.correcta];
      retroalimentacion.classList.remove('hidden');
      opciones.forEach(o => { o.disabled = true; });
      $('#siguiente').textContent = terminado(s) ? 'Ver resultados' : 'Continuar';
      correccionVisible = true;
      return;
    }

    terminado(s) ? resultado(s) : pregunta(s);
    scrollTo(0, 0);
    recargarSiSeguro();
  };
  $('#cancelar').onclick = () => confirmarAccion(
    '¿Cancelar el simulacro?',
    'Se eliminará del historial y no podrás recuperarlo.',
    'Sí, cancelar',
    () => {
      historial = historial.filter(x => x !== s);
      guardar();
      inicio();
      scrollTo(0, 0);
    }
  );
}

function resultado(s) {
  actualizarCabecera();
  const n = aciertos(s);
  app.replaceChildren(plantilla('plantilla-resultado'));
  app.querySelector('[data-nota]').textContent = `${n}/25`;
  app.querySelector('[data-veredicto]').textContent =
    n >= 15 ? '🎉 Has aprobado' : 'No has aprobado. Necesitas 15 aciertos.';
  app.querySelector('[data-resumen-aciertos]').textContent = `Ver aciertos (${n})`;
  const seccionFallos = app.querySelector('[data-seccion-fallos]');
  seccionFallos.hidden = n === 25;

  s.preguntas.forEach((p, i) => {
    const q = banco[p.id], respuesta = s.respuestas[i], ok = respuesta === q.correcta;
    const fragmento = plantilla('plantilla-revision');
    fragmento.querySelector('[data-texto-pregunta]').textContent = q.pregunta;
    const elegidaEl = fragmento.querySelector('[data-respuesta-elegida]');
    elegidaEl.hidden = ok;
    if (!ok) mostrarEstado(elegidaEl, false, `Tu respuesta: ${q.opciones[respuesta]}`);
    mostrarEstado(fragmento.querySelector('[data-respuesta-correcta]'), true, q.opciones[q.correcta]);
    app.querySelector(ok ? '[data-aciertos]' : '[data-fallos]').append(fragmento);
  });

  $('#volver').onclick = () => { inicio(); scrollTo(0, 0); };
  scrollTo(0, 0);
  recargarSiSeguro();
}

let promesa = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); promesa = e; instalacion(); });
function instalacion() {
  const c = $('#instalar');
  if (!c || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  if (promesa) {
    c.replaceChildren(plantilla('plantilla-instalar'));
    actualizarEspacioPrincipal();
    c.querySelector('button').onclick = async () => {
      await promesa.prompt();
      promesa = null;
      c.replaceChildren();
      actualizarEspacioPrincipal();
    };
  } else if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
    c.replaceChildren(plantilla('plantilla-instrucciones-ios'));
    actualizarEspacioPrincipal();
  }
}

$('#tema').onclick = () => {
  const oscuro = document.documentElement.classList.toggle('dark');
  localStorage.setItem('ccse-tema', oscuro ? 'oscuro' : 'claro');
};
$('#inicio').onclick = () => { if (Object.keys(banco).length && !dialogoConfirmacion.open) inicio(); };

if ('serviceWorker' in navigator) {
  const habia = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habia) return;
    actualizacionPendiente = true;
    recargarSiSeguro();
  });
  navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' }).then(reg => {
    const comprobarActualizacion = () => {
      if (!navigator.onLine || document.visibilityState !== 'visible') return;
      reg.update().catch(error => console.error('No se pudo comprobar si hay una actualización.', error));
    };
    comprobarActualizacion();
    addEventListener('online', comprobarActualizacion);
    addEventListener('focus', comprobarActualizacion);
    document.addEventListener('visibilitychange', comprobarActualizacion);
    setInterval(comprobarActualizacion, 60 * 1000);
  }).catch(error => console.error('No se pudo registrar el service worker.', error));
}

fetch('./preguntas.json').then(r => r.json()).then(lista => {
  banco = Object.fromEntries(lista.map(q => [q.id, q]));
  // Descarta simulacros con preguntas que ya no existen
  historial = historial.filter(s => s.preguntas.every(p => banco[p.id]));
  inicio();
}).catch(() => app.textContent = 'No se pudieron cargar las preguntas. Abre la app con Live Server y revisa preguntas.json.');
