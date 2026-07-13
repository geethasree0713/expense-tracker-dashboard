
const VALID_CATEGORIES = ['Food', 'Travel', 'Office', 'Medical', 'Other'];

const Validate = {
  employeeName(raw) {
    const value = (raw || '').trim();
    if (!value) return { ok: false, message: 'Name is required.' };
    if (value.length > 50) return { ok: false, message: 'Name must be 50 characters or fewer.' };
    return { ok: true, value };
  },

  category(raw) {
    if (!raw || !VALID_CATEGORIES.includes(raw)) {
      return { ok: false, message: 'Choose a category.' };
    }
    return { ok: true, value: raw };
  },

  amount(raw) {
    const trimmed = (raw || '').toString().trim();
    if (!trimmed) return { ok: false, message: 'Amount is required.' };
    const num = Number(trimmed);
    if (Number.isNaN(num)) return { ok: false, message: 'Amount must be a number.' };
    if (num <= 0) return { ok: false, message: 'Amount must be greater than zero.' };
    if (num > 10000000) return { ok: false, message: 'Amount is unrealistically large.' };
    return { ok: true, value: Math.round(num * 100) / 100 };
  },

  date(raw) {
    if (!raw) return { ok: false, message: 'Date is required.' };
    const d = new Date(raw + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return { ok: false, message: 'That date is invalid.' };
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (d.getTime() > today.getTime()) return { ok: false, message: 'Date cannot be in the future.' };
    return { ok: true, value: raw };
  },

  description(raw) {
    const value = (raw || '').trim();
    if (value.length > 200) return { ok: false, message: 'Keep description under 200 characters.' };
    return { ok: true, value };
  },

 
  form(fields) {
    const nameRes = this.employeeName(fields.employeeName);
    const catRes = this.category(fields.category);
    const amtRes = this.amount(fields.amount);
    const dateRes = this.date(fields.date);
    const descRes = this.description(fields.description);

    const errors = {};
    if (!nameRes.ok) errors.employeeName = nameRes.message;
    if (!catRes.ok) errors.category = catRes.message;
    if (!amtRes.ok) errors.amount = amtRes.message;
    if (!dateRes.ok) errors.date = dateRes.message;
    if (!descRes.ok) errors.description = descRes.message;

    const ok = Object.keys(errors).length === 0;
    return {
      ok,
      errors,
      values: ok ? {
        employeeName: nameRes.value,
        category: catRes.value,
        amount: amtRes.value,
        date: dateRes.value,
        description: descRes.value
      } : null
    };
  }
};
