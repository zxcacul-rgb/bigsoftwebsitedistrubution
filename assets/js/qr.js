/* رمز QR صغير بلا مكتبات: نصّ (بايت) بتصحيح M حتى النسخة 10. يعيد نص SVG path وعدد المربعات. */
window.qr = (text) => {
  const D = new TextEncoder().encode(text), EC = [, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], TOT = [, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  let v = 1; while (v <= 10 && TOT[v] - EC[v] * BL[v] < D.length + (v > 9 ? 3 : 2)) v++; if (v > 10) throw new Error('long');
  const n = 17 + 4 * v, cap = TOT[v] - EC[v] * BL[v];
  /* البيانات */
  const bits = [], put = (x, k) => { while (k--) bits.push(x >> k & 1); };
  put(4, 4); put(D.length, v > 9 ? 16 : 8); D.forEach((b) => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 236; data.length < cap; p ^= 253) data.push(p);
  /* ريد–سولومون */
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >> 7) * 285; z ^= (y >> i & 1) * x; } return z; };
  const e = EC[v], gen = Array(e).fill(0); gen[e - 1] = 1; for (let i = 0, r = 1; i < e; i++) { for (let j = 0; j < e; j++) { gen[j] = mul(gen[j], r); if (j + 1 < e) gen[j] ^= gen[j + 1]; } r = mul(r, 2); }
  const ecc = (d) => { const r = Array(e).fill(0); d.forEach((b) => { const f = b ^ r.shift(); r.push(0); gen.forEach((g, i) => { r[i] ^= mul(g, f); }); }); return r; };
  const short = BL[v] - cap % BL[v], len = cap / BL[v] | 0, blocks = []; for (let i = 0, k = 0; i < BL[v]; i++) { const s = data.slice(k, k += len + (i < short ? 0 : 1)); blocks.push([s, ecc(s)]); }
  const code = []; for (let i = 0; i <= len; i++) blocks.forEach(([s]) => { if (i < s.length) code.push(s[i]); }); for (let i = 0; i < e; i++) blocks.forEach(([, c]) => code.push(c[i]));
  /* الرسم */
  const M = Array.from({ length: n }, () => Array(n).fill(null)), F = Array.from({ length: n }, () => Array(n).fill(false)), set = (x, y, b) => { if (x >= 0 && y >= 0 && x < n && y < n) { M[y][x] = !!b; F[y][x] = true; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 == 0); set(i, 6, i % 2 == 0); }
  [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d != 2 && d != 4); } });
  if (v > 1) { const last = n - 7, pos = v < 7 ? [6, last] : [6, (6 + last) / 2, last]; pos.forEach((x, i) => pos.forEach((y, j) => { if ((i == 0 && j == 0) || (i == 0 && j == pos.length - 1) || (i == pos.length - 1 && j == 0)) return; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) set(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) != 1); })); }
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = i / 3 | 0; set(a, c, b >> i & 1); set(c, a, b >> i & 1); } }
  const format = (mask) => { let r = mask; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const b = (mask << 10 | r) ^ 0x5412, g = (i) => b >> i & 1; for (let i = 0; i < 6; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, 1); };
  format(0); let k = 0;
  for (let r = n - 1; r >= 1; r -= 2) { if (r == 6) r = 5; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) == 0 ? n - 1 - i : i; if (!F[y][x]) { M[y][x] = k < code.length * 8 ? !!(code[k >> 3] >> 7 - (k & 7) & 1) : false; k++; } } }
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = (m) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && !MASK[m](x, y)) M[y][x] = !M[y][x]; };
  const cost = () => { let c = 0, dark = 0; const line = (get) => { for (let i = 0; i < n; i++) { let run = 1, s = +get(i, 0) + ''; for (let j = 1; j < n; j++) { s += +get(i, j); if (get(i, j) == get(i, j - 1)) { run++; if (run == 5) c += 3; else if (run > 5) c++; } else run = 1; } for (const p of ['00001011101', '10111010000']) for (let a = s.indexOf(p); a >= 0; a = s.indexOf(p, a + 1)) c += 40; } }; line((i, j) => M[i][j]); line((i, j) => M[j][i]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { dark += M[y][x]; if (x && y && M[y][x] == M[y - 1][x] && M[y][x] == M[y][x - 1] && M[y][x] == M[y - 1][x - 1]) c += 3; } return c + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10; };
  let best = 0, low = Infinity; for (let m = 0; m < 8; m++) { flip(m); format(m); const c = cost(); if (c < low) { low = c; best = m; } flip(m); } flip(best); format(best);
  let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y][x]) { let w = 1; while (M[y][x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; }
  return { n, d };
};
