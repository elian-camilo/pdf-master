export interface HistoryItem {
  id: string;
  name: string;
  date: string;
  size: number;
  action: 'Combinado' | 'Dividido' | 'Comprimido';
}

const STORAGE_KEY = 'pdf-master-history';

export const getHistory = (): HistoryItem[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const addHistoryItem = (item: Omit<HistoryItem, 'id'>) => {
  try {
    const current = getHistory();
    const newItem = { ...item, id: Date.now().toString() };
    const updated = [newItem, ...current].slice(0, 50); // Keep last 50
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving history', e);
  }
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
};
