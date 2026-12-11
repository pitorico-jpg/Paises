const rows = document.querySelector('#country-rows');
const count = document.querySelector('#country-count');
const status = document.querySelector('#table-status');
const searchInput = document.querySelector('#search-input');
const dialog = document.querySelector('#country-dialog');
const form = document.querySelector('#country-form');
const formError = document.querySelector('#form-error');
const toast = document.querySelector('#toast');
let searchTimer;
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function formatPopulation(value) {
  return new Intl.NumberFormat('es').format(Number(value));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (response.status === 204) return null;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'No se pudo completar la operación.');
  return result.data;
}

function renderCountries(countries) {
  count.textContent = countries.length;
  if (countries.length === 0) {
    rows.innerHTML = '<tr><td class="table-message" colspan="5">No hay países para mostrar. Añade un registro o cambia la búsqueda.</td></tr>';
    status.textContent = '0 REGISTROS';
    return;
  }

  rows.innerHTML = countries.map((country) => {
    const safeName = escapeHtml(country.nombre);
    const initial = escapeHtml(country.nombre.trim().slice(0, 1).toUpperCase());
    return `<tr>
      <td><span class="country-initial" aria-hidden="true">${initial}</span><span class="country-name">${safeName}</span></td>
      <td>${escapeHtml(country.capital)}</td>
      <td class="continent-cell">${escapeHtml(country.continente)}</td>
      <td class="population-cell">${formatPopulation(country.poblacion)}</td>
      <td class="actions-cell">
        <button class="icon-button edit" type="button" data-action="edit" data-id="${country.id}" aria-label="Editar ${safeName}" title="Editar">↗</button>
        <button class="icon-button delete" type="button" data-action="delete" data-id="${country.id}" aria-label="Eliminar ${safeName}" title="Eliminar">×</button>
      </td>
    </tr>`;
  }).join('');
  status.textContent = `${countries.length} ${countries.length === 1 ? 'REGISTRO' : 'REGISTROS'}`;
}

async function loadCountries(search = '') {
  status.textContent = 'ACTUALIZANDO';
  try {
    const data = await request(`/api/paises?q=${encodeURIComponent(search)}`);
    renderCountries(data);
  } catch (error) {
    rows.innerHTML = `<tr><td class="table-message" colspan="5">${escapeHtml(error.message)} Revisa la conexión con MySQL.</td></tr>`;
    count.textContent = '—';
    status.textContent = 'ERROR DE CONEXIÓN';
  }
}

function openForm(country = null) {
  form.reset();
  formError.hidden = true;
  formError.textContent = '';
  document.querySelector('#country-id').value = country?.id || '';
  document.querySelector('#nombre').value = country?.nombre || '';
  document.querySelector('#capital').value = country?.capital || '';
  document.querySelector('#continente').value = country?.continente || '';
  document.querySelector('#poblacion').value = country?.poblacion ?? '';
  const editing = Boolean(country);
  document.querySelector('#dialog-title').textContent = editing ? 'Editar país' : 'Añadir país';
  document.querySelector('#form-mode').textContent = editing ? 'EDICIÓN' : 'NUEVO';
  document.querySelector('.save-label').textContent = editing ? 'Guardar cambios' : 'Guardar país';
  dialog.showModal();
  document.querySelector('#nombre').focus();
}

document.querySelector('#add-country').addEventListener('click', () => openForm());
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => dialog.close());

searchInput.addEventListener('input', () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => loadCountries(searchInput.value), 220);
});

document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !dialog.open && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === 'Escape' && dialog.open) dialog.close();
});

rows.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  try {
    if (action === 'edit') {
      openForm(await request(`/api/paises/${id}`));
      return;
    }
    const country = await request(`/api/paises/${id}`);
    if (!window.confirm(`¿Eliminar ${country.nombre} del registro?`)) return;
    await request(`/api/paises/${id}`, { method: 'DELETE' });
    showToast(`${country.nombre} fue eliminado.`);
    await loadCountries(searchInput.value);
  } catch (error) {
    showToast(error.message);
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.hidden = true;
  const id = document.querySelector('#country-id').value;
  const payload = {
    nombre: document.querySelector('#nombre').value,
    capital: document.querySelector('#capital').value,
    continente: document.querySelector('#continente').value,
    poblacion: document.querySelector('#poblacion').value,
  };
  const saveButton = document.querySelector('#save-country');
  saveButton.disabled = true;
  try {
    await request(id ? `/api/paises/${id}` : '/api/paises', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    dialog.close();
    showToast(id ? 'Cambios guardados.' : 'País añadido al registro.');
    await loadCountries(searchInput.value);
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
  } finally {
    saveButton.disabled = false;
  }
});

loadCountries();