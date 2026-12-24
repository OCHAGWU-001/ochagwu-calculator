// OCHAGWU Calculator read-aloud: Isaac voice only (avocado_v2:vdc_31875 clips in voice-clips.js).
// No speechSynthesis / generic TTS anywhere. Unknown words are spelled letter by letter in Isaac's voice.
(function (g) {
  'use strict';
  var ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  var TENS = {2:'twenty',3:'thirty',4:'forty',5:'fifty',6:'sixty',7:'seventy',8:'eighty',9:'ninety'};
  var SCALES = ['','thousand','million','billion','trillion','quadrillion'];
  var FUNCS = {sin:'sine',cos:'cosine',tan:'tangent',asin:'inverse_sine',acos:'inverse_cosine',atan:'inverse_tangent',
    sinh:'hyperbolic_sine',cosh:'hyperbolic_cosine',tanh:'hyperbolic_tangent',asinh:'inverse_hyperbolic_sine',
    acosh:'inverse_hyperbolic_cosine',atanh:'inverse_hyperbolic_tangent',ln:'natural_log',log:'log',logb:'log_base',
    log2:'log_two',sqrt:'square_root',cbrt:'cube_root',abs:'absolute',exp:'exponential',floor:'floor',ceil:'ceiling',
    round:'round',ncr:'combinations',npr:'permutations',gcd:'gcd',lcm:'lcm',min:'minimum',max:'maximum',
    root:'root',hypot:'hypotenuse',factorial:'factorial',ans:'answer',pi:'pi'};
  function under1000(n, out) {
    if (n >= 100) { out.push(ONES[Math.floor(n / 100)], 'hundred'); n %= 100; }
    if (n >= 20) { out.push(TENS[Math.floor(n / 10)]); n %= 10; }
    if (n > 0) out.push(ONES[n]);
  }
  function intKeys(digits, out) {
    digits = digits.replace(/^0+(?=\d)/, '');
    if (digits === '0') { out.push('zero'); return; }
    var groups = [];
    while (digits.length > 3) { groups.unshift(digits.slice(-3)); digits = digits.slice(0, -3); }
    groups.unshift(digits);
    if (groups.length > SCALES.length) { // beyond quadrillion: read digit by digit, still Isaac voice
      digits = groups.join(''); for (var i = 0; i < digits.length; i++) out.push(ONES[+digits[i]]); return;
    }
    groups.forEach(function (grp, i) {
      var n = parseInt(grp, 10); if (!n) return;
      under1000(n, out);
      var scale = SCALES[groups.length - 1 - i]; if (scale) out.push(scale);
    });
  }
  function numberKeys(tok, out) {
    var m = tok.match(/^(-?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i); if (!m) return;
    if (m[1]) out.push('negative');
    intKeys(m[2] || '0', out);
    if (m[3]) { out.push('point'); for (var i = 0; i < m[3].length; i++) out.push(ONES[+m[3][i]]); }
    if (m[4] !== undefined) { out.push('times', 'ten', 'power'); numberKeys(m[4].replace(/^\+/, ''), out); }
  }
  // Turn working text ("3 * 4 = 12. sin(30) = 0.5") into Isaac clip keys.
  function speechKeys(text) {
    var out = [], s = String(text).replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, ' pi ');
    var re = /(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)|([a-zA-Z][a-zA-Z0-9]*)|(≠)|([-+*/^%=(),!])/g, m, prev = '';
    while ((m = re.exec(s))) {
      if (m[1] !== undefined) {
        // A leading '-' right after a value/operator is subtraction, handled below as symbol;
        // number regex only captures '-' when glued to digits at a value position.
        if (m[1][0] === '-' && /[0-9a-zA-Z)]/.test(prev)) { out.push('minus'); numberKeys(m[1].slice(1), out); }
        else numberKeys(m[1], out);
      } else if (m[2] !== undefined) {
        var w = m[2].toLowerCase();
        if (FUNCS[w]) out.push(FUNCS[w]);
        else for (var i = 0; i < w.length; i++) if (/[a-z]/.test(w[i])) out.push('letter_' + w[i]); else out.push(ONES[+w[i]]);
      } else if (m[3]) out.push('not_equals');
      else {
        var sym = {'+':'plus','-':'minus','*':'times','/':'divided_by','%':'modulo','^':'power','=':'equals',
          '(':'open_bracket',')':'close_bracket',',':'and','!':'factorial'}[m[4]];
        if (sym) out.push(sym);
      }
      prev = m[0].slice(-1);
    }
    return out;
  }
  var ctx = null, playing = [], generation = 0, cache = {};
  function stop() { generation++; playing.forEach(function (src) { try { src.stop(); } catch (e) {} }); playing = []; }
  function clipBuffer(key) {
    if (cache[key]) return cache[key];
    var b64 = (g.OCHAGWU_VOICE_CLIPS || {})[key];
    if (!b64) return Promise.resolve(null);
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    cache[key] = ctx.decodeAudioData(bytes.buffer.slice(0)).catch(function () { return null; });
    return cache[key];
  }
  // Speak keys sequentially in Isaac's voice. Returns a promise resolving when finished/stopped.
  function speakKeys(keys) {
    stop();
    var gen = generation;
    if (!keys.length) keys = ['calculate_first'];
    ctx = ctx || new (g.AudioContext || g.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return Promise.all(keys.map(clipBuffer)).then(function (buffers) {
      if (gen !== generation) return false;
      var t = ctx.currentTime + 0.05;
      buffers.forEach(function (buf) {
        if (!buf) return;
        var src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
        src.start(t); playing.push(src); t += buf.duration + 0.04;
      });
      return new Promise(function (resolve) {
        setTimeout(function () { resolve(gen === generation); }, Math.max(0, (t - ctx.currentTime) * 1000));
      });
    });
  }
  function speakText(text) { return speakKeys(speechKeys(text)); }
  g.OchagwuVoice = { speechKeys: speechKeys, speakKeys: speakKeys, speakText: speakText, stop: stop,
    voiceId: 'avocado_v2:vdc_31875' };
  if (typeof module !== 'undefined') module.exports = g.OchagwuVoice;
})(typeof window !== 'undefined' ? window : globalThis);
