const taskInput = document.getElementById("taskInput");
const dueDateInput = document.getElementById("dueDateInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const dashboardAddBtn = document.querySelector(".add-btn");
const taskList = document.getElementById("taskList");
const priorityInput = document.getElementById("priorityInput");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const filterBtns = document.querySelectorAll(".filter-btn");
const tasksCounter = document.getElementById("tasksCounter");
const searchInput = document.getElementById("searchInput");
const sortBtns = document.querySelectorAll(".sort-btn");
const overdueTasks = document.getElementById("overdueTasks");
const completionRate = document.getElementById("completionRate");
const sidebarLinks = document.querySelectorAll(".sidebar-link");
const pages = document.querySelectorAll(".page");
const todayTasksList = document.getElementById("todayTasksList");
const calendarGrid = document.getElementById("calendarGrid");
const calendarTitle = document.getElementById("calendarTitle");
const clearTasksBtn = document.getElementById("clearTasksBtn");
const exportTasksBtn = document.getElementById("exportTasksBtn");

let editingIndex = null;

let currentFilter = "all";

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentSort = "default";

sidebarLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    const targetPage = link.dataset.page;

    localStorage.setItem("activePage", targetPage);

    showPage(targetPage);
  });
});

dashboardAddBtn.addEventListener("click", function () {
  localStorage.setItem("activePage", "tasksPage");

  showPage("tasksPage");

  taskInput.focus();
});

function showPage(targetPage) {
  sidebarLinks.forEach(function (item) {
    item.classList.remove("active-link");

    if (item.dataset.page === targetPage) {
      item.classList.add("active-link");
    }
  });

  pages.forEach(function (page) {
    page.classList.remove("active-page");
  });

  document.getElementById(targetPage).classList.add("active-page");
}

const savedPage = localStorage.getItem("activePage") || "dashboardPage";
showPage(savedPage);

addTaskBtn.addEventListener("click", addTask);

filterBtns.forEach(function (button) {
  button.addEventListener("click", function () {
    filterBtns.forEach(function (btn) {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    currentFilter = button.dataset.filter;

    renderTasks();
  });
});

sortBtns.forEach(function (button) {
  button.addEventListener("click", function () {
    if (currentSort === button.dataset.sort) {
      currentSort = "default";
      button.classList.remove("active");
    } else {
      sortBtns.forEach(function (btn) {
        btn.classList.remove("active");
      });

      currentSort = button.dataset.sort;
      button.classList.add("active");
    }

    renderTasks();
  });
});

taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

dueDateInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

searchInput.addEventListener("input", function () {
  renderTasks();
});

function addTask() {
  const taskText = taskInput.value.trim();
  const dueDate = dueDateInput.value;
  const priority = priorityInput.value;
  if (taskText === "") {
    alert("Please enter a task");
    return;
  }

  const task = {
    text: taskText,
    dueDate: dueDate,
    priority: priority,
    completed: false,
  };

  tasks.push(task);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  dueDateInput.value = "";
  priorityInput.value = "medium";
}

function renderTasks() {
  taskList.innerHTML = "";

  let searchText = searchInput.value.toLowerCase();

  let filteredTasks = tasks.filter(function (task) {
    const matchesSearch = task.text.toLowerCase().includes(searchText);

    if (currentFilter === "pending") {
      return task.completed === false && matchesSearch;
    }

    if (currentFilter === "completed") {
      return task.completed === true && matchesSearch;
    }

    return matchesSearch;
  });

  if (currentSort === "priority") {
    const priorityOrder = {
      high: 1,
      medium: 2,
      low: 3,
    };

    filteredTasks.sort(function (a, b) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  if (currentSort === "date") {
    filteredTasks.sort(function (a, b) {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  }

  if (currentSort === "overdue") {
    filteredTasks.sort(function (a, b) {
      return isOverdue(b) - isOverdue(a);
    });
  }

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `<p class="empty-message">No tasks yet.</p>`;
  }

  filteredTasks.forEach(function (task) {
    const index = tasks.indexOf(task);
    const priority = task.priority || "medium";

    const taskCard = document.createElement("div");
    taskCard.classList.add("task-card");
    taskCard.classList.add(priority);
    taskCard.setAttribute("draggable", "true");
    taskCard.dataset.index = index;

    if (task.completed) taskCard.classList.add("completed");
    if (isOverdue(task)) taskCard.classList.add("overdue");

    if (editingIndex === index) {
      taskCard.innerHTML = `
  <div class="edit-row">

    <input
      class="edit-input"
      type="text"
      value="${task.text}"
    />

    <input
      class="edit-date"
      type="date"
      value="${task.dueDate || ""}"
    />

    <select class="edit-priority">

      <option value="high" ${priority === "high" ? "selected" : ""}>
        🚩 High
      </option>

      <option value="medium" ${priority === "medium" ? "selected" : ""}>
        🟡 Medium
      </option>

      <option value="low" ${priority === "low" ? "selected" : ""}>
        🟢 Low
      </option>

    </select>

    <button class="save-btn">Save</button>
    <button class="cancel-btn">Cancel</button>

  </div>
`;
    } else {
      taskCard.innerHTML = `
      <div class="drag-handle">☰</div>
    <div class="task-info">
      <span>${task.text}</span>

      <small>
        <span class="priority-badge ${priority}">
          ${
            priority === "high"
              ? "🚩 High"
              : priority === "low"
                ? "🟢 Low"
                : "🟡 Medium"
          }
        </span>

        <span>|</span>

        <span class="task-date">
          ${formatDate(task.dueDate)}
        </span>

        ${isOverdue(task) ? `<span class="overdue-badge">⚠ Overdue</span>` : ""}
      </small>
    </div>

    <div class="task-buttons">
      <button class="edit-btn">✎</button>
      <button class="complete-btn">${task.completed ? "↩" : "✓"}</button>
      <button class="delete-btn">🗑</button>
    </div>
  `;
    }

    taskList.appendChild(taskCard);
    const dragHandle = taskCard.querySelector(".drag-handle");

    if (dragHandle) {
      taskCard.addEventListener("dragstart", function () {
        taskCard.classList.add("dragging");
      });

      taskCard.addEventListener("dragend", function () {
        taskCard.classList.remove("dragging");
        updateTaskOrder();
      });
    }

    const editBtn = taskCard.querySelector(".edit-btn");
    const completeBtn = taskCard.querySelector(".complete-btn");
    const deleteBtn = taskCard.querySelector(".delete-btn");
    const saveBtn = taskCard.querySelector(".save-btn");
    const cancelBtn = taskCard.querySelector(".cancel-btn");

    if (editBtn) {
      editBtn.addEventListener("click", function () {
        editingIndex = index;
        renderTasks();
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        const editInput = taskCard.querySelector(".edit-input");
        const newText = editInput.value.trim();
        const editDate = taskCard.querySelector(".edit-date");
        const editPriority = taskCard.querySelector(".edit-priority");

        if (newText === "") {
          alert("Task name cannot be empty");
          return;
        }

        tasks[index].text = newText;

        tasks[index].dueDate = editDate.value;
        tasks[index].priority = editPriority.value;

        editingIndex = null;
        saveTasks();
        renderTasks();
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", function () {
        editingIndex = null;
        renderTasks();
      });
    }

    if (completeBtn) {
      completeBtn.addEventListener("click", function () {
        tasks[index].completed = !tasks[index].completed;
        saveTasks();
        renderTasks();
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener("click", function () {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      });
    }
  });
  renderTodayTasks();
  function renderCalendar() {
    calendarGrid.innerHTML = "";

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    calendarTitle.textContent = now.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

      const dayBox = document.createElement("div");
      dayBox.classList.add("calendar-day");

      const dayTasks = tasks.filter(function (task) {
        return task.dueDate === dateString;
      });

      dayBox.innerHTML = `<div class="day-number">${day}</div>`;

      dayTasks.forEach(function (task) {
        const priority = task.priority || "medium";

        dayBox.innerHTML += `
        <div class="calendar-task ${priority}">
          ${task.text}
        </div>
      `;
      });

      calendarGrid.appendChild(dayBox);
    }
  }
  renderCalendar();
  updateStats();
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(task.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  return dueDate < today;
}

function renderTodayTasks() {
  const today = new Date().toISOString().split("T")[0];

  const todayTasks = tasks.filter(function (task) {
    return task.dueDate === today;
  });

  todayTasksList.innerHTML = "";

  if (todayTasks.length === 0) {
    todayTasksList.innerHTML = `<p class="empty-message">No tasks for today.</p>`;
    return;
  }

  todayTasks.forEach(function (task) {
    const priority = task.priority || "medium";

    const priorityText =
      priority === "high"
        ? "🚩 High"
        : priority === "low"
          ? "🟢 Low"
          : "🟡 Medium";

    todayTasksList.innerHTML += `
      <div class="dashboard-mini-task ${priority}">
        <h3>${task.text}</h3>
        <p>${priorityText}</p>
      </div>
    `;
  });
}

function formatDate(date) {
  if (!date) {
    return "No due date";
  }

  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;

  totalTasks.textContent = total;
  completedTasks.textContent = completed;
  pendingTasks.textContent = total - completed;
  tasksCounter.textContent = total;
  const overdue = tasks.filter(function (task) {
    return isOverdue(task);
  }).length;

  overdueTasks.textContent = overdue;

  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  completionRate.textContent = `${rate}%`;
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

renderTasks();

taskList.addEventListener("dragover", function (event) {
  event.preventDefault();

  const draggingTask = document.querySelector(".dragging");

  if (!draggingTask) return;

  const afterElement = getDragAfterElement(taskList, event.clientY);

  if (afterElement == null) {
    taskList.appendChild(draggingTask);
  } else {
    taskList.insertBefore(draggingTask, afterElement);
  }
});

clearTasksBtn.addEventListener("click", function () {
  const confirmDelete = confirm("Are you sure you want to delete all tasks?");

  if (confirmDelete) {
    tasks = [];
    saveTasks();
    renderTasks();
  }
});

exportTasksBtn.addEventListener("click", function () {
  const tasksData = JSON.stringify(tasks, null, 2);

  const blob = new Blob([tasksData], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "tasks.json";

  link.click();

  URL.revokeObjectURL(url);
});

function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll(".task-card:not(.dragging)"),
  ];

  return draggableElements.reduce(
    function (closest, child) {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return {
          offset: offset,
          element: child,
        };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY },
  ).element;
}

function updateTaskOrder() {
  const taskCards = document.querySelectorAll(".task-card");

  const newTasks = [];

  taskCards.forEach(function (card) {
    const oldIndex = Number(card.dataset.index);
    newTasks.push(tasks[oldIndex]);
  });

  tasks = newTasks;
  saveTasks();
  renderTasks();
}
