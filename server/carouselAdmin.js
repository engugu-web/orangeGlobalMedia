import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const REPOSITORY = 'engugu-web/orangeGlobalMedia-images';
const BRANCH = 'main';
const COOKIE = 'ogm_carousel_session';
const SESSION_SECONDS = 8 * 60 * 60;
const MAX_UPLOAD = 3 * 1024 * 1024;
const MAX_BODY = 4 * 1024 * 1024 + 2048;
const IMAGE_PATH = /^images\/[^/\\\x00-\x1f]+\.(png|jpe?g|webp|avif)$/i;
const SHA = /^[a-f0-9]{40}$/;

class ApiError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}
const fail = (status, message, code) => { throw new ApiError(status, message, code); };
const digest = value => createHash('sha256').update(value).digest();
const equal = (a, b) => timingSafeEqual(digest(a), digest(b));
const json = (res, status, data) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
};

async function readBody(req) {
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    fail(415, '请使用图片管理页面提交。');
  }
  if (Number(req.headers['content-length']) > MAX_BODY) fail(413, '图片过大，请压缩后重试。');
  if (req.body !== undefined) {
    if (Buffer.byteLength(typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) > MAX_BODY) fail(413, '图片过大，请压缩后重试。');
    if (typeof req.body === 'object' && req.body !== null && !Buffer.isBuffer(req.body)) return req.body;
    try { return JSON.parse(String(req.body)); } catch { fail(400, '提交内容无效。'); }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) fail(413, '图片过大，请压缩后重试。');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { fail(400, '提交内容无效。'); }
}

// Validate the bytes, not the user-supplied filename or Content-Type.
export function imageExtension(bytes) {
  if (bytes.length < 16) return null;
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) && bytes.toString('ascii', 12, 16) === 'IHDR') return 'png';
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'jpg';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (bytes.toString('ascii', 4, 8) === 'ftyp') {
    const end = Math.min(bytes.readUInt32BE(0), bytes.length, 128);
    for (let offset = 8; offset + 4 <= end; offset += 4) {
      if (offset !== 12 && ['avif', 'avis'].includes(bytes.toString('ascii', offset, offset + 4))) return 'avif';
    }
  }
  return null;
}

export function createCarouselAdmin({ env = process.env, fetchImpl = fetch, now = Date.now } = {}) {
  const attempts = new Map();
  const configured = () => typeof env.CAROUSEL_ADMIN_PASSWORD === 'string' && env.CAROUSEL_ADMIN_PASSWORD.length >= 16 && !!env.CAROUSEL_GITHUB_TOKEN;
  const secret = () => createHash('sha256').update(`${env.CAROUSEL_ADMIN_PASSWORD}\0${env.CAROUSEL_GITHUB_TOKEN}`).digest();
  const sign = (purpose, payload) => createHmac('sha256', secret()).update(`${purpose}:${payload}`).digest('base64url');
  const ticket = (purpose, payload) => {
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return `${encoded}.${sign(purpose, encoded)}`;
  };
  const verify = (purpose, value) => {
    if (typeof value !== 'string' || value.length > 2048) return null;
    const [payload, signature, extra] = value.split('.');
    if (!payload || !signature || extra || !equal(sign(purpose, payload), signature)) return null;
    try {
      const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
      return Number.isSafeInteger(data.exp) && data.exp > now() ? data : null;
    } catch { return null; }
  };
  function session(req) {
    const raw = String(req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE}=`));
    return raw ? verify('session', raw.slice(COOKIE.length + 1)) : null;
  }
  function setCookie(req, res, value, maxAge) {
    const secure = env.VERCEL || String(req.headers['x-forwarded-proto']).split(',')[0] === 'https';
    res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/api/carousel-admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`);
  }
  function sameOrigin(req) {
    const origin = req.headers.origin;
    const host = req.headers.host;
    try {
      const parsed = new URL(origin);
      if (!['https:', 'http:'].includes(parsed.protocol) || parsed.host !== host) fail(403, '请求来源无效，请刷新管理页面。');
    } catch { fail(403, '请求来源无效，请刷新管理页面。'); }
    if (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site'])) fail(403, '请求来源无效。');
  }
  async function github(path, options = {}) {
    let response;
    try {
      response = await fetchImpl(`https://api.github.com/repos/${REPOSITORY}${path}`, {
        ...options,
        headers: {
          Accept: 'application/vnd.github+json', Authorization: `Bearer ${env.CAROUSEL_GITHUB_TOKEN}`,
          'X-GitHub-Api-Version': '2026-03-10', 'User-Agent': 'Orange-Carousel-Admin',
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        },
        signal: AbortSignal.timeout(20000),
      });
    } catch { fail(502, '图片服务暂时无法连接，请稍后重试。'); }
    if (!response.ok) {
      if (response.status === 409 || response.status === 422) fail(409, '图片已被其他操作更新，请重新加载后再发布。', 'CONFLICT');
      if (response.status === 401 || response.status === 403) fail(502, '图片管理权限暂不可用，请联系管理员检查配置。', 'STORAGE_ACCESS');
      fail(502, '图片服务暂时不可用，请稍后重试。');
    }
    return response.json();
  }
  async function readImages(revision) {
    const head = revision || (await github(`/git/ref/heads/${BRANCH}`)).object.sha;
    const commit = await github(`/git/commits/${head}`);
    const tree = await github(`/git/trees/${commit.tree.sha}?recursive=1`);
    if (tree.truncated) fail(502, '图片列表过大，暂时无法读取。');
    const images = tree.tree.filter(item => item.type === 'blob' && item.mode === '100644' && IMAGE_PATH.test(item.path))
      .sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }));
    if (images.length > 48) fail(409, '现有图片超过 48 张，请先整理图片仓库。');
    return { head, tree: commit.tree.sha, images };
  }
  async function publish(body, currentSession) {
    if (!body || !SHA.test(body.revision || '') || !Array.isArray(body.images) || !body.images.length || body.images.length > 48) fail(400, '请保留 1–48 张图片后发布。');
    const current = await readImages();
    if (current.head !== body.revision) fail(409, '图片已被其他操作更新，请重新加载后再发布。', 'CONFLICT');
    const existing = new Map(current.images.map(item => [item.path, item]));
    const desired = body.images.map((item, index) => {
      if (!item || !SHA.test(item.sha || '')) fail(400, '图片信息无效，请重新选择图片。');
      let extension;
      if (item.uploadToken) {
        const upload = verify('upload', item.uploadToken);
        if (!upload || upload.sid !== currentSession.sid || upload.sha !== item.sha || upload.extension !== item.extension) fail(400, '上传凭证已失效，请重新选择图片。');
        extension = upload.extension;
      } else {
        const original = existing.get(item.path);
        if (!original || original.sha !== item.sha) fail(400, '图片信息已变更，请重新加载。');
        extension = item.path.split('.').pop().toLowerCase();
      }
      return { path: `images/${String(index + 1).padStart(3, '0')}.${extension}`, mode: '100644', type: 'blob', sha: item.sha };
    });
    const changes = desired.filter(item => existing.get(item.path)?.sha !== item.sha);
    const paths = new Set(desired.map(item => item.path));
    for (const item of current.images) if (!paths.has(item.path)) changes.push({ path: item.path, mode: '100644', type: 'blob', sha: null });
    // Even an unchanged retry creates a commit so a failed Pages publication can run again.
    const tree = changes.length ? await github('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: current.tree, tree: changes }) }) : { sha: current.tree };
    const commit = await github('/git/commits', { method: 'POST', body: JSON.stringify({ message: `Update homepage carousel (${desired.length} images)`, tree: tree.sha, parents: [current.head] }) });
    // A concurrent publish must fail instead of discarding another editor's changes.
    await github(`/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha, force: false }) });
    return { revision: commit.sha, status: 'publishing', count: desired.length };
  }
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    try {
      const url = new URL(req.url, 'http://localhost');
      const action = url.searchParams.get('action') || 'session';
      const methods = { session: 'GET', login: 'POST', logout: 'POST', images: 'GET', upload: 'POST', publish: 'POST', status: 'GET' };
      if (!methods[action]) fail(404, '没有找到此功能。');
      if (req.method !== methods[action]) { res.setHeader('Allow', methods[action]); fail(405, '请求方式无效。'); }
      if (action === 'session') return json(res, 200, { configured: configured(), authenticated: configured() && !!session(req) });
      if (req.method === 'POST') sameOrigin(req);
      if (action === 'logout') { setCookie(req, res, '', 0); return json(res, 200, {}); }
      if (!configured()) fail(503, '管理服务尚未完成配置，请联系管理员。', 'NOT_CONFIGURED');
      if (action === 'login') {
        const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
        const previous = attempts.get(ip);
        if (previous?.until > now() && previous.count >= 10) fail(429, '尝试次数过多，请 15 分钟后重试。');
        const body = await readBody(req);
        if (typeof body?.password !== 'string' || body.password.length > 1024 || !equal(body.password, env.CAROUSEL_ADMIN_PASSWORD)) {
          if (attempts.size > 2000) for (const [key, value] of attempts) if (value.until <= now()) attempts.delete(key);
          attempts.set(ip, { count: previous?.until > now() ? previous.count + 1 : 1, until: previous?.until > now() ? previous.until : now() + 15 * 60 * 1000 });
          fail(401, '密码不正确，请重试。');
        }
        attempts.delete(ip);
        setCookie(req, res, ticket('session', { sid: randomBytes(18).toString('base64url'), exp: now() + SESSION_SECONDS * 1000 }), SESSION_SECONDS);
        return json(res, 200, { authenticated: true });
      }
      const authenticated = session(req);
      if (!authenticated) fail(401, '登录已过期，请重新登录。', 'UNAUTHORIZED');
      if (action === 'images') {
        const result = await readImages();
        return json(res, 200, {
          revision: result.head,
          images: result.images.map(item => ({ path: item.path, sha: item.sha, size: item.size, name: item.path.slice(7), url: `https://raw.githubusercontent.com/${REPOSITORY}/${result.head}/${item.path.split('/').map(encodeURIComponent).join('/')}` })),
          limits: { maxImages: 48, maxUploadBytes: MAX_UPLOAD },
        });
      }
      if (action === 'upload') {
        const body = await readBody(req);
        if (!body || typeof body.base64 !== 'string' || !body.base64.length || body.base64.length > Math.ceil(MAX_UPLOAD / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(body.base64)) fail(400, '图片内容无效或超过 3 MB，请重新选择。');
        const bytes = Buffer.from(body.base64, 'base64');
        const extension = imageExtension(bytes);
        if (!extension || bytes.length > MAX_UPLOAD) fail(400, '仅支持 JPG、PNG、WebP 和 AVIF 图片，最大 3 MB。');
        const blob = await github('/git/blobs', { method: 'POST', body: JSON.stringify({ content: body.base64, encoding: 'base64' }) });
        return json(res, 200, { sha: blob.sha, extension, size: bytes.length, uploadToken: ticket('upload', { sid: authenticated.sid, sha: blob.sha, extension, exp: now() + SESSION_SECONDS * 1000 }) });
      }
      if (action === 'publish') return json(res, 200, await publish(await readBody(req), authenticated));
      if (action === 'status') {
        const revision = url.searchParams.get('revision');
        if (!SHA.test(revision || '')) fail(400, '发布编号无效。');
        const runs = await github(`/actions/workflows/publish.yml/runs?head_sha=${revision}&per_page=5`);
        const run = runs.workflow_runs?.[0];
        const status = !run || run.status !== 'completed' ? 'publishing' : run.conclusion === 'success' ? 'published' : 'failed';
        return json(res, 200, { status, ...(status === 'failed' ? { message: '图片发布未完成，请稍后重试或联系管理员。' } : {}) });
      }
    } catch (error) {
      // Never include upstream responses, credentials, request bodies or stack traces.
      return json(res, error instanceof ApiError ? error.status : 500, { error: error instanceof ApiError ? error.message : '操作暂时失败，请稍后重试。', ...(error.code ? { code: error.code } : {}) });
    }
  };
}
