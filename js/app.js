let tasks = loadTasks();
let editingTaskId = null;
const taskForm = document.querySelector("#task-form");
const taskTitleInput = document.querySelector("#task-title");
const taskPriorityInput = document.querySelector("#task-priority");
const taskList = document.querySelector("#task-list");
const searchInput = document.querySelector("#search-input");
const statusFilter = document.querySelector("#status-filter");
const totalCount = document.querySelector("#total-count");
const pendingCount = document.querySelector("#pending-count");
const completedCount = document.querySelector("#completed-count");
const emptyMessage = document.querySelector("#empty-message");
const resultCount = document.querySelector("#result-count");
const formHeading = document.querySelector("#form-heading");
const submitButton = document.querySelector("#submit-button");
const cancelEditButton = document.querySelector("#cancel-edit");
const formMessage = document.querySelector("#form-message");
function createId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function showMessage(message = "") {
    formMessage.textContent = message;
}
function persistAndRender() {
    const saved = saveTasks(tasks);
    showMessage(saved ? "" : "Changes could not be saved in this browser.");
    renderTasks();
}
function resetForm() {
    taskForm.reset();
    taskPriorityInput.value = "Medium";
    editingTaskId = null;
    formHeading.textContent = "Add a task";
    submitButton.textContent = "Add task";
    cancelEditButton.hidden = true;
    showMessage("");
}
function updateCounters() {
    const completed = tasks.filter(task => task.completed).length;
    totalCount.textContent = tasks.length;
    completedCount.textContent = completed;
    pendingCount.textContent = tasks.length - completed;
}
function makeActionButton(label, action, id, extraClass = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.action = action;
    button.dataset.id = id;
    if (extraClass) button.className = extraClass;
    return button;
}
function renderTasks() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedFilter = statusFilter.value;
    const visibleTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(query);
        const matchesStatus =
            selectedFilter === "all" ||
            (selectedFilter === "completed" && task.completed) ||
            (selectedFilter === "pending" && !task.completed);
        return matchesSearch && matchesStatus;
    });
    taskList.replaceChildren();
    visibleTasks.forEach(task => {
        const item = document.createElement("li");
        item.className = "task-item";
        const main = document.createElement("div");
        main.className = "task-main";
        const title = document.createElement("p");
        title.className = "task-title";
        title.textContent = task.title;
        if (task.completed) title.classList.add("is-complete");
        const meta = document.createElement("p");
        meta.className = "task-meta";
        const dateText = new Date(task.createdAt).toLocaleDateString();
        meta.textContent = `Created ${dateText}`;
        const priority = document.createElement("span");
        priority.className = `priority ${task.priority.toLowerCase()}`;
        priority.textContent = task.priority;
        meta.append(" ", priority);
        main.append(title, meta);
        const actions = document.createElement("div");
        actions.className = "task-actions";
        actions.append(
            makeActionButton(task.completed ? "Undo" : "Complete", "toggle", task.id),
            makeActionButton("Edit", "edit", task.id),
            makeActionButton("Delete", "delete", task.id, "delete-button")
        );
        item.append(main, actions);
        taskList.append(item);
    });
    emptyMessage.hidden = visibleTasks.length > 0;
    emptyMessage.textContent = tasks.length === 0
        ? "No tasks yet. Add your first task above."
        : "No tasks match your search or filter.";
    resultCount.textContent = `${visibleTasks.length} shown`;
    updateCounters();
}
taskForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = taskTitleInput.value.trim();
    const priority = taskPriorityInput.value;
    if (!title) {
        showMessage("Enter a task title before saving.");
        taskTitleInput.focus();
        return;
    }
    if (editingTaskId) {
        const existingTask = tasks.find(task => task.id === editingTaskId);
        if (!existingTask) {
            resetForm();
            showMessage("That task could not be found. Please try again.");
            return;
        }
        existingTask.title = title;
        existingTask.priority = priority;
    } else {
        tasks.push({
            id: createId(),
            title,
            priority,
            completed: false,
            createdAt: new Date().toISOString()
        });
    }
    resetForm();
    persistAndRender();
});
taskList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { action, id } = button.dataset;
    const task = tasks.find(item => item.id === id);
    if (!task) return;
    if (action === "toggle") {
        task.completed = !task.completed;
        persistAndRender();
    }
    if (action === "edit") {
        editingTaskId = task.id;
        taskTitleInput.value = task.title;
        taskPriorityInput.value = task.priority;
        formHeading.textContent = "Edit task";
        submitButton.textContent = "Save changes";
        cancelEditButton.hidden = false;
        showMessage("");
        taskTitleInput.focus();
    }
    if (action === "delete") {
        const confirmed = window.confirm(`Delete "${task.title}"?`);
        if (!confirmed) return;
        tasks = tasks.filter(item => item.id !== id);
        if (editingTaskId === id) resetForm();
        persistAndRender();
    }
});
cancelEditButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);
renderTasks();