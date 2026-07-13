
const Charts = (() => {
  let categoryChart = null;
  let monthChart = null;

  const PALETTE = ['#16233A', '#2F6F4E', '#B87D1F', '#B23A2E', '#6C7A9C', '#8A6D3B', '#4E8C7C', '#9C4F72'];

  function getInkColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#16233A';
  }
  function getLineColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--line').trim() || '#DCD5C2';
  }

  function updateCategoryChart(expenses) {
    const canvas = document.getElementById('categoryChart');
    const emptyNote = document.getElementById('categoryChartEmpty');
    const totals = {};
    expenses.forEach(e => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    const labels = Object.keys(totals);
    const data = labels.map(l => totals[l]);

    if (labels.length === 0) {
      canvas.style.display = 'none';
      emptyNote.style.display = 'block';
      if (categoryChart) { categoryChart.destroy(); categoryChart = null; }
      return;
    }
    canvas.style.display = 'block';
    emptyNote.style.display = 'none';

    const ink = getInkColor();

    if (categoryChart) {
      categoryChart.data.labels = labels;
      categoryChart.data.datasets[0].data = data;
      categoryChart.update();
      return;
    }

    categoryChart = new Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: labels.map((_, i) => PALETTE[i % PALETTE.length]),
          borderColor: getLineColor(),
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: ink, font: { family: 'Inter', size: 12 }, padding: 14 } },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ₹${ctx.parsed.toLocaleString('en-IN')}`
            }
          }
        }
      }
    });
  }

  function updateMonthChart(expenses) {
    const canvas = document.getElementById('monthChart');
    const emptyNote = document.getElementById('monthChartEmpty');
    const totals = {};
    expenses.forEach(e => {
      const key = e.date.slice(0, 7); // YYYY-MM
      totals[key] = (totals[key] || 0) + e.amount;
    });
    const labels = Object.keys(totals).sort();
    const data = labels.map(l => totals[l]);
    const prettyLabels = labels.map(l => {
      const [y, m] = l.split('-');
      return new Date(Number(y), Number(m) - 1, 1).toLocaleString('en-US', { month: 'short', year: '2-digit' });
    });

    if (labels.length === 0) {
      canvas.style.display = 'none';
      emptyNote.style.display = 'block';
      if (monthChart) { monthChart.destroy(); monthChart = null; }
      return;
    }
    canvas.style.display = 'block';
    emptyNote.style.display = 'none';

    const ink = getInkColor();

    if (monthChart) {
      monthChart.destroy();
      monthChart = null;
    }

    monthChart = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: prettyLabels,
        datasets: [{
          label: 'Total spend',
          data,
          backgroundColor: '#B87D1F',
          borderRadius: 4,
          maxBarThickness: 42
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => ` ₹${ctx.parsed.y.toLocaleString('en-IN')}` } }
        },
        scales: {
          x: { ticks: { color: ink, font: { family: 'JetBrains Mono', size: 11 } }, grid: { display: false } },
          y: { ticks: { color: ink, font: { family: 'JetBrains Mono', size: 11 } }, grid: { color: getLineColor() } }
        }
      }
    });
  }

  function updateAll(expenses) {
    updateCategoryChart(expenses);
    updateMonthChart(expenses);
  }

  function destroyAll() {
    if (categoryChart) { categoryChart.destroy(); categoryChart = null; }
    if (monthChart) { monthChart.destroy(); monthChart = null; }
  }

  return { updateAll, destroyAll };
})();
