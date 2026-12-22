// Fetch attachment bytes. Same-origin files use native fetch; cross-origin files prefer
// GM_xmlhttpRequest (so CORS does not block previews), with graceful fallbacks.

export class AttachmentFetchError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'AttachmentFetchError';
    if (options.cause) this.cause = options.cause;
  }
}

export class HttpError extends Error {
  constructor(status, statusText = '') {
    super(`HTTP ${status}${statusText ? ` ${statusText}` : ''}`);
    this.name = 'HttpError';
    this.status = Number(status) || 0;
    this.statusText = statusText;
  }
}

export function createAbortError() {
  const error = new Error('已取消');
  error.name = 'AbortError';
  return error;
}

export function isAbortError(error) {
  return !!error && (error.name === 'AbortError' || error.code === 20);
}

function getGmRequest() {
  try {
    if (typeof GM_xmlhttpRequest === 'function') return GM_xmlhttpRequest;
  } catch {
    // ignore
  }
  try {
    if (typeof GM !== 'undefined' && GM && typeof GM.xmlHttpRequest === 'function') {
      return GM.xmlHttpRequest;
    }
  } catch {
    // ignore
  }
  return null;
}

function parseResponseHeaders(raw) {
  const headers = {};
  if (!raw) return headers;
  String(raw)
    .trim()
    .split(/[\r\n]+/)
    .forEach((line) => {
      const index = line.indexOf(':');
      if (index <= 0) return;
      const key = line.slice(0, index).trim().toLowerCase();
      const value = line.slice(index + 1).trim();
      if (!(key in headers)) headers[key] = value;
    });
  return headers;
}

async function fetchNative(url, { signal, onProgress }) {
  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      credentials: url.startsWith('blob:') || url.startsWith('data:') ? 'omit' : 'include',
      redirect: 'follow',
      cache: 'no-store',
      signal
    });
  } catch (error) {
    if (isAbortError(error) || signal?.aborted) throw createAbortError();
    throw new AttachmentFetchError('网络请求失败，可能是附件地址无法访问，或跨域请求被浏览器拦截。', { cause: error });
  }
  if (!response.ok) {
    throw new HttpError(response.status, response.statusText || '');
  }
  const contentType = response.headers.get('content-type') || '';
  const contentDisposition = response.headers.get('content-disposition') || '';
  const contentEncoding = (response.headers.get('content-encoding') || '').trim().toLowerCase();
  const isEncoded = !!contentEncoding && contentEncoding !== 'identity';
  // Compressed responses report the compressed wire length, which does not match the
  // decoded chunks we receive; fall back to indeterminate progress in that case.
  const contentLength = isEncoded ? 0 : Number(response.headers.get('content-length')) || 0;
  let blob;

  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    onProgress?.({ loaded: 0, total: contentLength, ratio: contentLength ? 0 : null });
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (signal?.aborted) {
          try {
            await reader.cancel();
          } catch {
            // ignore
          }
          throw createAbortError();
        }
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          onProgress?.({
            loaded: received,
            total: contentLength,
            ratio: contentLength ? Math.min(1, received / contentLength) : null
          });
        }
      }
    } catch (error) {
      try {
        await reader.cancel();
      } catch {
        // ignore
      }
      if (isAbortError(error) || signal?.aborted) throw createAbortError();
      throw new AttachmentFetchError('读取附件内容时网络中断，请重试。', { cause: error });
    }
    blob = new Blob(chunks, { type: contentType || 'application/octet-stream' });
  } else {
    try {
      blob = await response.blob();
    } catch (error) {
      if (isAbortError(error) || signal?.aborted) throw createAbortError();
      throw new AttachmentFetchError('读取附件内容失败，请重试。', { cause: error });
    }
    onProgress?.({ loaded: blob.size, total: contentLength || blob.size, ratio: 1 });
  }

  return {
    blob,
    contentType: contentType || blob.type || '',
    contentDisposition,
    contentLength: contentLength || blob.size || 0,
    finalUrl: response.url || url,
    via: 'fetch'
  };
}

function fetchViaGM(gmRequest, url, { signal, onProgress }) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let request = null;

    const cleanup = () => {
      if (signal) signal.removeEventListener('abort', handleAbort);
    };
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      fn(value);
    };
    const handleAbort = () => {
      try {
        request?.abort?.();
      } catch {
        // ignore
      }
      finish(reject, createAbortError());
    };

    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }
    if (signal) signal.addEventListener('abort', handleAbort, { once: true });

    try {
      request = gmRequest({
        method: 'GET',
        url,
        responseType: 'blob',
        timeout: 180000,
        anonymous: false,
        withCredentials: true,
        // Preserve the page as Referer so hotlink-protected / session-bound download endpoints
        // accept the request in the same way as a native click would.
        headers: { Referer: location.href },
        onprogress(event) {
          if (settled) return;
          const loaded = Number(event?.loaded) || 0;
          const total = Number(event?.total) || 0;
          onProgress?.({
            loaded,
            total,
            ratio: total > 0 ? Math.min(1, loaded / total) : null
          });
        },
        onload(response) {
          if (settled) return;
          const status = Number(response?.status) || 0;
          if (status < 200 || status >= 300) {
            finish(reject, new HttpError(status, response?.statusText || ''));
            return;
          }
          const headers = parseResponseHeaders(response?.responseHeaders);
          const contentType = headers['content-type'] || '';
          const contentEncoding = (headers['content-encoding'] || '').trim().toLowerCase();
          const isEncoded = !!contentEncoding && contentEncoding !== 'identity';
          let blob = response?.response;
          try {
            if (!(blob instanceof Blob)) {
              blob = new Blob([blob ?? new ArrayBuffer(0)], { type: contentType || 'application/octet-stream' });
            } else if (!blob.type && contentType) {
              blob = new Blob([blob], { type: contentType });
            }
          } catch (error) {
            finish(reject, new AttachmentFetchError('附件响应内容无法读取，请重试。', { cause: error }));
            return;
          }
          const length = isEncoded ? blob.size : (Number(headers['content-length']) || blob.size || 0);
          finish(resolve, {
            blob,
            contentType: contentType || blob.type || '',
            contentDisposition: headers['content-disposition'] || '',
            contentLength: length,
            finalUrl: response?.finalUrl || url,
            via: 'gm'
          });
        },
        onerror() {
          finish(reject, new AttachmentFetchError('网络请求失败，可能是附件地址无法访问、需要登录，或跨域请求被拦截。'));
        },
        ontimeout() {
          finish(reject, new AttachmentFetchError('获取附件超时，请重试或在新标签页中打开原链接。'));
        },
        onabort() {
          finish(reject, createAbortError());
        }
      });
    } catch (error) {
      finish(reject, new AttachmentFetchError(`无法发起附件请求：${error?.message || error}`, { cause: error }));
    }
  });
}

/**
 * @param {string} url
 * @param {{signal?: AbortSignal, onProgress?: Function}} options
 */
export async function fetchAttachment(url, { signal, onProgress } = {}) {
  if (signal?.aborted) throw createAbortError();
  let parsed;
  try {
    parsed = new URL(url, location.href);
  } catch {
    throw new AttachmentFetchError('附件地址无效。');
  }
  onProgress?.({ loaded: 0, total: 0, ratio: null });

  if (parsed.protocol === 'blob:' || parsed.protocol === 'data:') {
    return fetchNative(parsed.href, { signal, onProgress });
  }

  const gmRequest = getGmRequest();
  const sameOrigin = parsed.origin === location.origin;
  const errors = [];
  // Same-origin pages first use the page's own fetch (cookies, service worker, auth context);
  // cross-origin files prefer GM_xmlhttpRequest. In both cases the alternate transport is tried
  // when the first one fails with a network/auth error or returns a login page.
  const order = sameOrigin || !gmRequest ? ['native', 'gm'] : ['gm', 'native'];

  const looksLikeLoginHtml = async (result) => {
    if (!result?.blob) return false;
    const ct = String(result.contentType || result.blob.type || '').split(';')[0].trim().toLowerCase();
    if (ct === 'text/html' || ct === 'application/xhtml+xml') return true;
    try {
      const head = (await result.blob.slice(0, 512).text()).replace(/^\uFEFF/, '');
      return /^\s*<(?:!doctype\s+html|html|head|body)[\s>]/i.test(head);
    } catch {
      return false;
    }
  };

  let htmlFallback = null;
  for (const kind of order) {
    if (kind === 'gm' && !gmRequest) continue;
    let result = null;
    try {
      result = kind === 'gm'
        ? await fetchViaGM(gmRequest, parsed.href, { signal, onProgress })
        : await fetchNative(parsed.href, { signal, onProgress });
    } catch (error) {
      if (isAbortError(error) || signal?.aborted) throw createAbortError();
      errors.push(error);
      // 404 / 5xx / 410 won't be fixed by another transport; 401/403 might (different cookie jar).
      if (error instanceof HttpError && error.status !== 401 && error.status !== 403) break;
      continue;
    }
    if (!result) continue;
    if (await looksLikeLoginHtml(result)) {
      // The endpoint answered with a login/permission page under this transport; try the other
      // one before surfacing the login error (cookies or headers may differ between them).
      if (!htmlFallback) htmlFallback = result;
      continue;
    }
    return result;
  }
  if (htmlFallback) return htmlFallback;
  if (signal?.aborted) throw createAbortError();

  const httpError = errors.find((error) => error instanceof HttpError);
  const primary = httpError || errors[0] || new AttachmentFetchError('无法获取附件文件，请重试。');
  if (errors.length > 1) primary.attempts = errors.map(describeFetchError);
  throw primary;
}

export function describeFetchError(error) {
  if (!error) return '获取附件失败，请重试。';
  if (error instanceof HttpError || error?.name === 'HttpError') {
    const status = Number(error.status) || 0;
    if (status === 401 || status === 403) {
      return `服务器拒绝访问（HTTP ${status}），附件需要登录或相应权限。请先在新标签页打开原链接完成登录，再回到这里点击“重试”。`;
    }
    if (status === 404 || status === 410) {
      return `附件不存在或已被移除（HTTP ${status}），链接可能已经失效。`;
    }
    if (status >= 500) {
      return `附件服务器暂时不可用（HTTP ${status}），请稍后重试。`;
    }
    if (status > 0) {
      return `获取附件失败（HTTP ${status}），链接可能已失效或无权访问。`;
    }
    return '获取附件失败，服务器没有返回有效响应。';
  }
  if (error instanceof AttachmentFetchError || error?.name === 'AttachmentFetchError') {
    return error.message;
  }
  return '获取附件失败，可能是网络异常或跨域请求被拦截，请重试。';
}
