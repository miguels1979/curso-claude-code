/**
 * Valida el formato de una dirección de email.
 *
 * Antes de este fix, la regex usada era:
 *   /^[^\s@]+@[^\s@]+\.[^\s@]+$/
 * que aceptaba incorrectamente direcciones como "usuario@.com",
 * "usuario@dominio." o "@dominio.com" porque no exigía contenido
 * real en las etiquetas del dominio.
 */
const EMAIL_REGEX =
  /^[^\s@]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

function isValidEmail(email) {
  if (typeof email !== 'string' || email.trim() === '') {
    return false;
  }
  return EMAIL_REGEX.test(email);
}

module.exports = { isValidEmail };
