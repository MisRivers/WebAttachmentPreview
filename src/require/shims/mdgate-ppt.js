import { requirePart } from './store.js';

export function toMarkdown(...args) {
  return requirePart('office', 'Office 渲染').toMarkdown(...args);
}
