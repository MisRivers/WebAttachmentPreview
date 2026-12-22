// Lazy loader for @aiden0z/pptx-renderer (and ECharts).
// Full build bundles the module lazily; the @require build aliases this file to a shim
// that calls the loader exposed by the remotely loaded office dependency chunk.

let enginePromise = null;

export function loadPptxEngine() {
  if (!enginePromise) enginePromise = import('@aiden0z/pptx-renderer');
  return enginePromise;
}
