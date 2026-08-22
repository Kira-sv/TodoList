const SUPABASE_URL = 'https://csggoztuenphubllukxv.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gtyWgkb2WSMvhuaLIWuvNw_oPpVDSyg';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const todoForm = document.getElementById('todo-form');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');
const taskStatusInput = document.getElementById('task-status');
const todoList = document.getElementById('todo-list');

// Fetch and display tasks
async function fetchTodos() {
  const { data: todos, error } = await supabaseClient
    .from('todos')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Error fetching tasks:', error.message);
    return;
  }

  todoList.innerHTML = '';
  todos.forEach(todo => renderTodo(todo));
}

// Render task card
function renderTodo(todo) {
  const item = document.createElement('div');
  item.className = 'task-item';

  const title = escapeHtml(todo.title);
  const description = todo.description ? `<p>${escapeHtml(todo.description)}</p>` : '';

  item.innerHTML = `
    <div class="task-info">
      <h4>${title}</h4>
      ${description}
      <span class="status-badge status-${todo.status}">${todo.status}</span>
    </div>
    <div class="action-buttons">
      <button class="edit-btn">Toggle Status</button>
      <button class="delete-btn">Banish</button>
    </div>
  `;

  // Toggle status event listener
  const editBtn = item.querySelector('.edit-btn');
  editBtn.addEventListener('click', () => toggleStatus(todo.id, todo.status));

  // Delete event listener
  const deleteBtn = item.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

  todoList.appendChild(item);
}

// Toggle status between Pending and Completed in Supabase
async function toggleStatus(id, currentStatus) {
  const newStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';

  const { error } = await supabaseClient
    .from('todos')
    .update({ status: newStatus })
    .eq('id', id);

  if (error) {
    console.error('Error updating status:', error.message);
  } else {
    fetchTodos();
  }
}

// Delete task from Supabase
async function deleteTodo(id) {
  const { error } = await supabaseClient
    .from('todos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting task:', error.message);
  } else {
    fetchTodos();
  }
}

// Escape HTML inputs
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
}

// Submit form listener
todoForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = taskTitleInput.value.trim();
  const description = taskDescInput.value.trim();
  const status = taskStatusInput.value;

  if (!title) return;

  const { error } = await supabaseClient
    .from('todos')
    .insert([{ title, description, status }]);

  if (error) {
    console.error('Error inserting task:', error.message);
  } else {
    taskTitleInput.value = '';
    taskDescInput.value = '';
    taskStatusInput.value = 'Pending';
    fetchTodos();
  }
});

// Load tasks on init
fetchTodos();