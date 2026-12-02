(function () {
  const WHATSAPP_NUMBER = "527711234567";
  const SEND_MODE = "whatsapp";
  const { Validator, Store, Estimator } = window.CercoSeguro;

  document.body.classList.add("has-announce");

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const header = document.getElementById("header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const toggle = document.getElementById("menuToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 80 + "ms";
      io.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  }

  const select = document.getElementById("servicio");
  document.querySelectorAll("[data-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.service;
      if (!select) return;
      [...select.options].forEach((o) => { if (o.text === val) select.value = o.text; });
      actualizarEstimado();
    });
  });

  const estServicio = document.getElementById("estServicio");
  const estMetros = document.getElementById("estMetros");
  const estOut = document.getElementById("estOut");
  function actualizarEstimado() {
    if (!estOut) return;
    const servicio = (estServicio && estServicio.value) || (select && select.value);
    const metros = (estMetros && estMetros.value) || (document.getElementById("metros") && document.getElementById("metros").value);
    const r = Estimator.calcular(servicio, metros);
    if (!r.ok) {
      estOut.innerHTML = "<strong>—</strong><p>Elige servicio y metros para ver un estimado referencial.</p>";
      return r;
    }
    estOut.innerHTML = `<strong>${Estimator.formatear(r.total)}</strong><p>${r.nota}</p>`;
    return r;
  }
  [estServicio, estMetros, select, document.getElementById("metros")].forEach((el) => {
    if (el) el.addEventListener("input", actualizarEstimado);
    if (el) el.addEventListener("change", actualizarEstimado);
  });
  actualizarEstimado();

  const banner = document.getElementById("privacyBanner");
  const accept = document.getElementById("acceptPrivacy");
  if (banner && !localStorage.getItem("cercoseguro_privacy_ok")) banner.classList.add("show");
  if (accept) {
    accept.addEventListener("click", () => {
      localStorage.setItem("cercoseguro_privacy_ok", "1");
      banner.classList.remove("show");
    });
  }

  const form = document.getElementById("quoteForm");
  const success = document.getElementById("formSuccess");
  if (!form) return;

  function mostrarErrores(errores) {
    form.querySelectorAll(".field").forEach((f) => f.classList.remove("error"));
    Object.keys(errores).forEach((name) => {
      const input = form.querySelector(`[name="${name}"]`);
      if (!input) return;
      const field = input.closest(".field");
      field.classList.add("error");
      const msg = field.querySelector(".field-error");
      if (msg) msg.textContent = errores[name];
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const hp = form.querySelector("[name='empresa_web']");
    if (hp && hp.value) return;

    const d = Object.fromEntries(new FormData(form));
    const result = Validator.validarCotizacion(d);
    if (!result.ok) {
      mostrarErrores(result.errores);
      return;
    }

    const estimado = Estimator.calcular(d.servicio, d.metros);
    const quote = Store.save({
      ...d,
      estimado: estimado.ok ? estimado.total : null
    });

    if (SEND_MODE === "whatsapp") {
      const msg =
        `Hola, quiero una cotización (folio ${quote.folio}):%0A` +
        `• Nombre: ${encodeURIComponent(d.nombre)}%0A` +
        `• Teléfono: ${encodeURIComponent(d.telefono)}%0A` +
        (d.email ? `• Correo: ${encodeURIComponent(d.email)}%0A` : "") +
        `• Servicio: ${encodeURIComponent(d.servicio)}%0A` +
        (d.metros ? `• Metros: ${encodeURIComponent(d.metros)}%0A` : "") +
        (estimado.ok ? `• Estimado: ${encodeURIComponent(Estimator.formatear(estimado.total))}%0A` : "") +
        (d.mensaje ? `• Detalles: ${encodeURIComponent(d.mensaje)}` : "");
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");
    }

    if (success) {
      success.classList.add("show");
      success.querySelector("[data-folio]").textContent = quote.folio;
    }
    form.reset();
    actualizarEstimado();
  });

  form.querySelectorAll("input, select, textarea").forEach((f) =>
    f.addEventListener("input", () => {
      const field = f.closest(".field");
      if (field) field.classList.remove("error");
    })
  );
})();
