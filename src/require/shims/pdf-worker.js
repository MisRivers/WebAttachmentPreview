import { getDepStore, lazyProxy, requirePart } from './store.js';

const pdf = getDepStore()?.pdf;

export default pdf?.pdfjsWorker || lazyProxy(() => requirePart('pdf', 'PDF 渲染').pdfjsWorker);
