const STORAGE_KEY = "todo-app-items";

const todayLabel = document.getElementById("todayLabel");
const todayList = document.getElementById("todayList");
const allList = document.getElementById("allList");
const todayCount = document.getElementById("todayCount");
const allCount = document.getElementById("allCount");
const todayEmpty = document.getElementById("todayEmpty");
const allEmpty = document.getElementById("allEmpty");

const addTodoBtn = document.getElementById("addTodoBtn");
const modalOverlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const cancelBtn = document.getElementById("cancelBtn");
const todoForm = document.getElementById("todoForm");
const modalTitleEl = document.getElementById("modalTitle");
const todoTitle = document.getElementById("todoTitle");
const todoDetail = document.getElementById("todoDetail");
const todoDate = document.getElementById("todoDate");
const submitBtn = document.getElementById("submitBtn");

let todos = loadTodos();
let modalMode = "add";

function loadTodos() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateStr) {
  const date = new Date(dateStr + "T00:00:00");
  const options = { year: "numeric", month: "long", day: "numeric", weekday: "short" };
  return date.toLocaleDateString("ko-KR", options);
}

function formatTodayLabel() {
  const now = new Date();
  const options = { year: "numeric", month: "long", day: "numeric", weekday: "long" };
  todayLabel.textContent = now.toLocaleDateString("ko-KR", options);
}

function setModalMode(mode) {
  modalMode = mode;
  const isView = mode === "view";

  modalOverlay.classList.toggle("view-mode", isView);
  modalTitleEl.textContent = isView ? "할 일 상세" : "새로운 할 일";
  cancelBtn.textContent = isView ? "닫기" : "취소";
  submitBtn.hidden = isView;

  todoTitle.readOnly = isView;
  todoDetail.readOnly = isView;
  todoDate.readOnly = isView;
}

function openAddModal() {
  setModalMode("add");
  todoForm.reset();
  todoDate.value = getTodayString();
  modalOverlay.classList.add("open");
  modalOverlay.setAttribute("aria-hidden", "false");
  todoTitle.focus();
}

function openDetailModal(todo) {
  setModalMode("view");
  todoTitle.value = todo.title;
  todoDetail.value = todo.detail || "";
  todoDate.value = todo.date;
  modalOverlay.classList.add("open");
  modalOverlay.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modalOverlay.classList.remove("open");
  modalOverlay.setAttribute("aria-hidden", "true");
  setModalMode("add");
}

function createTodoItem(todo, isTodaySection) {
  const li = document.createElement("li");
  li.className = "todo-item" + (todo.completed ? " completed" : "");
  li.dataset.id = todo.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-checkbox";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", () => toggleTodo(todo.id));
  checkbox.addEventListener("click", (e) => e.stopPropagation());

  const content = document.createElement("div");
  content.className = "todo-content";
  content.addEventListener("click", () => openDetailModal(todo));

  const title = document.createElement("div");
  title.className = "todo-title";
  title.textContent = todo.title;

  content.appendChild(title);

  if (todo.detail) {
    const detail = document.createElement("div");
    detail.className = "todo-detail";
    detail.textContent = todo.detail;
    content.appendChild(detail);
  }

  const dateEl = document.createElement("div");
  dateEl.className = "todo-date" + (isTodaySection ? " today" : "");
  dateEl.textContent = formatDisplayDate(todo.date);
  content.appendChild(dateEl);

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "todo-delete";
  deleteBtn.setAttribute("aria-label", "삭제");
  deleteBtn.textContent = "×";
  deleteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    deleteTodo(todo.id);
  });

  li.appendChild(checkbox);
  li.appendChild(content);
  li.appendChild(deleteBtn);

  return li;
}

function sortTodos(list) {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.createdAt - b.createdAt;
  });
}

function render() {
  const today = getTodayString();
  const todayTodos = sortTodos(todos.filter((t) => t.date === today));
  const allTodos = sortTodos(todos);

  todayList.innerHTML = "";
  allList.innerHTML = "";

  todayTodos.forEach((todo) => {
    todayList.appendChild(createTodoItem(todo, true));
  });

  allTodos.forEach((todo) => {
    allList.appendChild(createTodoItem(todo, todo.date === today));
  });

  todayCount.textContent = todayTodos.length;
  allCount.textContent = allTodos.length;

  todayEmpty.classList.toggle("visible", todayTodos.length === 0);
  allEmpty.classList.toggle("visible", allTodos.length === 0);
}

function addTodo(title, detail, date) {
  const todo = {
    id: crypto.randomUUID(),
    title: title.trim(),
    detail: detail.trim(),
    date,
    completed: false,
    createdAt: Date.now(),
  };
  todos.push(todo);
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

addTodoBtn.addEventListener("click", openAddModal);
modalClose.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalOverlay.classList.contains("open")) {
    closeModal();
  }
});

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (modalMode === "view") return;

  const title = todoTitle.value;
  const detail = todoDetail.value;
  const date = todoDate.value;

  if (!title.trim() || !date) return;

  addTodo(title, detail, date);
  closeModal();
});

formatTodayLabel();
render();
