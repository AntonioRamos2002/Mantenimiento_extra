/**
 * Repositorio de cotizaciones (capa de persistencia).
 * Usa localStorage como almacén local durante la migración a un backend.
 * Incluye retiro lógico (soft delete) según ISO/IEC/IEEE 14764.
 */
(function (global) {
  const KEY = "cercoseguro_quotes_v2";
  const LEGACY_KEYS = ["cercoseguro_quotes", "quotes"];

  function uid() {
    const n = Date.now().toString(36).toUpperCase();
    const r = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `CS-${n}-${r}`;
  }

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  }

  function write(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
  }

  const Store = {
    /**
     * Migración: incorpora datos de claves antiguas y las retira.
     */
    migrarDesdeLegacy() {
      const actual = read();
      let extra = [];
      LEGACY_KEYS.forEach((k) => {
        const raw = localStorage.getItem(k);
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) extra = extra.concat(parsed);
        } catch { /* ignore */ }
        localStorage.removeItem(k);
      });
      if (!extra.length) return actual;
      const merged = actual.concat(extra.map((q) => ({
        ...q,
        folio: q.folio || uid(),
        estado: q.estado || "migrada",
        retirado: Boolean(q.retirado)
      })));
      write(merged);
      return merged;
    },
    all(incluirRetirados) {
      this.migrarDesdeLegacy();
      const items = read();
      return incluirRetirados ? items : items.filter((q) => !q.retirado);
    },
    save(datos) {
      const items = this.all(true);
      const quote = {
        folio: uid(),
        nombre: String(datos.nombre || "").trim(),
        telefono: String(datos.telefono || "").trim(),
        email: String(datos.email || "").trim(),
        servicio: String(datos.servicio || "").trim(),
        metros: datos.metros ? Number(datos.metros) : null,
        mensaje: String(datos.mensaje || "").trim(),
        estimado: datos.estimado || null,
        creadoEn: new Date().toISOString(),
        estado: "nueva",
        retirado: false
      };
      items.push(quote);
      write(items);
      return quote;
    },
    actualizarEstado(folio, estado) {
      const items = this.all(true);
      const i = items.findIndex((q) => q.folio === folio);
      if (i < 0) return null;
      items[i].estado = estado;
      write(items);
      return items[i];
    },
    /**
     * Retiro: no borra físicamente; marca el registro y conserva trazabilidad.
     */
    retirar(folio, motivo) {
      const items = this.all(true);
      const i = items.findIndex((q) => q.folio === folio);
      if (i < 0) return null;
      items[i].retirado = true;
      items[i].estado = "retirada";
      items[i].motivoRetiro = motivo || "Retiro solicitado";
      items[i].retiradoEn = new Date().toISOString();
      write(items);
      return items[i];
    },
    /**
     * Purga definitiva (actividad de retiro / fin de vida del dato).
     */
    purgarRetiradas() {
      const vivos = this.all(true).filter((q) => !q.retirado);
      const eliminados = this.all(true).length - vivos.length;
      write(vivos);
      return eliminados;
    }
  };

  global.CercoSeguro = global.CercoSeguro || {};
  global.CercoSeguro.Store = Store;
})(window);
