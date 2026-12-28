document.addEventListener('DOMContentLoaded', () => {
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

      if (statNumbers[key]) {
        statNumbers[key].textContent = count;
      }
      if (countPills[key]) {
        countPills[key].textContent = count;
      }
    });

    if (subtitle) {
      subtitle.textContent = `${total} ${total === 1 ? 'task' : 'tasks'} across 3 lists`;
    }
  }

  const mainEl = document.querySelector('main');
  if (mainEl) {
    mainEl.addEventListener('click', (event) => {
      const deleteBtn = event.target.closest('.btn-delete');
      if (!deleteBtn) return;

      const card = deleteBtn.closest('.task-card');
      if (card) {
        card.remove();
        updateCounts();
      }
    });
  }

  updateCounts();
});
