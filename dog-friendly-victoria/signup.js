/* Dog Friendly Victoria sign-up forms, sent to Mailchimp.
 *
 * SET-UP: paste your Mailchimp form address between the quotes below.
 * In Mailchimp: Audience > Signup forms > Embedded forms, then copy the
 * address after action=" in the code. It looks like
 * https://xxxx.us21.list-manage.com/subscribe/post?u=abc123&id=def456&f_id=00a1b2
 * It is not secret: every Mailchimp embedded form shows it publicly.
 */
var DFV_MAILCHIMP_URL = 'https://dogfriendlyvictoria.us14.list-manage.com/subscribe/post?u=0e85880fcae11aa48f0db3dde&amp;id=b170f185a7&amp;f_id=0023a0e1f0';

(function () {
  'use strict';
  var URL_OK = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.list-manage\.com\/subscribe\/post\?[^"'<>\s]*u=[a-f0-9]+[^"'<>\s]*&(amp;)?id=[a-f0-9]+/i;
  var configured = URL_OK.test(DFV_MAILCHIMP_URL);
  var mc = configured ? DFV_MAILCHIMP_URL.replace(/&amp;/g, '&') : '';
  var n = 0;

  function param(name) { var m = new RegExp('[?&]' + name + '=([^&#]+)').exec(mc); return m ? m[1] : ''; }
  // Mailchimp messages sometimes contain HTML and a "0 - " prefix; keep plain text only.
  function plain(msg) {
    var d = document.createElement('div');
    d.innerHTML = String(msg || '').replace(/<script[\s\S]*?<\/script>/gi, '');
    return (d.textContent || '').replace(/^\s*\d+\s*-\s*/, '').trim();
  }

  function send(fields) {
    return new Promise(function (resolve, reject) {
      var cb = 'dfvMailchimp' + Date.now().toString(36) + (n++), s = document.createElement('script'), timer;
      function clean() { clearTimeout(timer); try { delete window[cb]; } catch (e) { window[cb] = undefined; } s.remove(); }
      window[cb] = function (d) { clean(); resolve(d || {}); };
      s.onerror = function () { clean(); reject(new Error('network')); };
      timer = setTimeout(function () { clean(); reject(new Error('timeout')); }, 15000);
      var q = Object.keys(fields).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(fields[k]); }).join('&');
      s.src = mc.replace('/subscribe/post?', '/subscribe/post-json?') + '&' + q + '&c=' + cb;
      document.head.appendChild(s);
    });
  }

  function wire(form) {
    var status = form.querySelector('.status'), btn = form.querySelector('button[type="submit"]'), label = btn.textContent;
    function say(text, ok) { status.textContent = text; status.className = 'status show ' + (ok ? 'ok' : 'bad'); }
    function done(text, already) {
      var box = document.createElement('div');
      box.className = 'done';
      box.innerHTML = '<div class="hand"></div><p></p>';
      box.lastChild.textContent = (already ? 'No need to sign up again. ' : 'Check your inbox for an email from us and click the button to confirm. ') + 'Thanks for helping make Victoria more welcoming to dogs and their owners.';
      box.firstChild.textContent = text;
      form.replaceChildren(box);
    }
    if (configured) form.setAttribute('action', mc);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, first = f.FNAME.value.trim(), email = f.EMAIL.value.trim();
      if (!first) { say('Please enter your first name.', false); f.FNAME.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Please enter a valid email address.', false); f.EMAIL.focus(); return; }
      if (!f.consent.checked) { say('Please tick the box to agree to hear from us.', false); f.consent.focus(); return; }
      if (f.website.value) { done('Almost there, ' + first + '!'); return; }
      if (!configured) { say('Sign-ups open very soon. Please check back shortly.', false); return; }
      btn.disabled = true; btn.textContent = 'Joining…';
      var fields = { FNAME: first, EMAIL: email };
      fields['b_' + param('u') + '_' + param('id')] = '';
      send(fields).then(function (d) {
        if (d.result === 'success') return done('Almost there, ' + first + '!');
        var msg = plain(d.msg);
        if (/already subscribed/i.test(msg)) return done('You’re already on the list, ' + first + '!', true);
        say(msg || 'Sorry, something went wrong. Please try again.', false);
        btn.disabled = false; btn.textContent = label;
      }).catch(function () {
        say('We couldn’t reach our mailing list just now. Please check your connection and try again.', false);
        btn.disabled = false; btn.textContent = label;
      });
    });
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('form[data-dfv-join]'), wire); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.__dfvJoinConfigured = configured;
})();
