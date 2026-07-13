

(function () {
  'use strict';

  const PAGE_SIZE = 8;
  let expenses = Storage.load();
  let managerPage = 1;
  let isSubmitting = false;

  const $ = (id) => document.getElementById(id);

  function makeId() {
    return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  function persist() {
    Storage.save(expenses);
  }


  function setRole(role) {
    document.querySelectorAll('.role-btn').forEach(btn => {
      const active = btn.dataset.role === role;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    $('employeeView').style.display = role === 'employee' ? 'grid' : 'none';
    $('managerView').style.display = role === 'manager' ? 'block' : 'none';
    if (role === 'manager') renderManager();
    else renderEmployee();
  }

  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', () => setRole(btn.dataset.role));
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('iconSun').style.display = theme === 'dark' ? 'none' : 'block';
    $('iconMoon').style.display = theme === 'dark' ? 'block' : 'none';
    Storage.saveTheme(theme);
    
    if ($('managerView').style.display !== 'none') renderCharts();
  }
  $('themeToggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
  applyTheme(Storage.loadTheme());


  const form = $('expenseForm');
  const fieldIds = ['employeeName', 'category', 'amount', 'date', 'description'];

  $('date').max = new Date().toISOString().slice(0, 10);

  $('description').addEventListener('input', () => {
    $('descCount').textContent = `${$('description').value.length} / 200`;
  });

  function clearErrors() {
    fieldIds.forEach(id => {
      $('err-' + id) && ($('err-' + id).textContent = '');
      $(id).classList.remove('invalid');
    });
  }

  function showErrors(errors) {
    Object.keys(errors).forEach(key => {
      const errEl = $('err-' + key);
      if (errEl) errEl.textContent = errors[key];
      const inputEl = $(key);
      if (inputEl) inputEl.classList.add('invalid');
    });
  }

  function resetForm() {
    form.reset();
    $('descCount').textContent = '0 / 200';
    $('editId').value = '';
    $('formTitle').textContent = 'Submit an expense';
    $('submitBtn').textContent = 'Submit expense';
    $('cancelEditBtn').style.display = 'none';
    clearErrors();
  }

  $('cancelEditBtn').addEventListener('click', resetForm);

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (isSubmitting) return; 

    clearErrors();
    const result = Validate.form({
      employeeName: $('employeeName').value,
      category: $('category').value,
      amount: $('amount').value,
      date: $('date').value,
      description: $('description').value
    });

    if (!result.ok) {
      showErrors(result.errors);
      UI.toast('Please fix the highlighted fields.', 'error');
      return;
    }

    isSubmitting = true;
    $('submitBtn').disabled = true;

    const editId = $('editId').value;

    if (editId) {
      const idx = expenses.findIndex(e => e.id === editId);
      if (idx === -1) {
        UI.toast('That expense no longer exists.', 'error');
      } else if (expenses[idx].status === 'Approved') {
        UI.toast('Approved expenses are locked and cannot be edited.', 'error');
      } else {
        expenses[idx] = {
          ...expenses[idx],
          ...result.values,
          status: 'Pending' 
        };
        persist();
        UI.toast('Expense updated.', 'success');
      }
    } else {
      expenses.unshift({
        id: makeId(),
        ...result.values,
        status: 'Pending',
        createdAt: Date.now()
      });
      persist();
      UI.toast('Expense submitted.', 'success');
    }

    resetForm();
    renderEmployee();

    setTimeout(() => {
      isSubmitting = false;
      $('submitBtn').disabled = false;
    }, 300);
  });

  function startEdit(id) {
    const e = expenses.find(x => x.id === id);
    if (!e) return;
    if (e.status === 'Approved') {
      UI.toast("Approved expenses can't be edited.", 'error');
      return;
    }
    $('employeeName').value = e.employeeName;
    $('category').value = e.category;
    $('amount').value = e.amount;
    $('date').value = e.date;
    $('description').value = e.description;
    $('descCount').textContent = `${e.description.length} / 200`;
    $('editId').value = e.id;
    $('formTitle').textContent = 'Edit expense';
    $('submitBtn').textContent = 'Update expense';
    $('cancelEditBtn').style.display = 'inline-block';
    clearErrors();
    $('expenseForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function deleteExpense(id) {
    const e = expenses.find(x => x.id === id);
    if (!e) return;
    if (e.status === 'Approved') {
      UI.toast("Approved expenses can't be deleted.", 'error');
      return;
    }
    UI.confirmModal('Delete this expense?', `${e.employeeName} · ${UI.formatMoney(e.amount)} — this can't be undone.`, () => {
      expenses = expenses.filter(x => x.id !== id);
      persist();
      renderEmployee();
      renderManager();
      UI.toast('Expense deleted.', 'success');
    });
  }


  function renderEmployee() {
    const nameFilter = $('myNameFilter').value.trim().toLowerCase();
    const container = $('employeeList');
    if (!nameFilter) {
      container.innerHTML = UI.emptyState('Type your name above to see your submissions.');
      return;
    }
    const mine = expenses.filter(e => e.employeeName.toLowerCase() === nameFilter);
    UI.renderList(container, mine, 'employee', 'No expenses submitted yet.');
  }

  $('myNameFilter').addEventListener('input', renderEmployee);

  $('employeeList').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.action === 'edit') startEdit(id);
    if (btn.dataset.action === 'delete') deleteExpense(id);
  });


  function getManagerFilterOpts() {
    return {
      search: $('searchInput').value,
      category: $('filterCategory').value,
      status: $('filterStatus').value,
      from: $('filterFrom').value,
      to: $('filterTo').value,
      sortBy: $('sortBy').value
    };
  }

  function renderCharts() {
    const filtered = Filters.apply(expenses, getManagerFilterOpts());
    Charts.updateAll(filtered);
  }

  function renderManager() {
    UI.renderStats($('statRow'), expenses);

    const filtered = Filters.apply(expenses, getManagerFilterOpts());
    $('resultCount').textContent = `${filtered.length} result${filtered.length === 1 ? '' : 's'}`;

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (managerPage > pageCount) managerPage = pageCount;
    const pageItems = filtered.slice((managerPage - 1) * PAGE_SIZE, managerPage * PAGE_SIZE);

    UI.renderList($('managerList'), pageItems, 'manager', 'No expenses match your filters.');
    UI.renderPagination($('pagination'), filtered.length, PAGE_SIZE, managerPage, (page) => {
      managerPage = page;
      renderManager();
    });

    Charts.updateAll(filtered);
  }

  ['searchInput', 'filterCategory', 'filterStatus', 'filterFrom', 'filterTo', 'sortBy'].forEach(id => {
    $(id).addEventListener('input', () => { managerPage = 1; renderManager(); });
    $(id).addEventListener('change', () => { managerPage = 1; renderManager(); });
  });

  $('resetFiltersBtn').addEventListener('click', () => {
    $('searchInput').value = '';
    $('filterCategory').value = '';
    $('filterStatus').value = '';
    $('filterFrom').value = '';
    $('filterTo').value = '';
    $('sortBy').value = 'newest';
    managerPage = 1;
    renderManager();
  });

  $('managerList').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const e = expenses.find(x => x.id === id);
    if (!e) return;

    if (btn.dataset.action === 'approve') {
      if (e.status === 'Approved') return;
      e.status = 'Approved';
      persist();
      renderManager();
      UI.toast(`Approved ${e.employeeName}'s expense.`, 'success');
    }
    if (btn.dataset.action === 'reject') {
      if (e.status === 'Approved' || e.status === 'Rejected') return;
      e.status = 'Rejected';
      persist();
      renderManager();
      UI.toast(`Rejected ${e.employeeName}'s expense.`, 'success');
    }
  });

  $('exportBtn').addEventListener('click', () => {
    const filtered = Filters.apply(expenses, getManagerFilterOpts());
    if (!filtered.length) {
      UI.toast('Nothing to export with current filters.', 'error');
      return;
    }
    const header = ['Employee', 'Category', 'Amount', 'Date', 'Status', 'Description'];
    const rows = filtered.map(e => [
      e.employeeName, e.category, e.amount, e.date, e.status, (e.description || '').replace(/\n/g, ' ')
    ]);
    const csv = [header, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    UI.toast('CSV exported.', 'success');
  });

  $('importInput').addEventListener('change', (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data)) throw new Error('Not an array');
        let added = 0;
        data.forEach(item => {
          const result = Validate.form({
            employeeName: item.employeeName,
            category: item.category,
            amount: item.amount,
            date: item.date,
            description: item.description || ''
          });
          if (result.ok) {
            expenses.unshift({
              id: makeId(),
              ...result.values,
              status: ['Pending', 'Approved', 'Rejected'].includes(item.status) ? item.status : 'Pending',
              createdAt: Date.now()
            });
            added++;
          }
        });
        persist();
        renderEmployee();
        renderManager();
        UI.toast(`Imported ${added} of ${data.length} record(s).`, added ? 'success' : 'error');
      } catch (e) {
        UI.toast('That file is not valid JSON export.', 'error');
      }
      ev.target.value = '';
    };
    reader.readAsText(file);
  });


  UI.initConfirmModal();
  setRole('employee');
})();
