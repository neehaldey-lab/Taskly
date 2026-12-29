const storage_key = "taskly_tasks";
const listKeys = ["todo", "inprogress", "done"];

const tasks = [
  { id: "1", title: "Write the homepage copy", notes: "Draft the hero text and three feature blurbs", priority: "High", bagdeClass: "badge theme-danger", dueDate: "Due Dec 22", list: "todo" },
  { id: "2", title: "Pick a colour palette", notes: "Choose 1 brand colour and 2 neutrals", priority: "Medium", bagdeClass: "badge theme-warning", dueDate: "Due Dec 23", list: "todo" },
  { id: "3", title: "Collect logo files", notes: "Ask the client for SVG and PNG versions", priority: "Low", bagdeClass: "badge theme-success", dueDate: "Due Dec 26", list: "todo" },
  { id: "4", title: "Build the navbar", notes: "Brand, three links and a button", priority: "High", bagdeClass: "badge theme-danger", dueDate: "Due Dec 20", list: "inprogress" },
  { id: "5", title: "Design the pricing cards", notes: "Brand, three links and a button", priority: "Medium", bagdeClass: "badge theme-warning", dueDate: "Due Dec 21", list: "inprogress" },
  { id: "6", title: "Setup the project folder", notes: "index.html, css and assets", priority: "Low", bagdeClass: "badge theme-success", dueDate: "Due Dec 17", list: "done" },
  { id: "7", title: "Add Bootstrap from the CDN", notes: "Three plans side by side", priority: "Low", bagdeClass: "badge theme-success", dueDate: "Due Dec 17", list: "done" },
  { id: "8", title: "Sketch the page on paper", notes: "Three plans side by side", priority: "Medium", bagdeClass: "badge theme-warning", dueDate: "Due Dec 18", list: "done" }
];

if (localStorage.getItem(storage_key) === null) {
  localStorage.setItem(storage_key, JSON.stringify(tasks));
}

function createCard(task, isDone = false) {
  const doneClass = isDone ? "task-done" : "";
  return `
    <article class="card task-card ${doneClass}" data-id="${task.id}">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <h3 class="card-title">${task.title}</h3>
          <span class="${task.bagdeClass}">${task.priority}</span>
        </div>
        <p class="task-desc">${task.notes}</p>
      </div>
      <div class="card-footer d-flex justify-content-between align-items-center">
        <span>${task.dueDate}</span>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline theme-primary btn-edit" data-id="${task.id}" data-bs-toggle="dialog" data-bs-target="#New">
            Edit
          </button>
          <button type="button" class="btn btn-outline theme-danger btn-delete" data-id="${task.id}" data-bs-toggle="dialog" data-bs-target="#deleteConfirmDialog">
            Delete
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderTasks() {
  const savedTasks = JSON.parse(localStorage.getItem(storage_key)) || [];
  listKeys.forEach((listKey) => {
    const container = document.getElementById(listKey);
    const filteredTasks = savedTasks.filter((task) => task.list === listKey);
    const isDone = listKey === "done";
    container.innerHTML = filteredTasks
      .map((task) => createCard(task, isDone))
      .join("");
  });
}

renderTasks();

const subtitle = document.getElementById('totalTasksText');
const statNumbers = {
  todo: document.getElementById('statToDo'),
  inprogress: document.getElementById('statInProgress'),
  done: document.getElementById('statDone')
};
const countPills = {
  todo: document.getElementById('countToDo'),
  inprogress: document.getElementById('countInProgress'),
  done: document.getElementById('countDone')
};
const columns = {
  todo: document.querySelector('[data-list="todo"]'),
  inprogress: document.querySelector('[data-list="inprogress"]'),
  done: document.querySelector('[data-list="done"]')
};

function updateCounts() {
  let total = 0;
  Object.entries(columns).forEach(([key, col]) => {
    const count = col.querySelectorAll('.task-card').length;
    total += count;
    if (statNumbers[key]) statNumbers[key].textContent = count;
    if (countPills[key]) countPills[key].textContent = count;
  });
  if (subtitle) {
    subtitle.textContent = `${total} ${total === 1 ? 'task' : 'tasks'} across 3 lists`;
  }
}

updateCounts();

const mainEl = document.querySelector('main');
const confirmDeleteBtn = document.querySelector('#confirmDeleteBtn');
const newTaskDialog = document.getElementById('New');
const newTaskForm = newTaskDialog.querySelector('form');
const addTaskBtn = document.getElementById('addTaskBtn');
const priorityGroup = document.getElementById('priorityGroup');

let cardToDelete = null;
let idToDelete = null;
let editingTaskId = null; 
let selectedPriority = 'Low';

const dateInput = document.getElementById('taskDuedate');
  const today = new Date();
  
  
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  
  dateInput.min = `${year}-${month}-${day}`;

function parseDueDateForInput(dueDateText) {
  if (!dueDateText || dueDateText === 'No due date') return '';
  const cleaned = dueDateText.replace('Due ', '').trim();
  const currentYear = new Date().getFullYear();
  const parsed = new Date(`${cleaned}, ${currentYear}`);
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDueDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(`${dateString}`);
  const options = { month: "short", day: "numeric" };
  const formatted = date.toLocaleDateString('en-US', options);
  return `Due ${formatted}`;
}


function resetModalState() {
  editingTaskId = null;
  newTaskForm.reset();
  selectedPriority = 'Low';
  priorityGroup.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
}


document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-bs-target="#New"]');
  if (trigger && !trigger.classList.contains('btn-edit')) {
    resetModalState();
  }
});

mainEl.addEventListener('click', (event) => {
  
  const deleteBtn = event.target.closest('.btn-delete');
  if (deleteBtn) {
    cardToDelete = deleteBtn.closest('.task-card');
    idToDelete = deleteBtn.getAttribute('data-id');
    return;
  }


  const editBtn = event.target.closest('.btn-edit');
  if (editBtn) {
    const taskId = editBtn.getAttribute('data-id');
    const savedTasks = JSON.parse(localStorage.getItem(storage_key)) || [];
    const taskToEdit = savedTasks.find((t) => t.id === taskId);

    if (!taskToEdit) return;

    editingTaskId = taskId;

  
    document.getElementById('taskTitle').value = taskToEdit.title;
    document.getElementById('taskNotes').value = taskToEdit.notes;
    document.getElementById('taskList').value = taskToEdit.list;
    document.getElementById('taskDuedate').value = parseDueDateForInput(taskToEdit.dueDate);

    
    selectedPriority = taskToEdit.priority;
    priorityGroup.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.priority === selectedPriority);
    });
  }
});

confirmDeleteBtn.addEventListener('click', () => {
  if (cardToDelete && idToDelete) {
    const savedTasks = JSON.parse(localStorage.getItem(storage_key)) || [];
    const updatedTasks = savedTasks.filter((task) => task.id !== idToDelete);
    localStorage.setItem(storage_key, JSON.stringify(updatedTasks));
    cardToDelete.remove();
    updateCounts();
    cardToDelete = null;
    idToDelete = null;
  }
});

if (priorityGroup) {
  priorityGroup.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    priorityGroup.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedPriority = btn.dataset.priority;
  });
}

if (addTaskBtn) {
  addTaskBtn.addEventListener('click', () => {
    const titleInput = document.getElementById('taskTitle');
    const notesInput = document.getElementById('taskNotes');
    const listInput = document.getElementById('taskList');
    const dueDateInput = document.getElementById('taskDuedate');

    const badges = {
      Low: 'badge theme-success',
      Medium: 'badge theme-warning',
      High: 'badge theme-danger'
    };

    const savedTasks = JSON.parse(localStorage.getItem(storage_key)) || [];

    if (editingTaskId) {
      
      const taskIndex = savedTasks.findIndex((t) => t.id === editingTaskId);
     
        savedTasks[taskIndex] = {
          ...savedTasks[taskIndex],
          title: titleInput.value,
          notes: notesInput.value,
          priority: selectedPriority,
          bagdeClass: badges[selectedPriority],
          dueDate: formatDueDate(dueDateInput.value),
          list: listInput.value
        };
      
    } else {
     
      const newTask = {
        id: Date.now().toString(),
        title: titleInput.value,
        notes: notesInput.value,
        priority: selectedPriority,
        bagdeClass: badges[selectedPriority],
        dueDate: formatDueDate(dueDateInput.value),
        list: listInput.value
      };
      savedTasks.push(newTask);
    }

    localStorage.setItem(storage_key, JSON.stringify(savedTasks));
    renderTasks();
    updateCounts();
    resetModalState();
  });
}
