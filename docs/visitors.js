(() => {
  if (location.hostname !== 'vpoggiali.github.io' || navigator.webdriver ||
      /bot\b|crawler|spider|headless/i.test(navigator.userAgent)) return;

  const badge = document.getElementById('visitor-total');
  const flag = 'vp-visitor-counted-v1';
  async function count() {
    let first = false;
    try {
      first = !localStorage.getItem(flag);
      if (first) localStorage.setItem(flag, 'pending');
    } catch { first = false; }
    if (!first && !badge) return;
    try {
      const action = first ? 'hit' : 'get';
      const response = await fetch('https://countapi.mileshilliard.com/api/v1/' + action + '/vpoggiali_unique_20261217_f27e46', {
        method: first ? 'POST' : 'GET', credentials: 'omit', referrerPolicy: 'no-referrer',
        cache: 'no-store', keepalive: true, signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) throw Error();
      const {value} = await response.json();
      if (!/^\d+$/.test(String(value))) throw Error();
      if (first) localStorage.setItem(flag, '1');
      if (badge) {
        badge.textContent = 'Visitors · ' + String(value).padStart(6, '0');
        badge.hidden = false;
      }
    } catch {
      if (first && localStorage.getItem(flag) === 'pending') localStorage.removeItem(flag);
    }
  }
  function start() {
    (navigator.locks ? navigator.locks.request(flag, count) : count()).catch(() => {});
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', start, {once:true});
  else start();
})();
