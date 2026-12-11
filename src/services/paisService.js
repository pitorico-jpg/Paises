const repository = require('../repositories/paisRepository');
const { NotFoundError, ValidationError } = require('../errors');

const textFields = {
  nombre: { label: 'El nombre', max: 100 },
  capital: { label: 'La capital', max: 100 },
  continente: { label: 'El continente', max: 60 },
};

function parseId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError('El identificador debe ser un entero positivo.');
  }
  return id;
}

function validateCountry(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ValidationError('Envía los datos del país como un objeto.');
  }

  const country = {};
  for (const [field, rules] of Object.entries(textFields)) {
    const value = typeof input[field] === 'string' ? input[field].trim() : '';
    if (!value) throw new ValidationError(`${rules.label} es obligatorio.`);
    if (value.length > rules.max) {
      throw new ValidationError(`${rules.label} no puede superar ${rules.max} caracteres.`);
    }
    country[field] = value;
  }

  if (input.poblacion === undefined || input.poblacion === null || input.poblacion === '') {
    throw new ValidationError('La población es obligatoria.');
  }
  const population = Number(input.poblacion);
  if (!Number.isSafeInteger(population) || population < 0) {
    throw new ValidationError('La población debe ser un entero igual o mayor que cero.');
  }
  country.poblacion = population;
  return country;
}

async function list(search) {
  return repository.findAll(typeof search === 'string' ? search.trim() : '');
}

async function get(id) {
  const country = await repository.findById(parseId(id));
  if (!country) throw new NotFoundError('No se encontró el país solicitado.');
  return country;
}

async function create(input) {
  return repository.create(validateCountry(input));
}

async function update(id, input) {
  const country = await repository.update(parseId(id), validateCountry(input));
  if (!country) throw new NotFoundError('No se encontró el país solicitado.');
  return country;
}

async function remove(id) {
  const deleted = await repository.remove(parseId(id));
  if (!deleted) throw new NotFoundError('No se encontró el país solicitado.');
}

module.exports = { create, get, list, remove, update, validateCountry };