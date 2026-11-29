/**
 * localStorage wrapper. Fallback ke memory bikin browser private-mode
 * atau storage yang diblokir tetap tidak merusak aplikasi.
 */
const memory = new Map();
let available = true;

try {
  const probe = '__ritu_probe__';
  window.localStorage.setItem(probe, '1');
  window.localStorage.removeItem(probe);
} catch {
  available = false;
}

export function readJSON(key, fallback) {
  try {
    const raw = available ? window.localStorage.getItem(key) : memory.get(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  const raw = JSON.stringify(value);
  try {
    if (available) window.localStorage.setItem(key, raw);
    else memory.set(key, raw);
  } catch {
    memory.set(key, raw);
  }
}
