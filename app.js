/**********************
 * APP DE TAREAS
 **********************/
const tbody = document.getElementById('task-tbody');
const form = document.getElementById('task-form');
const filterPriority = document.getElementById('filter-priority');
const searchInput = document.getElementById('search');
const clearAllBtn = document.getElementById('clear-all');

const STORAGE_KEY = 'calidad_app_tasks_v1';

const getTasks = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
const setTasks = (tasks) => localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));

function renderTasks() {
  const q = (searchInput.value || '').toLowerCase().trim();
  const p = filterPriority.value;
  const tasks = getTasks();

  const filtered = tasks.filter(t => {
    const byP = p ? t.priority === p : true;
    const byQ = q ? t.title.toLowerCase().includes(q) : true;
    return byP && byQ;
  });

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Sin tareas</td></tr>`;
    return;
  }

  filtered.forEach((t, idx) => {
    const badge = t.done
      ? `<span class="badge bg-success badge-status">Completada</span>`
      : `<span class="badge bg-secondary badge-status">Pendiente</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(t.title)}</td>
      <td>${t.due}</td>
      <td>${t.priority}</td>
      <td>${badge}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-success me-2" data-action="toggle" data-id="${t.id}">${t.done ? 'Desmarcar' : 'Marcar'}</button>
        <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${t.id}">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const due = document.getElementById('due').value;
  const priority = document.getElementById('priority').value;

  if (!title || !due || !priority) return;

  const tasks = getTasks();
  tasks.push({
    id: crypto.randomUUID(),
    title, due, priority,
    done: false,
    createdAt: new Date().toISOString()
  });
  setTasks(tasks);
  form.reset();
  renderTasks();
});

tbody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');
  const tasks = getTasks();
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;

  if (action === 'toggle') {
    tasks[idx].done = !tasks[idx].done;
  } else if (action === 'delete') {
    tasks.splice(idx, 1);
  }
  setTasks(tasks);
  renderTasks();
});

filterPriority.addEventListener('change', renderTasks);
searchInput.addEventListener('input', renderTasks);
clearAllBtn.addEventListener('click', () => {
  if (confirm('¿Borrar todas las tareas?')) {
    setTasks([]);
    renderTasks();
  }
});

renderTasks();

/**********************
 * MODELO DE EVALUACIÓN 0–5 (ISO/IEC 25010 – SIMPLE)
 * Métrica: Nota = Σ( peso_i * valor_i ) / Σ( pesos )
 * Pesos por defecto: Func=0.25, Usa=0.20, Conf=0.20, Efi=0.20, Mant=0.15
 **********************/
const evalForm = document.getElementById('eval-form');
const resultWrap = document.getElementById('eval-result');
const notaFinalEl = document.getElementById('nota-final');
const detalleEl = document.getElementById('detalle');
const btnEjemplo = document.getElementById('btn-ejemplo');

const PESOS = {
  func: 0.25,
  usa:  0.20,
  conf: 0.20,
  efi:  0.20,
  mant: 0.15
};

function calcularNota(valores) {
  const { func, usa, conf, efi, mant } = valores;
  const sumaPesos = Object.values(PESOS).reduce((a,b)=>a+b,0);
  const ponderado =
    func * PESOS.func +
    usa  * PESOS.usa  +
    conf * PESOS.conf +
    efi  * PESOS.efi  +
    mant * PESOS.mant;
  return (ponderado / sumaPesos);
}

function badgeClass(nota) {
  if (nota >= 4.0) return 'note-badge note-high';
  if (nota >= 3.0) return 'note-badge note-mid';
  return 'note-badge note-low';
}

evalForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const valores = {
    func: Number(document.getElementById('m-func').value),
    usa:  Number(document.getElementById('m-usa').value),
    conf: Number(document.getElementById('m-conf').value),
    efi:  Number(document.getElementById('m-efi').value),
    mant: Number(document.getElementById('m-mant').value),
  };

  const nota = Number(calcularNota(valores).toFixed(2));
  notaFinalEl.textContent = nota.toFixed(1);
  notaFinalEl.className = badgeClass(nota);

  detalleEl.innerHTML = `
    <div class="mt-3">
      <ul class="mb-2">
        <li>Funcionalidad: ${valores.func} (peso ${PESOS.func})</li>
        <li>Usabilidad: ${valores.usa} (peso ${PESOS.usa})</li>
        <li>Confiabilidad: ${valores.conf} (peso ${PESOS.conf})</li>
        <li>Eficiencia: ${valores.efi} (peso ${PESOS.efi})</li>
        <li>Mantenibilidad: ${valores.mant} (peso ${PESOS.mant})</li>
      </ul>
      <p class="small text-muted">Fórmula: Nota = Σ(peso_i × valor_i) / Σ(pesos).</p>
    </div>
  `;
  resultWrap.classList.remove('d-none');
});

btnEjemplo.addEventListener('click', () => {
  document.getElementById('m-func').value = 4;
  document.getElementById('m-usa').value  = 4;
  document.getElementById('m-conf').value = 4;
  document.getElementById('m-efi').value  = 5;
  document.getElementById('m-mant').value = 4;
});
