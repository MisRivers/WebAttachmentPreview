import { lazyObject, requirePart } from './store.js';

export default lazyObject(() => requirePart('office', 'Office 渲染').mammoth);
