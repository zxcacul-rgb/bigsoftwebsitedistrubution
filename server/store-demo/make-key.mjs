/* مفتاح توقيع النسخ التجريبية: يُنشأ مرّة واحدة في العمر.
   ⚠️ لا تغيّره ولا تضيّعه: تغييره يعيد عدّاد الـ7 أيام لكل الهواتف ويلغي تسجيل التطبيق عند Google.
   الاستعمال:  node server/store-demo/make-key.mjs   (يحتاج openssl، وهو مع Git) */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash, createPrivateKey, createPublicKey } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../.local/store-demo'), out = path.join(dir, 'key.json');
if (fs.existsSync(out)) { console.error('المفتاح موجود، لن أستبدله: ' + out); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const pem = path.join(dir, 'k.pem'), crt = path.join(dir, 'c.der');
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '14600', '-subj', '/CN=BIGSOFT Store Demo/O=BIGSOFT', '-keyout', pem, '-outform', 'DER', '-out', crt], { stdio: 'ignore', env: { ...process.env, MSYS_NO_PATHCONV: '1' } });
const key = createPrivateKey(fs.readFileSync(pem)), cert = fs.readFileSync(crt);
fs.writeFileSync(out, JSON.stringify({
  SIGN_KEY: key.export({ type: 'pkcs8', format: 'der' }).toString('base64'), SIGN_CERT: cert.toString('base64'),
  SIGN_SPKI: createPublicKey(key).export({ type: 'spki', format: 'der' }).toString('base64'),
  sha256: createHash('sha256').update(cert).digest('hex').toUpperCase().match(/../g).join(':'),
}, null, 1));
fs.unlinkSync(pem); fs.unlinkSync(crt);
console.log('تم: ' + out);
