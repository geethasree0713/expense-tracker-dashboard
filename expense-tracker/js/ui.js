
const UI = (() => {

  function formatMoney(n) {
    return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function toast(message, type = 'default') {
    const host = document.getElementById('toastHost');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  function emptyState(message) {
    return `<div class="empty-state"><span>Nothing here yet</span>${escapeHtml(message)}</div>`;
  }

  function expenseCard(e, mode) {
    const statusClass = e.status.toLowerCase();
    const locked = e.status === 'Approved';
    let actions = '';

    if (mode === 'employee') {
      actions = `
        <div class="expense-actions">
          <button class="btn btn-ghost btn-small" data-action="edit" data-id="${e.id}" ${locked ? 'disabled title="Approved expenses are locked"' : ''}>Edit</button>
          <button class="btn btn-ghost btn-small" data-action="delete" data-id="${e.id}" ${locked ? 'disabled title="Approved expenses can\'t be deleted"' : ''}>Delete</button>
        </div>`;
    } else {
      actions = `
        <div class="expense-actions">
          <button class="btn btn-ghost btn-small" data-action="approve" data-id="${e.id}" ${e.status === 'Approved' ? 'disabled' : ''}>Approve</button>
          <button class="btn btn-ghost btn-small" data-action="reject" data-id="${e.id}" ${e.status === 'Rejected' || e.status === 'Approved' ? 'disabled' : ''}>Reject</button>
        </div>`;
    }

    return `
      <div class="expense-card" data-id="${e.id}">
        <div class="expense-main">
          <div class="expense-top-row">
            <span class="expense-name">${escapeHtml(e.employeeName)}</span>
            <span class="expense-category">${escapeHtml(e.category)}</span>
          </div>
          ${e.description ? `<p class="expense-desc">${escapeHtml(e.description)}</p>` : ''}
          <div class="expense-meta">${formatDate(e.date)}</div>
        </div>
        <div class="expense-side">
          <span class="expense-amount">${formatMoney(e.amount)}</span>
          <span class="stamp ${statusClass}">${e.status}</span>
          ${actions}
        </div>
      </div>`;
  }

  function renderList(container, expenses, mode, emptyMessage) {
    if (!expenses.length) {
      container.innerHTML = emptyState(emptyMessage);
      return;
    }
    container.innerHTML = expenses.map(e => expenseCard(e, mode)).join('');
  }

  function renderStats(container, expenses) {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const approvedTotal = expenses.filter(e => e.status === 'Approved').reduce((s, e) => s + e.amount, 0);
    const pendingCount = expenses.filter(e => e.status === 'Pending').length;
    const rejectedCount = expenses.filter(e => e.status === 'Rejected').length;

    container.innerHTML = `
      <div class="stat-card stat-total">
        <div class="stat-label">Total submitted</div>
        <div class="stat-value">${formatMoney(total)}</div>
      </div>
      <div class="stat-card stat-approved">
        <div class="stat-label">Approved total</div>
        <div class="stat-value">${formatMoney(approvedTotal)}</div>
      </div>
      <div class="stat-card stat-pending">
        <div class="stat-label">Pending</div>
        <div class="stat-value">${pendingCount}</div>
      </div>
      <div class="stat-card stat-rejected">
        <div class="stat-label">Rejected</div>
        <div class="stat-value">${rejectedCount}</div>
      </div>`;
  }

  function renderPagination(container, totalItems, pageSize, currentPage, onPageClick) {
    const pageCount = Math.ceil(totalItems / pageSize);
    if (pageCount <= 1) { container.innerHTML = ''; return; }
    let html = '';
    for (let i = 1; i <= pageCount; i++) {
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    container.innerHTML = html;
    container.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', () => onPageClick(Number(btn.dataset.page)));
    });
  }

  let confirmCallback = null;
  function confirmModal(title, body, onConfirm) {
    const backdrop = document.getElementById('confirmBackdrop');
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmBody').textContent = body;
    confirmCallback = onConfirm;
    backdrop.style.display = 'flex';
  }
  function hideConfirm() {
    document.getElementById('confirmBackdrop').style.display = 'none';
    confirmCallback = null;
  }
  function initConfirmModal() {
    document.getElementById('confirmCancel').addEventListener('click', hideConfirm);
    document.getElementById('confirmOk').addEventListener('click', () => {
      if (confirmCallback) confirmCallback();
      hideConfirm();
    });
    document.getElementById('confirmBackdrop').addEventListener('click', (ev) => {
      if (ev.target.id === 'confirmBackdrop') hideConfirm();
    });
  }

  return {
    formatMoney, formatDate, escapeHtml, toast, emptyState,
    renderList, renderStats, renderPagination,
    confirmModal, initConfirmModal
  };
})();
