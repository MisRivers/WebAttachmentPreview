import { getDepStore } from './store.js';

const pdf = getDepStore()?.pdf;

export const CMAPS = (pdf && pdf.CMAPS) || {};
export const STANDARD_FONTS = (pdf && pdf.STANDARD_FONTS) || {};
