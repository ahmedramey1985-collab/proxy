// غلاف حوالين epoxy:
// 1) بيضيف هيدرات Sec-Fetch-* (واتساب بيرفض الطلبات من غيرها)
// 2) بيحوّل الـ WebSocket لريلاي على سيرفرنا (handshake epoxy مرفوض من واتساب)
import Epoxy from '../epoxy/index.mjs';

function toObj(headers) {
  const obj = {};
  try {
    if (headers && typeof headers.forEach === 'function') headers.forEach((v, k) => { obj[k] = v; });
    else if (headers) Object.assign(obj, headers);
  } catch (e) {}
  return obj;
}

export default class Transport extends Epoxy {
  async request(remote, method, body, headers, signal) {
    const obj = toObj(headers);
    if (!obj['sec-fetch-site']) obj['sec-fetch-site'] = 'same-origin';
    if (!obj['sec-fetch-mode']) obj['sec-fetch-mode'] = 'navigate';
    if (!obj['sec-fetch-dest']) obj['sec-fetch-dest'] = 'document';
    if (!obj['sec-fetch-user']) obj['sec-fetch-user'] = '?1';
    return super.request(remote, method, body, obj, signal);
  }

  connect(url, protocols, requestHeaders, onopen, onmessage, onclose, onerror) {
    let target = '';
    try {
      target = typeof url === 'string' ? url : url.href;
    } catch (e) {}
    let plist = [];
    try { plist = Array.isArray(protocols) ? protocols : (protocols ? [protocols] : []); } catch (e) {}
    const ru = new URL('../wsproxy', import.meta.url);
    const relayBase = (ru.protocol === 'https:' ? 'wss://' : 'ws://') + ru.host + ru.pathname;
    const relay = relayBase + '?url=' + encodeURIComponent(target) + (plist.length ? '&proto=' + encodeURIComponent(plist.join(',')) : '');
    let ws;
    try {
      ws = new WebSocket(relay);
    } catch (e) {
      try { onerror(String(e)); } catch (err) {}
      return [function () {}, function () {}];
    }
    ws.binaryType = 'arraybuffer';
    ws.onopen = function () { try { onopen(''); } catch (e) {} };
    ws.onmessage = function (ev) { try { onmessage(ev.data); } catch (e) {} };
    ws.onclose = function (ev) { try { onclose(ev.code, ev.reason || ''); } catch (e) {} };
    ws.onerror = function () { try { onerror('relay error'); } catch (e) {} };
    return [
      function (data) { try { ws.send(data); } catch (e) {} },
      function (code, reason) { try { ws.close(code, reason); } catch (e) {} },
    ];
  }
}
