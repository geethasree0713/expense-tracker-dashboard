
const STORAGE_KEY = 'ledger_expenses_v1';
const THEME_KEY = 'ledger_theme_v1';

const Storage = {
  
  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (e) {
      console.warn('Corrupted expense data in localStorage, resetting.', e);
      return [];
    }
  },


  save(expenses) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
      return true;
    } catch (e) {
      console.error('Failed to save expenses (storage may be full).', e);
      if (window.UI) UI.toast('Could not save — storage may be full.', 'error');
      return false;
    }
  },

  loadTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  },

  saveTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* non-critical */ }
  }
};
