/* SocialSpice app popup.
   Android: Google Play button. iPhone/iPad: steps to add the web app to the Home Screen.
   Computer: both options. Shows once a week at most; any link with data-app-popup reopens it. */
(function () {
  var PLAY_URL = 'https://play.google.com/store/apps/details?id=com.socialspice.app';
  var APP_URL = 'https://app.socialspice.in/';
  var DELAY_MS = 6000;                 // wait this long before showing it on its own
  var SNOOZE_DAYS = 7;                 // after closing, stay hidden this many days
  var KEY = 'ss_app_popup_closed';

  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);

  var css = '' +
    '.ssap-back{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .3s;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}' +
    '.ssap-back.on{opacity:1}' +
    '.ssap{position:relative;width:100%;max-width:440px;background:#141416;color:#f3efe9;border:1px solid rgba(243,239,233,.12);border-bottom:0;border-radius:18px 18px 0 0;padding:26px 22px calc(22px + env(safe-area-inset-bottom,0px));font-family:Inter,system-ui,sans-serif;transform:translateY(30px);transition:transform .35s cubic-bezier(.2,.7,.2,1);box-shadow:0 -20px 60px rgba(0,0,0,.5)}' +
    '.ssap-back.on .ssap{transform:none}' +
    '.ssap:focus{outline:none}.ssap-x:focus-visible{outline:2px solid #ff6a3d;outline-offset:2px}' +
    '@media(min-width:700px){.ssap-back{align-items:center}.ssap{border-radius:16px;border-bottom:1px solid rgba(243,239,233,.12);padding:30px 28px}}' +
    '.ssap-x{position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:rgba(243,239,233,.6);font-size:24px;line-height:1;cursor:pointer}' +
    '.ssap-x:hover{color:#f3efe9;background:rgba(243,239,233,.08)}' +
    '.ssap-head{display:flex;gap:14px;align-items:center;margin-bottom:14px;padding-right:30px}' +
    '.ssap-head img{width:56px;height:56px;border-radius:13px;flex:none;background:#000}' +
    '.ssap h2{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:26px;line-height:1.05;text-transform:uppercase;margin:0;letter-spacing:.01em}' +
    '.ssap h2 span{color:#ff6a3d}' +
    '.ssap-sub{margin:4px 0 0;color:rgba(243,239,233,.55);font-size:12px;letter-spacing:.12em;text-transform:uppercase}' +
    '.ssap p.ssap-txt{margin:0 0 18px;color:rgba(243,239,233,.8);font-size:14.5px;line-height:1.6}' +
    '.ssap-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:14px 18px;border-radius:12px;font-weight:600;font-size:15px;text-decoration:none;cursor:pointer;border:0;box-sizing:border-box}' +
    '.ssap-btn svg{width:20px;height:20px;flex:none}' +
    '.ssap-play{background:#f3efe9;color:#0b0b0c}' +
    '.ssap-ios{background:#ff6a3d;color:#0b0b0c}' +
    '.ssap-btn+.ssap-btn{margin-top:10px}' +
    '.ssap-or{margin:16px 0 10px;color:rgba(243,239,233,.45);font-size:11px;letter-spacing:.16em;text-transform:uppercase;text-align:center}' +
    '.ssap ol{margin:0 0 18px;padding:0;list-style:none;counter-reset:st}' +
    '.ssap ol li{counter-increment:st;display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(243,239,233,.1);font-size:14px;line-height:1.45;color:rgba(243,239,233,.85)}' +
    '.ssap ol li:last-child{border-bottom:1px solid rgba(243,239,233,.1)}' +
    '.ssap ol li::before{content:counter(st);flex:none;width:24px;height:24px;border-radius:50%;background:rgba(255,106,61,.15);color:#ff6a3d;font-weight:700;font-size:12px;display:grid;place-items:center}' +
    '.ssap ol b{color:#f3efe9}' +
    '.ssap-share{display:inline-block;width:16px;height:16px;vertical-align:-3px;color:#4ea1ff}' +
    '.ssap-note{margin:12px 0 0;text-align:center;color:rgba(243,239,233,.45);font-size:12px}' +
    '.ssap-note a{color:rgba(243,239,233,.75)}';

  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34A853" d="M3.6 2.3 13.5 12l-9.9 9.7c-.4-.2-.6-.7-.6-1.2V3.5c0-.5.2-1 .6-1.2z"/><path fill="#FBBC04" d="m17 8.5-3.5 3.5 3.5 3.5 3.9-2.2c.9-.5.9-1.8 0-2.3z"/><path fill="#4285F4" d="M3.6 21.7 13.5 12l3.5 3.5L5.2 22c-.6.3-1.2.2-1.6-.3z"/><path fill="#EA4335" d="M3.6 2.3c.4-.5 1-.6 1.6-.3L17 8.5 13.5 12z"/></svg>';
  var ICON_APPLE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.9-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"/></svg>';
  var ICON_SHARE = '<svg class="ssap-share" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Share"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

  var playBtn = '<a class="ssap-btn ssap-play" href="' + PLAY_URL + '" target="_blank" rel="noopener">' + ICON_PLAY + 'Get it on Google Play</a>';
  var iosSteps = '<ol>' +
    '<li><span>Tap <b>Open the app</b> below. It opens in <b>Safari</b>.</span></li>' +
    '<li><span>Tap the <b>Share</b> button ' + ICON_SHARE + ' at the bottom of Safari.</span></li>' +
    '<li><span>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</span></li>' +
    '</ol>' +
    '<a class="ssap-btn ssap-ios" href="' + APP_URL + '" target="_blank" rel="noopener">' + ICON_APPLE + 'Open the app</a>';

  var body;
  if (isAndroid) {
    body = '<p class="ssap-txt">See your content, approvals, shoot calendar and files, and chat with our team, all in one app.</p>' + playBtn;
  } else if (isIOS) {
    body = '<p class="ssap-txt">Add the SocialSpice app to your iPhone Home Screen. It opens like a normal app, no App Store needed.</p>' + iosSteps;
  } else {
    body = '<p class="ssap-txt">See your content, approvals, shoot calendar and files, and chat with our team, all in one app.</p>' +
      playBtn +
      '<p class="ssap-or">On iPhone</p>' +
      '<p class="ssap-txt" style="margin-bottom:0">Open <b>app.socialspice.in</b> in Safari, tap <b>Share</b> ' + ICON_SHARE + ' and choose <b>Add to Home Screen</b>.</p>';
  }

  var html = '<div class="ssap" role="dialog" aria-modal="true" aria-labelledby="ssap-t" tabindex="-1">' +
    '<button class="ssap-x" type="button" aria-label="Close">&times;</button>' +
    '<div class="ssap-head"><img src="/app-icon.png" alt="" width="56" height="56">' +
    '<div><h2 id="ssap-t">Get the <span>SocialSpice</span> App</h2><p class="ssap-sub">For our clients</p></div></div>' +
    body +
    (isIOS ? '' : '<p class="ssap-note">Already have it? <a href="' + APP_URL + '" target="_blank" rel="noopener">Open in browser</a></p>') +
    '</div>';

  var back = null, lastFocus = null;

  function closedRecently() {
    try {
      var t = parseInt(localStorage.getItem(KEY) || '0', 10);
      return t && (Date.now() - t) < SNOOZE_DAYS * 864e5;
    } catch (e) { return false; }
  }
  function remember() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
  function isInstalled() {
    return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }

  function open() {
    if (back) return;
    if (!document.getElementById('ssap-css')) {
      var s = document.createElement('style'); s.id = 'ssap-css'; s.textContent = css; document.head.appendChild(s);
    }
    lastFocus = document.activeElement;
    back = document.createElement('div');
    back.className = 'ssap-back';
    back.innerHTML = html;
    document.body.appendChild(back);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    back.querySelector('.ssap-x').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { back.classList.add('on'); back.querySelector('.ssap').focus({ preventScroll: true }); });
  }
  function close() {
    if (!back) return;
    remember();
    var b = back; back = null;
    b.classList.remove('on');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () { b.remove(); }, 300);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  // Links like <a href="#app" data-app-popup> open the popup on demand.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-app-popup]');
    if (a) { e.preventDefault(); open(); }
  });

  if (!isInstalled() && !closedRecently()) setTimeout(open, DELAY_MS);
  window.SocialSpiceAppPopup = { open: open, close: close };
})();
