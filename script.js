(function () {
  const STORAGE_KEY = "benjamin_todo_tasks_v1";

  let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  let currentFilter = "all";
  let editingId = null;

  const todoForm = document.getElementById("todo-form");
  const todoInput = document.getElementById("todo-input");
  const todoList = document.getElementById("todo-list");
  const taskCount = document.getElementById("task-count");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const filterButtons = document.querySelectorAll(".filter-btn");

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    tasks.unshift({
      id: Date.now().toString(),
      text: trimmed,
      completed: false
    });

    saveTasks();
    renderTasks();
  }

  function toggleTask(id) {
    tasks = tasks.map(function (task) {
      if (task.id === id) {
        return Object.assign({}, task, { completed: !task.completed });
      }
      return task;
    });

    saveTasks();
    renderTasks();
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (task) {
      return task.id !== id;
    });

    if (editingId === id) {
      editingId = null;
    }

    saveTasks();
    renderTasks();
  }

  function startEdit(id) {
    editingId = id;
    renderTasks();
  }

  function saveEdit(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) {
      deleteTask(id);
      return;
    }

    tasks = tasks.map(function (task) {
      if (task.id === id) {
        return Object.assign({}, task, { text: trimmed });
      }
      return task;
    });

    editingId = null;
    saveTasks();
    renderTasks();
  }

  function cancelEdit() {
    editingId = null;
    renderTasks();
  }

  function getFilteredTasks() {
    if (currentFilter === "active") {
      return tasks.filter(function (task) {
        return !task.completed;
      });
    }
    if (currentFilter === "completed") {
      return tasks.filter(function (task) {
        return task.completed;
      });
    }
    return tasks;
  }

  function updateStats() {
    const activeCount = tasks.filter(function (task) {
      return !task.completed;
    }).length;

    taskCount.textContent = activeCount + (activeCount === 1 ? " item left" : " items left");
  }

  function renderTasks() {
    todoList.innerHTML = "";
    const visibleTasks = getFilteredTasks();

    if (visibleTasks.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "empty-state";
      emptyLi.textContent = tasks.length === 0
        ? "No tasks yet. Add one above to get started."
        : "No tasks match this filter.";
      todoList.appendChild(emptyLi);
      updateStats();
      return;
    }

    visibleTasks.forEach(function (task) {
      const li = document.createElement("li");
      li.className = "todo-item" + (task.completed ? " completed" : "");

      const leftDiv = document.createElement("div");
      leftDiv.className = "todo-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute("aria-label", "Mark task as completed");
      checkbox.addEventListener("change", function () {
        toggleTask(task.id);
      });

      leftDiv.appendChild(checkbox);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "todo-actions";

      if (editingId === task.id) {
        const editInput = document.createElement("input");
        editInput.type = "text";
        editInput.className = "edit-input";
        editInput.value = task.text;
        editInput.setAttribute("aria-label", "Edit task text");

        editInput.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            saveEdit(task.id, editInput.value);
          } else if (e.key === "Escape") {
            cancelEdit();
          }
        });

        leftDiv.appendChild(editInput);

        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "action-btn";
        saveBtn.textContent = "Save";
        saveBtn.addEventListener("click", function () {
          saveEdit(task.id, editInput.value);
        });

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "action-btn";
        cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", cancelEdit);

        actionsDiv.appendChild(saveBtn);
        actionsDiv.appendChild(cancelBtn);

        setTimeout(function () {
          editInput.focus();
          editInput.setSelectionRange(editInput.value.length, editInput.value.length);
        }, 0);
      } else {
        const textSpan = document.createElement("span");
        textSpan.className = "todo-text";
        textSpan.textContent = task.text;
        textSpan.addEventListener("click", function () {
          toggleTask(task.id);
        });

        leftDiv.appendChild(textSpan);

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "action-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", function () {
          startEdit(task.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "action-btn delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", function () {
          deleteTask(task.id);
        });

        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);
      }

      li.appendChild(leftDiv);
      li.appendChild(actionsDiv);
      todoList.appendChild(li);
    });

    updateStats();
  }

  todoForm.addEventListener("submit", function (e) {
    e.preventDefault();
    addTask(todoInput.value);
    todoInput.value = "";
    todoInput.focus();
  });

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      currentFilter = btn.getAttribute("data-filter");
      renderTasks();
    });
  });

  clearCompletedBtn.addEventListener("click", function () {
    tasks = tasks.filter(function (task) {
      return !task.completed;
    });
    saveTasks();
    renderTasks();
  });

  renderTasks();
})();
