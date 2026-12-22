import { getDepStore, lazyProxy, requirePart } from './store.js';

const pdf = getDepStore()?.pdf;

export default pdf?.pdfjsLib || lazyProxy(() => requirePart('pdf', 'PDF 渲染').pdfjsLib);
