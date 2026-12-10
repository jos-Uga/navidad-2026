// ============================================
// NAVIDAD EN FAMILIA | UGALDE ARGUEDAS
// ============================================

const $ = (s) => document.querySelector(s);

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

const makeId = () =>
  (crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now() + Math.random()));

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

// ============================================
// MÃšSICA NAVIDEÃ‘A
// ============================================

function setupBackgroundMusic() {
  const music = $("#backgroundMusic");

  if (!music) return;

  music.volume = 0.20;

  let musicStarted = false;

  const startMusic = () => {
    if (musicStarted) return;

    const playPromise = music.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          musicStarted = true;
          document.removeEventListener("pointerdown", startMusic);
          document.removeEventListener("keydown", startMusic);
        })
        .catch(() => {
          // El navegador puede bloquear la reproducciÃ³n automÃ¡tica.
          // Se volverÃ¡ a intentar cuando el usuario interactÃºe.
        });
    }
  };

  // Primer intento de reproducciÃ³n automÃ¡tica.
  startMusic();

  // Si el navegador lo bloquea, se intenta al primer contacto.
  document.addEventListener("pointerdown", startMusic);
  document.addEventListener("keydown", startMusic);

  // Detener la mÃºsica al abandonar la pÃ¡gina.
  window.addEventListener("pagehide", () => {
    music.pause();
    music.currentTime = 0;
  });
}

// ============================================
// DATOS
// ============================================

let events = [{
  id: "navidad",
  title: "Navidad en familia",
  date: "2026-12-25",
  time: "12:00",
  location: "Casa de la Tita Mayra",
  description: "Celebración familiar y visita de Santa Claus."
}];

let letters = read("ugalde_letters", []);
let adults = read("ugalde_adults", []);

// ============================================
// CALENDARIO
// ============================================

function renderEvents() {
  const root = $("#eventsList");
  if (!root) return;

  const e = events[0];
  const d = new Date(e.date + "T12:00:00");
  const dateLabel = d.toLocaleDateString("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  root.innerHTML = `
    <article class="event-card">
      <div class="event-date">${dateLabel}</div>
      <h3>${escapeHtml(e.title)}</h3>
      <div class="event-meta"><strong>Hora:</strong> 12:00 p.m.<br><strong>Lugar:</strong> Casa de la Tita Mayra</div>
      <p>${escapeHtml(e.description)}</p>
    </article>
  `;
}
// ============================================
// FOTOGRAFÃAS
// ============================================

const photoInput = $("#photoInput");

photoInput?.addEventListener("change", async () => {
  const photos = read("ugalde_photos", []);

  try {
    for (const file of photoInput.files) {
      if (!file.type.startsWith("image/")) continue;

      const data = await compressImage(file, 1200, 0.78);

      photos.push({
        id: makeId(),
        name: file.name,
        data
      });
    }

    write("ugalde_photos", photos);
    renderGallery();

  } catch (error) {
    console.error("Error al guardar las fotografÃ­as:", error);
    alert("No se pudieron procesar algunas fotografÃ­as.");

  } finally {
    photoInput.value = "";
  }
});

function compressImage(file, max, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      let w = img.width;
      let h = img.height;

      if (w > max) {
        h = Math.round(h * max / w);
        w = max;
      }

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("No se pudo crear el lienzo de imagen."));
        return;
      }

      context.drawImage(img, 0, 0, w, h);

      URL.revokeObjectURL(url);

      resolve(canvas.toDataURL("image/jpeg", quality));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo procesar la imagen."));
    };

    img.src = url;
  });
}

function renderGallery() {
  const root = $("#gallery");

  if (!root) return;

  const photos = read("ugalde_photos", []);

  root.innerHTML = "";

  if (!photos.length) {
    root.innerHTML =
      '<div class="empty-state">ðŸ“·<br>Este Ã¡lbum espera sus primeras fotografÃ­as.</div>';
    return;
  }

  photos.forEach(p => {
    const wrap = document.createElement("div");
    const img = document.createElement("img");

    img.src = p.data;
    img.alt = p.name;
    img.title = "Haz clic para eliminar";

    img.addEventListener("click", () => {
      if (confirm("Â¿Eliminar esta fotografÃ­a?")) {
        write(
          "ugalde_photos",
          photos.filter(x => x.id !== p.id)
        );

        renderGallery();
      }
    });

    wrap.appendChild(img);
    root.appendChild(wrap);
  });
}

// ============================================
// BUZÃ“N MÃGICO: VIAJE AL POLO NORTE
// ============================================

function animateLetter() {
  const journey = $("#letterJourney");
  const envelope = $("#journeyEnvelope");
  const mailbox = $(".mailbox");
  const message = journey?.querySelector(".journey-message");

  if (!journey || !envelope || !mailbox) return;

  const start = mailbox.getBoundingClientRect();
  journey.classList.add("active");

  if (message) message.textContent = "Enviando carta al Polo Norteâ€¦";

  const destination = journey.querySelector(".journey-destination");
  const end = destination.getBoundingClientRect();

  const startX = start.left + start.width / 2 - 35;
  const startY = start.top + start.height / 2 - 25;
  const endX = end.left + end.width / 2 - 35;
  const endY = end.top + end.height / 2 - 25;

  envelope.style.left = `${startX}px`;
  envelope.style.top = `${startY}px`;
  envelope.style.opacity = "1";

  const animation = envelope.animate([
    { left: `${startX}px`, top: `${startY}px`, transform: "scale(1)", opacity: 1 },
    { left: `${endX}px`, top: `${endY}px`, transform: "scale(.85)", opacity: 1 }
  ], {
    duration: 3800,
    easing: "ease-in-out",
    fill: "forwards"
  });

  animation.onfinish = () => {
    setTimeout(() => {
      journey.classList.remove("active");
      envelope.style.opacity = "0";
      envelope.style.left = "";
      envelope.style.top = "";
      envelope.style.transform = "";
    }, 1200);
  };
}

// ============================================
// CARTAS PARA SANTA
// ============================================
// ============================================
// CARTAS PARA SANTA
// ============================================

$("#letterForm")?.addEventListener("submit", async ev => {
  ev.preventDefault();

  const form = ev.currentTarget;
  const file = form.elements.letter.files[0];

  if (!file) {
    $("#letterMessage").textContent =
      "Por favor, seleccionÃ¡ una imagen de la carta.";
    return;
  }

  if (!file.type.startsWith("image/")) {
    $("#letterMessage").textContent =
      "El archivo seleccionado debe ser una imagen.";
    return;
  }

  try {
    const data = await compressImage(file, 1000, 0.72);

    letters.push({
      id: makeId(),
      child: form.elements.child.value.trim(),
      data,
      status: "Carta enviada",
      created: new Date().toISOString()
    });

    write("ugalde_letters", letters);

    renderLetters();

    $("#letterMessage").textContent =
      "âœ¨ Â¡Tu carta emprendiÃ³ su viaje al Polo Norte!";

    form.reset();

    // Iniciar el viaje despuÃ©s de guardar la carta.
    animateLetter();

  } catch (error) {
    $("#letterMessage").textContent =
      "No pudimos procesar la carta. IntÃ©ntalo nuevamente.";

    console.error(error);
  }
});

function renderLetters() {
  const root = $("#lettersList");
  if (!root) return;

  root.innerHTML = "";

  letters.forEach(l => {
    const card = document.createElement("div");
    card.className = "letter-item";
    card.innerHTML = `
      <strong>âœ‰ï¸ ${escapeHtml(l.child)}</strong>
      <img src="${l.data}" alt="Carta de ${escapeHtml(l.child)}">
      <p class="small-note">Carta enviada al Polo Norte âœ¨</p>
    `;
    root.appendChild(card);
  });
}
// ============================================
// MENÃš DE NAVEGACIÃ“N
// ============================================

$("#menuToggle")?.addEventListener("click", () => {
  $("#navLinks")?.classList.toggle("open");
});

$("#navLinks")?.querySelectorAll("a").forEach(a => {
  a.addEventListener("click", () => {
    $("#navLinks").classList.remove("open");
  });
});

// ============================================
// INICIAR LA PÃGINA
// ============================================

setupBackgroundMusic();

renderEvents();
renderGallery();
renderLetters();
renderAdults();




// AJUSTES_TITULOS_NAVIDAD_SINPE
(function () {
    function aplicarAjustesNavidenos() {
        const titulos = [
            "Nuestro calendario navideño",
            "El buzón mágico del Polo Norte",
            "¡Santa viene a casa de la Tita Mayra!",
            "Nuestros recuerdos"
        ];

        document.querySelectorAll("h1, h2, h3, h4").forEach(function (titulo) {
            const texto = titulo.textContent.trim().replace(/\s+/g, " ");
            if (titulos.includes(texto)) {
                titulo.classList.add("titulo-navideno-centrado");
            }

            if (texto === "6058-4497") {
                titulo.classList.add("sinpe-destacado-dorado");
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", aplicarAjustesNavidenos);
    } else {
        aplicarAjustesNavidenos();
    }
})();
