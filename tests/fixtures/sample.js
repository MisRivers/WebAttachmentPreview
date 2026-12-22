// 前端工具函数示例
import { formatDate } from './date.js';

const API_BASE = "https://api.example.com/v1";
const RETRY_LIMIT = 3;

/**
 * 请求接口并自动重试
 * @param {string} path 接口路径
 */
export async function requestJson(path, options = {}) {
  const url = `${API_BASE}/${path.replace(/^\//, '')}`;
  let lastError = null;
  for (let attempt = 1; attempt <= RETRY_LIMIT; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      console.warn('request failed', attempt, error.message);
    }
  }
  throw lastError || new Error('request failed');
}

export const isReady = true;
export const emptyValue = null;
export const maxItems = 100;
