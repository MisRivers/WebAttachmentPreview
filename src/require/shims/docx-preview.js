import { requirePart } from './store.js';

export function renderAsync(...args) {
  return requirePart('office', 'Office 渲染').renderDocxPreview(...args);
}
