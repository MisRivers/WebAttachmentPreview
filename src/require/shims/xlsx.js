import { lazyObject, requirePart } from './store.js';

export function read(...args) {
  return requirePart('office', 'Office 渲染').XLSX.read(...args);
}

export const utils = lazyObject(() => requirePart('office', 'Office 渲染').XLSX.utils);
