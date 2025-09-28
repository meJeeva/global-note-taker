let bc = null;
try {
  bc = new BroadcastChannel('globalnotes');
} catch (_) {
  bc = null; // BroadcastChannel not supported
}

export function emitNotesChanged() {
  // Broadcast to same-tab listeners
  try { window.dispatchEvent(new Event('notes:changed')); } catch (_) {}

  // Broadcast to other tabs (BroadcastChannel)
  try { bc && bc.postMessage({ type: 'notes:changed' }); } catch (_) {}

  // Fallback via storage event
  try {
    const key = 'notes:changed';
    localStorage.setItem(key, String(Date.now()));
    // Clean up to avoid cluttering storage
    setTimeout(() => { try { localStorage.removeItem(key); } catch (_) {} }, 0);
  } catch (_) {}
}

export function onNotesChanged(handler) {
  const winHandler = () => handler();
  window.addEventListener('notes:changed', winHandler);

  let bcHandler = null;
  if (bc) {
    bcHandler = () => handler();
    bc.addEventListener('message', bcHandler);
  }

  const storageHandler = (e) => {
    if (e.key === 'notes:changed') handler();
  };
  window.addEventListener('storage', storageHandler);

  return () => {
    window.removeEventListener('notes:changed', winHandler);
    if (bc && bcHandler) bc.removeEventListener('message', bcHandler);
    window.removeEventListener('storage', storageHandler);
  };
}
