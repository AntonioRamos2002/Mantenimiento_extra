/**
 * Estimador de cotización preliminar (nuevo requisito perfectivo).
 * Los precios son referenciales para Pachuca y no sustituyen la visita técnica.
 */
(function (global) {
  const PRECIOS = {
    "Malla ciclónica": 380,
    "Concertina": 220,
    "Cerco eléctrico": 450,
    "Alambre de púas": 90,
    "Puertas y portones": 2800,
    "Reparación y mantenimiento": 150,
    "Otro / No estoy seguro": 200
  };

  const Estimator = {
    precioUnitario(servicio) {
      return PRECIOS[servicio] || 0;
    },
    calcular(servicio, metros) {
      const unit = this.precioUnitario(servicio);
      const m = Number(metros);
      if (!unit || !Number.isFinite(m) || m < 1) {
        return { ok: false, total: 0, detalle: "Faltan servicio o metros." };
      }
      const esPieza = servicio === "Puertas y portones";
      const total = esPieza ? unit * Math.max(1, Math.round(m / 20) || 1) : unit * m;
      return {
        ok: true,
        unitario: unit,
        metros: m,
        total,
        moneda: "MXN",
        nota: esPieza
          ? "Estimado por vano de acceso (aprox. cada 20 m)."
          : "Estimado por metro lineal, sin visita ni cimentación especial."
      };
    },
    formatear(n) {
      return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);
    }
  };

  global.CercoSeguro = global.CercoSeguro || {};
  global.CercoSeguro.Estimator = Estimator;
})(window);
