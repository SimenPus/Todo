const API = "/todos";

const listEl = document.getElementById("todo-list");
const formEl = document.getElementById("todo-form");
const inputEl = document.getElementById("todo-input");

// Hent todos fra server
async function loadTodos() {
  const res = await fetch(API);
  const todos = await res.json();
  renderTodos(todos);
}

// Render liste
function renderTodos(todos) {
  listEl.innerHTML = "";

  for (const todo of todos) {
    const li = document.createElement("li");
    if (todo.completed) li.classList.add("completed");

    const left = document.createElement("div");
    left.className = "todo-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const span = document.createElement("span");
    span.textContent = todo.title;

    // Dobbelklikk for å redigere
    span.addEventListener("dblclick", () => editTodo(todo));

    left.appendChild(checkbox);
    left.appendChild(span);

    const delBtn = document.createElement("button");
    delBtn.textContent = "Slett";
    delBtn.className = "delete-btn";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    li.appendChild(left);
    li.appendChild(delBtn);
    listEl.appendChild(li);
  }
}

// Legg til todo
formEl.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = inputEl.value.trim();
  if (!title) return;

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  inputEl.value = "";
  loadTodos();
});

// Toggle completed
async function toggleTodo(id) {
  await fetch(`${API}/${id}/toggle`, {
    method: "PATCH",
  });
  loadTodos();
}

// Slett
async function deleteTodo(id) {
  await fetch(`${API}/${id}`, {
    method: "DELETE",
  });
  loadTodos();
}

// Rediger tittel
async function editTodo(todo) {
  const ny = prompt("Ny tittel:", todo.title);
  if (!ny || !ny.trim()) return;

  await fetch(`${API}/${todo.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: ny.trim() }),
  });

  loadTodos();
}

// Start
loadTodos();
