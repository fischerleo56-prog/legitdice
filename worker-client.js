// Alle Ergebnisse kommen vom Worker. Es gibt absichtlich keinen Zufall im Browser als Ersatz.
(function () {
  async function call(path, options) {
    const res = await fetch(window.LEGIT_WORKER_URL + path, { cache: 'no-store', signal: AbortSignal.timeout(8000), ...options });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Server ' + res.status);
    return data;
  }

  function show(id, message) {
    document.querySelectorAll('.verify-id').forEach(el => {
      el.textContent = message || id || '–';
      el.classList.toggle('verify-error', !!message);
      if (id) el.href = (window.LEGIT_LANG ? window.LEGIT_LANG + '/' : '') + 'verify.html?id=' + encodeURIComponent(id);
      else el.removeAttribute('href');
    });
  }

  window.legitDice = {
    show,
    call,
    // Die ID wird erst angezeigt, wenn die Animation fertig ist (show).
    roll: (mode, count) => call('/roll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, count })
    }),
    failed(error) {
      console.error('Worker:', error);
      show('', 'Server nicht erreichbar – kein Wurf');
    }
  };
})();
