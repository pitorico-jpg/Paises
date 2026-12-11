const test = require('node:test');
const assert = require('node:assert/strict');
const { validateCountry } = require('../src/services/paisService');
const { ValidationError } = require('../src/errors');

test('normaliza los campos de texto y acepta una población válida', () => {
  assert.deepEqual(
    validateCountry({
      nombre: '  Chile ',
      capital: ' Santiago ',
      continente: ' América del Sur ',
      poblacion: '19600000',
    }),
    {
      nombre: 'Chile',
      capital: 'Santiago',
      continente: 'América del Sur',
      poblacion: 19600000,
    },
  );
});

test('rechaza campos obligatorios vacíos', () => {
  assert.throws(
    () => validateCountry({ nombre: '', capital: 'Lima', continente: 'América del Sur', poblacion: 1 }),
    ValidationError,
  );
});

test('rechaza poblaciones negativas o no enteras', () => {
  for (const poblacion of [-1, 1.5, 'desconocida', '']) {
    assert.throws(
      () => validateCountry({ nombre: 'Perú', capital: 'Lima', continente: 'América del Sur', poblacion }),
      ValidationError,
    );
  }
});