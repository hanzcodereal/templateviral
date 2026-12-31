import crypto from 'node:crypto';
import zlib from 'node:zlib';

export const BASE = 'https://templateviral.web.id';
const INFO = Buffer.from('TemplateViral private JSON v2');
export const HEADERS: Record<string, string> = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en;q=0.8',
  referer: `${BASE}/`,
  origin: BASE,
  'sec-fetch-site': 'same-origin',
  'sec-fetch-mode': 'cors',
  'sec-fetch-dest': 'empty'
};

export const fail = (code: string, message: string): never => {
  throw Object.assign(new Error(message), { code });
};

const jar = new Map<string, string>();
const cookieHeader = () => [...jar].map(([name, value]) => `${name}=${value}`).join('; ');

const storeCookies = (response: Response) => {
  for (const cookie of response.headers.getSetCookie?.() || []) {
    const pair = cookie.split(';')[0];
    const at = pair.indexOf('=');
    if (at > 0) jar.set(pair.slice(0, at).trim(), pair.slice(at + 1));
  }
};

const pair = (number: number) => Buffer.from([(number >> 8) & 255, number & 255]);
const KEM_SUITE = Buffer.concat([Buffer.from('KEM'), pair(16)]);
const HPKE_SUITE = Buffer.concat([Buffer.from('HPKE'), pair(16), pair(1), pair(2)]);
const extract = (salt: Buffer, input: Buffer) => crypto.createHmac('sha256', salt.length ? salt : Buffer.alloc(32)).update(input).digest();

const expand = (key: Buffer, info: Buffer, length: number) => {
  let out: Buffer = Buffer.alloc(0);
  let block: Buffer = Buffer.alloc(0);
  for (let counter = 1; out.length < length; counter += 1) {
    block = crypto.createHmac('sha256', key).update(Buffer.concat([block, info, Buffer.from([counter])])).digest();
    out = Buffer.concat([out, block]);
  }
  return out.subarray(0, length);
};

const labeledExtract = (suite: Buffer, salt: Buffer, label: string, input: Buffer) => extract(salt, Buffer.concat([Buffer.from('HPKE-v1'), suite, Buffer.from(label), input]));
const labeledExpand = (suite: Buffer, key: Buffer, label: string, info: Buffer, length: number) => expand(key, Buffer.concat([pair(length), Buffer.from('HPKE-v1'), suite, Buffer.from(label), info]), length);

const schedule = (shared: Buffer) => {
  const context = Buffer.concat([Buffer.from([0]), labeledExtract(HPKE_SUITE, Buffer.alloc(0), 'psk_id_hash', Buffer.alloc(0)), labeledExtract(HPKE_SUITE, Buffer.alloc(0), 'info_hash', INFO)]);
  const secret = labeledExtract(HPKE_SUITE, shared, 'secret', Buffer.alloc(0));
  return { key: labeledExpand(HPKE_SUITE, secret, 'key', context, 32), nonce: labeledExpand(HPKE_SUITE, secret, 'base_nonce', context, 12) };
};

const sharedSecret = (dh: Buffer, enc: Buffer, recipient: Buffer) => {
  const early = labeledExtract(KEM_SUITE, Buffer.alloc(0), 'eae_prk', dh);
  return labeledExpand(KEM_SUITE, early, 'shared_secret', Buffer.concat([enc, recipient]), 32);
};

const reply = crypto.createECDH('prime256v1');
reply.generateKeys();
const replyPublic = reply.getPublicKey();
const replyId = `${replyPublic.subarray(1, 33).toString('base64url')}.${replyPublic.subarray(33, 65).toString('base64url')}`;
let serverKeyId = '';
let serverPublic: Buffer | null = null;

const setServerKey = (id: string | null) => {
  if (!id || id === serverKeyId) return;
  const [x, y] = String(id).split('.');
  if (!x || !y) return;
  serverKeyId = String(id);
  serverPublic = Buffer.concat([Buffer.from([4]), Buffer.from(x, 'base64url'), Buffer.from(y, 'base64url')]);
};

const fetchServerKey = async (force: boolean) => {
  if (serverPublic && !force) return;
  const response = await fetch(`${BASE}/api/watermark/key`, { headers: { ...HEADERS, 'x-tv-proto': '2', cookie: cookieHeader() }, signal: AbortSignal.timeout(30000) });
  storeCookies(response);
  const text = (await response.text()).trim();
  if (!response.ok || !text.includes('.')) fail('KEY_ERROR', `TemplateViral server key request failed (HTTP ${response.status})`);
  setServerKey(text);
};

const seal = (aad: Buffer, plain: Buffer) => {
  const ephemeral = crypto.createECDH('prime256v1');
  ephemeral.generateKeys();
  const enc = ephemeral.getPublicKey();
  const { key, nonce } = schedule(sharedSecret(ephemeral.computeSecret(serverPublic!), enc, serverPublic!));
  const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce);
  cipher.setAAD(aad);
  return Buffer.concat([enc, cipher.update(plain), cipher.final(), cipher.getAuthTag()]);
};

const open = (aad: Buffer, body: Buffer) => {
  const enc = body.subarray(0, 65);
  const sealed = body.subarray(65);
  const { key, nonce } = schedule(sharedSecret(reply.computeSecret(enc), enc, replyPublic));
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonce);
  decipher.setAAD(aad);
  decipher.setAuthTag(sealed.subarray(sealed.length - 16));
  return Buffer.concat([decipher.update(sealed.subarray(0, sealed.length - 16)), decipher.final()]);
};

export const api = async (path: string, body: object | null = null, attempt = 0): Promise<any> => {
  const method = body === null ? 'GET' : 'POST';
  const requestId = crypto.randomUUID();
  const aadText = [requestId, method, path, replyId].join('|');
  const headers: Record<string, string> = { ...HEADERS, 'x-tv-proto': '2', 'x-tv-reply': replyId, 'x-tv-request': requestId, 'x-tv-compress': 'gzip', cookie: cookieHeader() };
  let payload: Buffer | undefined;
  if (body !== null) {
    await fetchServerKey(attempt > 0);
    headers['x-tv-key'] = serverKeyId;
    headers['content-type'] = 'application/octet-stream';
    payload = seal(Buffer.from(aadText), Buffer.from(JSON.stringify(body)));
  }
  let response!: Response;
  try {
    response = await fetch(BASE + path, { method, headers, body: payload ? new Uint8Array(payload) : undefined, signal: AbortSignal.timeout(60000) });
  } catch (error) {
    fail('NETWORK_ERROR', `TemplateViral request failed: ${(error as Error).message}`);
  }
  storeCookies(response);
  setServerKey(response.headers.get('x-tv-key'));
  const bytes = Buffer.from(await response.arrayBuffer());
  const type = (response.headers.get('content-type') || '').split(';')[0];
  if ((response.status === 409 || (response.status === 403 && !type)) && attempt < 2) {
    await fetchServerKey(true);
    return api(path, body, attempt + 1);
  }
  if (type !== 'application/octet-stream' || bytes.length < 82) fail('API_ERROR', `TemplateViral returned HTTP ${response.status} without an encrypted JSON body`);
  let plain!: Buffer;
  try {
    plain = open(Buffer.from(`${aadText}|${response.status}`), bytes);
  } catch {
    fail('DECRYPT_ERROR', 'TemplateViral encrypted response could not be opened');
  }
  const data = JSON.parse(plain[0] === 31 && plain[1] === 139 ? zlib.gunzipSync(plain).toString() : plain.toString());
  if (!response.ok) {
    const message = data?.error || `TemplateViral HTTP ${response.status}`;
    const code = response.status === 404 ? 'NOT_FOUND' : /pro required|requires pro/i.test(message) ? 'PRO_REQUIRED' : response.status === 401 ? 'AUTH_REQUIRED' : response.status === 400 ? 'INVALID_INPUT' : 'API_ERROR';
    fail(code, message);
  }
  return data;
};
