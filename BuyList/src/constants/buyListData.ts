export interface Product {
  id: number;
  name: string;
  weight: string;
  price: number;
  category: string;
  icon: string;
  desc: string;
}

export interface Receipt {
  id: string;
  date: string;
  items: { name: string; count: number; price: number }[];
  total: number;
  delivery: string;
  payment: string;
}

export const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: 'Молоко 2.5%', weight: '1 л', price: 89, category: 'Продукты', icon: '🥛', desc: 'Пастеризованное' },
  { id: 2, name: 'Хлеб бородинский', weight: '400 г', price: 55, category: 'Продукты', icon: '🍞', desc: 'Нарезка' },
  { id: 3, name: 'Яйца куриные С1', weight: '10 шт', price: 115, category: 'Продукты', icon: '🥚', desc: 'Свежие' },
  { id: 4, name: 'Куриное филе', weight: '1 кг', price: 360, category: 'Продукты', icon: '🍗', desc: 'Охлаждённое' },
  { id: 5, name: 'Вода без газа', weight: '1.5 л', price: 45, category: 'Напитки', icon: '💧', desc: 'Питьевая' },
  { id: 6, name: 'Сок апельсиновый', weight: '1 л', price: 120, category: 'Напитки', icon: '🧃', desc: '100% сок' },
  { id: 7, name: 'Средство для посуды', weight: '500 мл', price: 140, category: 'Бытовое', icon: '🧼', desc: 'Лимон' },
  { id: 8, name: 'Витамин C', weight: '20 таб.', price: 210, category: 'Аптека', icon: '💊', desc: 'Шипучие' },
];

export const CATEGORIES = ['Все', 'Продукты', 'Напитки', 'Бытовое', 'Аптека'];

export function detectProductMeta(rawName: string) {
  const norm = rawName.toLowerCase().replace(/ё/g, 'е').trim();
  if (norm.includes('молок') || norm.includes('кефир') || norm.includes('сок') || norm.includes('вод')) {
    return { icon: '🥛', category: norm.includes('сок') || norm.includes('вод') ? 'Напитки' : 'Продукты', unit: '1 л' };
  }
  if (norm.includes('мед') || norm.includes('слад') || norm.includes('шоколад') || norm.includes('печень')) {
    return { icon: '🍯', category: 'Продукты', unit: '250 г' };
  }
  if (norm.includes('мяс') || norm.includes('куриц') || norm.includes('рыб') || norm.includes('сыр')) {
    return { icon: '🥩', category: 'Продукты', unit: '1 кг' };
  }
  if (norm.includes('мыл') || norm.includes('порошок') || norm.includes('щетк') || norm.includes('гел')) {
    return { icon: '🧼', category: 'Бытовое', unit: '1 шт' };
  }
  if (norm.includes('таблет') || norm.includes('витамин') || norm.includes('маз') || norm.includes('бинт')) {
    return { icon: '💊', category: 'Аптека', unit: '1 уп' };
  }
  return { icon: '🛍️', category: 'Продукты', unit: '1 шт' };
}
