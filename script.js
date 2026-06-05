// ══════════════════════════════
//   STATE
// ══════════════════════════════
const S = {
  p: 0n, q: 0n, n: 0n, phi: 0n,
  e: 0n, d: 0n,
  pub: null, priv: null,
  lastCipher: ''
};

// ══════════════════════════════
//   NAVIGATION
// ══════════════════════════════
function go(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('on'));
  document.getElementById(id).classList.add('on');
  window.scrollTo(0, 0);
  if (id === 's-menu') refreshMenu();
  if (id === 's-enc') buildKeyInfo('enc-keyinfo', 'pub');
  if (id === 's-dec') buildKeyInfo('dec-keyinfo', 'priv');
}

function refreshMenu() {
  if (S.pub) {
    document.getElementById('mc-kg').classList.add('mc-done');
    document.getElementById('b-kg').textContent = 'Selesai ✓';
  }
  if (S.lastCipher) {
    document.getElementById('mc-en').classList.add('mc-done');
    document.getElementById('b-en').textContent = 'Selesai ✓';
  }
}

function buildKeyInfo(targetId, type) {
  const el = document.getElementById(targetId);
  if (!S.pub) {
    el.innerHTML = warn('Belum ada kunci. Buka <strong>Generate Key</strong> terlebih dahulu untuk membangkitkan kunci RSA.');
    return;
  }
  if (type === 'pub') {
    el.innerHTML = `<div class="card" style="padding:12px 14px">
      <div class="ki-label blue" style="margin-bottom:4px">Kunci publik yang digunakan</div>
      <div class="ki-val blue">(e = ${S.e}, n = ${S.n})</div>
    </div>`;
  } else {
    el.innerHTML = `<div class="card" style="padding:12px 14px">
      <div class="ki-label amber" style="margin-bottom:4px">Kunci privat yang digunakan</div>
      <div class="ki-val amber">(d = ${S.d}, n = ${S.n})</div>
    </div>`;
  }
}

// ══════════════════════════════
//   MATH HELPERS
// ══════════════════════════════
function gcd(a, b) {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

function modInv(e, phi) {
  let [or, r] = [e, phi], [os, s] = [1n, 0n];
  while (r !== 0n) {
    const q = or / r;
    [or, r] = [r, or - q * r];
    [os, s] = [s, os - q * s];
  }
  return ((os % phi) + phi) % phi;
}

function modPow(b, exp, m) {
  let r = 1n;
  b = b % m;
  while (exp > 0n) {
    if (exp % 2n === 1n) r = r * b % m;
    exp = exp / 2n;
    b = b * b % m;
  }
  return r;
}

function isPrime(n) {
  if (n < 2n) return false;
  if (n === 2n) return true;
  if (n % 2n === 0n) return false;
  for (let i = 3n; i * i <= n; i += 2n)
    if (n % i === 0n) return false;
  return true;
}

// ══════════════════════════════
//   UI HELPERS
// ══════════════════════════════
function warn(msg) {
  return `<div class="warn-box">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
    <span>${msg}</span>
  </div>`;
}

function err(msg) {
  return `<div class="error-box">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <span>${msg}</span>
  </div>`;
}

function step(n, cls, title, detail, anim = 0) {
  return `<div class="vis-step" style="animation-delay:${anim * 60}ms">
    <div class="vs-num ${cls}">${n}</div>
    <div class="vs-body">
      <div class="vs-title">${title}</div>
      <div class="vs-detail">${detail}</div>
    </div>
  </div>`;
}

function copyText(elId, msg) {
  const txt = document.getElementById(elId).textContent;
  navigator.clipboard.writeText(txt).then(() => showToast(msg || 'Disalin!'));
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

// ══════════════════════════════
//   KEY GENERATION
// ══════════════════════════════
function doKeygen() {
  document.getElementById('kg-err').innerHTML = '';
  try {
    const p = BigInt(document.getElementById('inp').value.trim());
    const q = BigInt(document.getElementById('inq').value.trim());

    if (!isPrime(p) || !isPrime(q)) {
      document.getElementById('kg-err').innerHTML = err('p dan q harus bilangan prima!');
      return;
    }
    if (p === q) {
      document.getElementById('kg-err').innerHTML = err('p dan q harus berbeda satu sama lain!');
      return;
    }
    if (p < 3n || q < 3n) {
      document.getElementById('kg-err').innerHTML = err('p dan q harus bilangan prima lebih dari 2.');
      return;
    }

    const n = p * q;
    const phi = (p - 1n) * (q - 1n);
    let e = 65537n;
    if (e >= phi || gcd(e, phi) !== 1n) {
      e = 3n;
      while (e < phi && gcd(e, phi) !== 1n) e += 2n;
    }
    const d = modInv(e, phi);

    Object.assign(S, { p, q, n, phi, e, d, pub: [e, n], priv: [d, n] });

    // Key grid
    document.getElementById('kgGrid').innerHTML = [
      ['p',              'Bilangan prima pertama',         p],
      ['q',              'Bilangan prima kedua',           q],
      ['n = p × q',      'Modulus RSA',                   n],
      ['φ(n) = (p−1)(q−1)', 'Euler totient',              phi],
      ['e',              'Eksponen publik',                e],
      ['d',              'Kunci privat (invers modular e)', d],
    ].map(([l, h, v]) =>
      `<div class="key-item">
        <div class="ki-label" title="${h}">${l}</div>
        <div class="ki-val">${v}</div>
      </div>`
    ).join('');

    document.getElementById('pubKeyVal').textContent  = `(e=${e}, n=${n})`;
    document.getElementById('privKeyVal').textContent = `(d=${d}, n=${n})`;

    // Visualisasi
    document.getElementById('kgVis').innerHTML = [
      ['blue',  'Pilih dua bilangan prima',
        `p = <b>${p}</b>, q = <b>${q}</b>`, 0],
      ['blue',  'Hitung modulus n',
        `n = p × q &nbsp;=&nbsp; ${p} × ${q} &nbsp;=&nbsp; <b>${n}</b>`, 1],
      ['blue',  'Hitung Euler totient φ(n)',
        `φ(n) = (p−1)(q−1) &nbsp;=&nbsp; (${p - 1n})(${q - 1n}) &nbsp;=&nbsp; <b>${phi}</b>`, 2],
      ['green', 'Pilih eksponen publik e',
        `e = <b>${e}</b> &nbsp;— dipilih agar GCD(e, φ(n)) = 1 &nbsp;✓`, 3],
      ['green', 'Hitung kunci privat d via Extended Euclidean',
        `d = e⁻¹ mod φ(n) &nbsp;=&nbsp; ${e}⁻¹ mod ${phi} &nbsp;=&nbsp; <b>${d}</b>`, 4],
      ['green', 'Pasangan kunci berhasil dibangkitkan',
        `<span class="g">Public Key (${e}, ${n})</span> · <span class="a">Private Key (${d}, ${n})</span>`, 5],
    ].map(([c, t, detail, i]) => step(i + 1, c, t, detail, i)).join('');

    document.getElementById('kg-out').style.display = 'block';

  } catch (e) {
    document.getElementById('kg-err').innerHTML = err('Input tidak valid. Pastikan p dan q adalah bilangan bulat positif.');
  }
}

// ══════════════════════════════
//   ENKRIPSI
// ══════════════════════════════
function doEnc() {
  document.getElementById('enc-err').innerHTML = '';
  if (!S.pub) {
    document.getElementById('enc-err').innerHTML = warn('Generate Key terlebih dahulu!');
    return;
  }
  const msg = document.getElementById('inPlain').value;
  if (!msg.trim()) {
    document.getElementById('enc-err').innerHTML = err('Masukkan pesan terlebih dahulu.');
    return;
  }

  const [e, n] = S.pub;
  const rows = msg.split('').map(c => {
    const m = BigInt(c.charCodeAt(0));
    return { c, m, ci: modPow(m, e, n) };
  });
  const cipher = rows.map(r => r.ci.toString()).join(' ');
  S.lastCipher = cipher;

  document.getElementById('encMono').textContent = cipher;

  const trows = rows.map(r =>
    `<tr>
      <td>${r.c === ' ' ? '[spasi]' : escHtml(r.c)}</td>
      <td>${r.m}</td>
      <td>${r.ci}</td>
    </tr>`
  ).join('');

  document.getElementById('encVis').innerHTML = [
    step(1, 'blue', 'Rumus enkripsi RSA',
      `C = M<sup>e</sup> mod n &nbsp;→&nbsp; menggunakan e = <b>${e}</b>, n = <b>${n}</b>`, 0),
    step(2, 'blue', 'Konversi setiap karakter ke nilai ASCII desimal',
      `Setiap huruf/simbol diubah ke angka berdasarkan standar ASCII`, 1),
    `<div class="vis-step" style="animation-delay:120ms">
      <div class="vs-num blue">3</div>
      <div class="vs-body">
        <div class="vs-title">Enkripsi per karakter: C = M<sup>e</sup> mod n</div>
        <div class="vs-detail">
          <table class="char-table">
            <thead><tr><th>Karakter</th><th>ASCII (M)</th><th>Ciphertext C</th></tr></thead>
            <tbody>${trows}</tbody>
          </table>
        </div>
      </div>
    </div>`,
    step(4, 'green', `${rows.length} karakter berhasil dienkripsi`,
      `<span class="g">Ciphertext siap. Salin dan gunakan untuk dekripsi.</span>`, 3),
  ].join('');

  document.getElementById('enc-out').style.display = 'block';
}

// ══════════════════════════════
//   DEKRIPSI
// ══════════════════════════════
function doDec() {
  document.getElementById('dec-err').innerHTML = '';
  if (!S.priv) {
    document.getElementById('dec-err').innerHTML = warn('Generate Key terlebih dahulu!');
    return;
  }
  const raw = document.getElementById('inCipher').value.trim();
  if (!raw) {
    document.getElementById('dec-err').innerHTML = err('Masukkan ciphertext terlebih dahulu.');
    return;
  }
  if (!/^[\d\s]+$/.test(raw)) {
    document.getElementById('dec-err').innerHTML = err('Format ciphertext tidak valid. Ciphertext hanya boleh berisi angka dipisah spasi.');
    return;
  }

  try {
    const [d, n] = S.priv;
    const parts = raw.split(/\s+/).filter(x => x);
    const rows = parts.map(c => {
      const C = BigInt(c);
      const m = modPow(C, d, n);
      return { c, m, ch: String.fromCharCode(Number(m)) };
    });
    const plain = rows.map(r => r.ch).join('');

    const trows = rows.map(r =>
      `<tr>
        <td>${r.c}</td>
        <td>${r.m}</td>
        <td>${r.ch === ' ' ? '[spasi]' : escHtml(r.ch)}</td>
      </tr>`
    ).join('');

    document.getElementById('decVis').innerHTML = [
      step(1, 'blue', 'Rumus dekripsi RSA',
        `M = C<sup>d</sup> mod n &nbsp;→&nbsp; menggunakan d = <b>${d}</b>, n = <b>${n}</b>`, 0),
      step(2, 'blue', 'Proses setiap blok ciphertext',
        `Setiap angka dikembalikan ke nilai ASCII asli melalui invers fungsi RSA`, 1),
      `<div class="vis-step" style="animation-delay:120ms">
        <div class="vs-num blue">3</div>
        <div class="vs-body">
          <div class="vs-title">Dekripsi per blok: M = C<sup>d</sup> mod n</div>
          <div class="vs-detail">
            <table class="char-table">
              <thead><tr><th>Ciphertext (C)</th><th>ASCII (M)</th><th>Karakter</th></tr></thead>
              <tbody>${trows}</tbody>
            </table>
          </div>
        </div>
      </div>`,
      step(4, 'green', `${rows.length} blok berhasil didekripsi`,
        `<span class="g">Pesan asli berhasil dipulihkan.</span>`, 3),
    ].join('');

    document.getElementById('decOut').textContent = plain;
    document.getElementById('dec-out').style.display = 'block';

  } catch (ex) {
    document.getElementById('dec-err').innerHTML = err('Format ciphertext tidak valid. Gunakan angka dipisah spasi.');
  }
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}