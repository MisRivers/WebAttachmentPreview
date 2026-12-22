// Shared global hand-off between @require dependency chunks and the lightweight userscript.
// The chunks run in the same userscript sandbox before the main script.

export const DEP_STORE_KEY = '__WEB_ATTACHMENT_PREVIEW_DEPS__';

function rootObjects() {
  const roots = [];
  try {
    if (typeof globalThis !== 'undefined' && globalThis) roots.push(globalThis);
  } catch {
    // ignore
  }
  try {
    if (typeof window !== 'undefined' && window && !roots.includes(window)) roots.push(window);
  } catch {
    // ignore
  }
  try {
    if (typeof self !== 'undefined' && self && !roots.includes(self)) roots.push(self);
  } catch {
    // ignore
  }
  return roots;
}

export function publishDeps(part, value) {
  const roots = rootObjects();
  let store = null;
  for (const root of roots) {
    if (!store && root[DEP_STORE_KEY]) store = root[DEP_STORE_KEY];
  }
  if (!store) {
    store = {};
    if (roots[0]) roots[0][DEP_STORE_KEY] = store;
  }
  store[part] = value;
  for (const root of roots) {
    try {
      if (!root[DEP_STORE_KEY]) root[DEP_STORE_KEY] = store;
      // Point every global object at the same shared store.
      if (root[DEP_STORE_KEY] !== store) root[DEP_STORE_KEY] = store;
    } catch {
      // ignore
    }
  }
  return store;
}

export function getDepStore() {
  for (const root of rootObjects()) {
    try {
      if (root[DEP_STORE_KEY]) return root[DEP_STORE_KEY];
    } catch {
      // ignore
    }
  }
  return null;
}

export function requirePart(part, label) {
  const store = getDepStore();
  const value = store && store[part];
  if (!value) {
    const error = new Error(
      `${label || '远程'}依赖尚未加载：请检查脚本管理器的 @require 网络连接（jsDelivr / GitHub）后刷新页面重试，或改用完整离线版脚本 attachment-preview.user.js。`
    );
    error.code = 'WAP_REQUIRE_DEP_MISSING';
    throw error;
  }
  return value;
}

export function lazyProxy(getter) {
  const target = function lazyDependency() {};
  return new Proxy(target, {
    get(_target, prop) {
      if (prop === 'then') return undefined;
      const owner = getter();
      const value = owner[prop];
      return typeof value === 'function' ? value.bind(owner) : value;
    },
    apply(_target, thisArg, args) {
      const fn = getter();
      return typeof fn === 'function' ? fn.apply(thisArg, args) : undefined;
    }
  });
}

export function lazyObject(getter) {
  return new Proxy({}, {
    get(_target, prop) {
      if (prop === 'then') return undefined;
      const owner = getter();
      const value = owner?.[prop];
      return typeof value === 'function' ? value.bind(owner) : value;
    }
  });
}
