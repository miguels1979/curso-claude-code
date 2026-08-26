const { isValidEmail } = require('./emailValidator');

describe('isValidEmail', () => {
  test('rechaza dominios sin nombre de host', () => {
    expect(isValidEmail('usuario@.com')).toBe(false);
  });

  test('rechaza dominios terminados en punto', () => {
    expect(isValidEmail('usuario@dominio.')).toBe(false);
  });

  test('rechaza emails sin parte local', () => {
    expect(isValidEmail('@dominio.com')).toBe(false);
  });

  test('rechaza dominios que empiezan con guion', () => {
    expect(isValidEmail('usuario@-dominio.com')).toBe(false);
  });

  test('acepta emails con formato válido', () => {
    expect(isValidEmail('usuario@dominio.com')).toBe(true);
    expect(isValidEmail('nombre.apellido@sub.dominio.co')).toBe(true);
  });

  test('rechaza valores no-string, vacíos o solo espacios', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('   ')).toBe(false);
    expect(isValidEmail(null)).toBe(false);
    expect(isValidEmail(undefined)).toBe(false);
  });
});
