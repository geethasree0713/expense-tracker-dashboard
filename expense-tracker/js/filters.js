
const Filters = {
  apply(expenses, opts) {
    let list = expenses.slice();

    const search = (opts.search || '').trim().toLowerCase();
    if (search) {
      list = list.filter(e => e.employeeName.toLowerCase().includes(search));
    }

    if (opts.category) {
      list = list.filter(e => e.category === opts.category);
    }

    if (opts.status) {
      list = list.filter(e => e.status === opts.status);
    }

    if (opts.from) {
      list = list.filter(e => e.date >= opts.from);
    }
    if (opts.to) {
      list = list.filter(e => e.date <= opts.to);
    }

    switch (opts.sortBy) {
      case 'oldest':
        list.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case 'amountHigh':
        list.sort((a, b) => b.amount - a.amount);
        break;
      case 'amountLow':
        list.sort((a, b) => a.amount - b.amount);
        break;
      case 'newest':
      default:
        list.sort((a, b) => b.createdAt - a.createdAt);
    }

    return list;
  }
};
