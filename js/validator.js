/**
 * Módulo de validación (mantenimiento preventivo / perfectivo).
 * Centraliza reglas de negocio para el formulario de cotización.
 */
(function (global) {
  const Validator = {
    telefonoValido(valor) {
      const digitos = String(valor || "").replace(/\D/g, "");
      return digitos.length === 10 || (digitos.length === 12 && digitos.startsWith("52"));
    },
    emailValido(valor) {
      if (!valor) return true;
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(valor).trim());
    },
    nombreValido(valor) {
      return String(valor || "").trim().length >= 3;
    },
    servicioValido(valor) {
      return Boolean(String(valor || "").trim());
    },
    metrosValido(valor) {
      if (valor === "" || valor == null) return true;
      const n = Number(valor);
      return Number.isFinite(n) && n >= 1 && n <= 5000;
    },
    validarCotizacion(datos) {
      const errores = {};
      if (!this.nombreValido(datos.nombre)) errores.nombre = "Indica tu nombre completo (mínimo 3 caracteres).";
      if (!this.telefonoValido(datos.telefono)) errores.telefono = "El teléfono debe tener 10 dígitos.";
      if (!this.emailValido(datos.email)) errores.email = "El correo no tiene un formato válido.";
      if (!this.servicioValido(datos.servicio)) errores.servicio = "Selecciona un servicio.";
      if (!this.metrosValido(datos.metros)) errores.metros = "Los metros deben estar entre 1 y 5 000.";
      return { ok: Object.keys(errores).length === 0, errores };
    }
  };

  global.CercoSeguro = global.CercoSeguro || {};
  global.CercoSeguro.Validator = Validator;
})(window);
