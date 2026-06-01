export interface Reflection {
  id: string;
  question: string;
  answer: string;
  timestamp: number;
}

const STORAGE_KEY = 'maut-ka-mela-reflections';

export function saveReflection(question: string, answer: string): Reflection {
  const reflections = getReflections();
  const newReflection: Reflection = {
    id: crypto.randomUUID(),
    question,
    answer,
    timestamp: Date.now(),
  };
  reflections.push(newReflection);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));
  return newReflection;
}

export function getReflections(): Reflection[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function deleteReflection(id: string): void {
  const reflections = getReflections().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));
}
