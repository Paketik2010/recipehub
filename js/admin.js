
const tableSelect = document.querySelector('#tableSelect');
const viewSelect = document.querySelector('#viewSelect');
const tableBox = document.querySelector('#tableBox');
const formBox = document.querySelector('#formBox');
const viewBox = document.querySelector('#viewBox');

let currentTable = '';
let currentColumns = [];
let editId = null;

async function api(params, body = null) {
  const url = '../server/admin.php?' + new URLSearchParams(params);
  const options = body ? { method: 'POST', body } : {};
  const response = await fetch(url, options);
  return response.json();
}

function renderTable(rows) {
  if (!rows.length) {
    tableBox.innerHTML = '<p class="api-note">В таблице пока нет данных.</p>';
    return;
  }

  const columns = Object.keys(rows[0]);
  tableBox.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>${columns.map((col) => `<th>${col}</th>`).join('')}<th>Действия</th></tr>
        </thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              ${columns.map((col) => `<td>${row[col] ?? ''}</td>`).join('')}
              <td>
                <div class="table-actions">
                  <button class="small-btn" data-edit='${JSON.stringify(row).replaceAll("'", "&apos;")}'>Изменить</button>
                  <button class="small-btn danger" data-delete="${row.id}">Удалить</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderForm(row = {}) {
  formBox.innerHTML = `
    <form id="adminForm" class="admin-form-grid">
      ${editId ? `<input type="hidden" name="id" value="${editId}">` : ''}
      ${currentColumns.map((col) => `
        <label>${col}
          <textarea name="${col}" rows="2">${row[col] ?? ''}</textarea>
        </label>
      `).join('')}
      <div style="align-self:end">
        <button class="button primary" type="submit">${editId ? 'Сохранить' : 'Добавить'}</button>
      </div>
    </form>`;
}

async function loadTable() {
  currentTable = tableSelect.value;
  editId = null;
  const data = await api({ action: 'table', table: currentTable });
  currentColumns = data.columns || [];
  renderForm();
  renderTable(data.rows || []);
}

async function loadView() {
  const data = await api({ action: 'view', view: viewSelect.value });
  const rows = data.rows || [];
  if (!rows.length) {
    viewBox.innerHTML = '<p class="api-note">Нет данных для просмотра.</p>';
    return;
  }

  const columns = Object.keys(rows[0]);
  viewBox.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead><tr>${columns.map((col) => `<th>${col}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows.map((row) => `<tr>${columns.map((col) => `<td>${row[col] ?? ''}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (!tableSelect) return;
  loadTable();
  loadView();
});

tableSelect?.addEventListener('change', loadTable);
viewSelect?.addEventListener('change', loadView);

document.addEventListener('submit', async (event) => {
  if (event.target.id !== 'adminForm') return;
  event.preventDefault();

  const data = new FormData(event.target);
  data.append('table', currentTable);
  data.append('action', editId ? 'update' : 'create');

  await fetch('../server/admin.php', { method: 'POST', body: data });
  await loadTable();
});

document.addEventListener('click', async (event) => {
  const edit = event.target.closest('[data-edit]');
  if (edit) {
    const row = JSON.parse(edit.dataset.edit.replaceAll('&apos;', "'"));
    editId = row.id;
    renderForm(row);
    return;
  }

  const del = event.target.closest('[data-delete]');
  if (del && confirm('Удалить запись?')) {
    const data = new FormData();
    data.append('action', 'delete');
    data.append('table', currentTable);
    data.append('id', del.dataset.delete);
    await fetch('../server/admin.php', { method: 'POST', body: data });
    await loadTable();
  }
});
