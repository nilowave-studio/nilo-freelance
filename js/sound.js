/* Interface sound. Four events only: success, error, open, close. Two spare files
   (tap, select) ship in sounds/ but nothing calls them, so a stray click stays silent.
   Sound is off until the reader turns it on in settings; the choice is remembered
   per device, and nothing plays before the page has been touched. The files are plain WAVs next to the app, no audio library. */
(function () {
  var DIR = 'sounds/';
  var FILES = { success: 'ui-success.wav', error: 'ui-error.wav', open: 'ui-open.wav', close: 'ui-close.wav' };
  /* muted is the default: the app stays silent until the reader turns sound on */
  var KEY = 'nilo.sound.on';
  var pool = {};
  var armed = false;

  function muted() { try { return localStorage.getItem(KEY) !== '1'; } catch (e) { return true; } }
  function setEnabled(on) { try { on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {} }
  function setMuted(m) { setEnabled(!m); }

  /* the first real interaction arms the app: browsers refuse audio before it anyway,
     and it keeps the app quiet for someone who is only reading */
  function arm() {
    if (armed) return;
    armed = true;
    Object.keys(FILES).forEach(function (k) {
      var a = new Audio(DIR + FILES[k]);
      a.preload = 'auto';
      pool[k] = a;
    });
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, arm, { once: true, passive: true });
  });

  function play(name) {
    if (!armed || muted() || !pool[name]) return;
    try { pool[name].cloneNode(true).play(); } catch (e) {}
  }

  window.NiloSound = { play: play, muted: muted, setEnabled: setEnabled, setMuted: setMuted, armed: function () { return armed; } };
})();
