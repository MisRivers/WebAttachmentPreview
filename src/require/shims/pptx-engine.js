import { requirePart } from './store.js';

export function loadPptxEngine() {
  const office = requirePart('office', 'Office 渲染');
  if (typeof office.loadPptxRenderer !== 'function') {
    return Promise.reject(new Error('Office 远程依赖缺少 PPTX 渲染器，请确认 @require 文件版本与脚本版本一致。'));
  }
  return office.loadPptxRenderer();
}
