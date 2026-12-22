import { requirePart } from './store.js';

export function readPptContent(...args) {
  return requirePart('office', 'Office 渲染').readPptContent(...args);
}
