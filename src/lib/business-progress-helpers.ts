
import { ProgressEntry } from './types/business-progress';

export const calculateTotals = (entries: ProgressEntry[]) => {
  const income = entries
    .filter(e => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);
    
  const expenses = entries
    .filter(e => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    income,
    expenses,
    net: income - expenses
  };
};

export const calculateProgress = (current: number, target: number) => {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
};

export const exportToPhone = (data: any, fileName: string) => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName}.json`;
  link.click();
};

export const validateImportData = (json: string): boolean => {
  try {
    const data = JSON.parse(json);
    return Array.isArray(data) || (typeof data === 'object' && data !== null);
  } catch {
    return false;
  }
};
