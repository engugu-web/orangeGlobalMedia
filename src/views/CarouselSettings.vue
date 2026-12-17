<template>
  <div class="carousel-settings">
    <header class="settings-header">
      <router-link to="/" class="settings-brand" aria-label="返回首页"><img :src="logo" alt="ORANGE" /></router-link>
      <span class="header-divider" aria-hidden="true"></span><span class="header-label">网站设置</span>
      <div class="header-actions"><router-link to="/">返回首页 <span aria-hidden="true">↗</span></router-link><button v-if="authenticated" class="text-button" :disabled="busy" @click="logout">退出登录</button></div>
    </header>

    <main v-if="checking" class="login-area"><p class="loading-line" role="status">正在连接管理服务…</p></main>
    <main v-else-if="!authenticated" class="login-area">
      <section class="login-card" aria-labelledby="login-title">
        <span class="login-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg></span>
        <p class="settings-eyebrow">ORANGE · 管理入口</p>
        <h1 id="login-title">首页轮播管理</h1>
        <p class="login-description">登录后替换图片，更新首页的品牌展示。</p>
        <p v-if="configured === false" class="notice notice-warm" role="status">管理服务尚未完成配置，暂时无法登录。</p>
        <form v-else @submit.prevent="login">
          <label for="admin-password">管理密码</label>
          <input id="admin-password" ref="passwordInput" v-model="password" type="password" autocomplete="current-password" placeholder="请输入管理密码" required :disabled="signingIn" />
          <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          <button class="button primary login-submit" type="submit" :disabled="signingIn || !password">{{ signingIn ? '正在登录…' : '登录管理页' }}<span aria-hidden="true">→</span></button>
        </form>
        <button v-if="configured === false" class="button secondary login-submit" @click="checkSession">重新检查</button>
        <p v-if="dirty" class="draft-reminder">未发布的修改仍保留在当前页面，登录后可继续。</p>
      </section>
      <p class="private-note">此入口不显示在官网导航中</p>
    </main>

    <main v-else class="settings-main">
      <div class="page-heading">
        <div><p class="settings-eyebrow">内容管理</p><h1>首页轮播图片<span class="private-badge">隐藏管理页</span></h1><p class="page-description">选择图片并调整顺序，预览满意后发布到首页。</p></div>
        <a class="button secondary preview-home" href="/#our-work" target="_blank" rel="noopener">查看首页 <span aria-hidden="true">↗</span></a>
      </div>

      <div v-if="error" class="notice notice-error" role="alert"><span>{{ error }}</span><button v-if="conflict || reloadNeeded" class="inline-button" :disabled="busy" @click="reload">重新加载</button><button v-else class="dismiss-notice" aria-label="关闭提示" @click="error = ''">×</button></div>
      <div v-if="publication.status" class="notice publication-notice" :class="publication.status === 'failed' ? 'notice-error' : publication.status === 'published' ? 'notice-success' : 'notice-warm'" role="status" aria-live="polite">
        <span class="status-dot" :class="{ pulsing: publication.status === 'publishing' }" aria-hidden="true"></span>
        <div><strong>{{ publicationTitle }}</strong><p>{{ publication.message || publicationDescription }}</p></div>
        <button v-if="publication.status === 'waiting'" class="inline-button" :disabled="polling" @click="checkPublication">{{ polling ? '检查中…' : '检查更新状态' }}</button>
        <button v-if="publication.status === 'failed'" class="inline-button" :disabled="!canEdit || conflict" @click="publish({ retry: true })">重新发布</button>
        <a v-if="publication.status === 'published'" class="inline-button" href="/#our-work" target="_blank" rel="noopener">查看首页 ↗</a>
      </div>

      <section class="image-panel" aria-labelledby="images-title" :aria-busy="busy || loadingImages">
        <div class="panel-toolbar">
          <div><h2 id="images-title">展示图片 <span class="image-count">{{ images.length }}</span></h2><p>按下方顺序轮播 · 最多 {{ limits.maxImages }} 张</p></div>
          <button class="button secondary add-button" :disabled="!canEdit || images.length >= limits.maxImages" @click="addInput?.click()"><span aria-hidden="true">＋</span> 添加图片</button>
        </div>
        <input ref="addInput" class="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/avif" multiple aria-label="添加轮播图片" @change="selectFiles($event, null)" />
        <input ref="replaceInput" class="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/avif" aria-label="替换轮播图片" @change="selectFiles($event, replaceTarget)" />

        <div v-if="loadingImages && !images.length" class="panel-empty" role="status">正在加载轮播图片…</div>
        <div v-else-if="!images.length" class="panel-empty"><p>暂时无法读取图片列表</p><button class="button secondary" :disabled="loadingImages" @click="reload">重新加载</button></div>
        <ol v-else class="image-grid">
          <li v-for="(item, index) in images" :key="item.id" class="image-card">
            <div class="image-preview"><img :src="item.url" :alt="`第 ${index + 1} 张轮播图片：${item.name}`" loading="lazy" /><span class="image-number">{{ String(index + 1).padStart(2, '0') }}</span><span v-if="item.local" class="draft-tag">待发布</span><button class="remove-image" :disabled="!canEdit || images.length <= 1" :aria-label="`删除第 ${index + 1} 张图片`" title="删除图片" @click="removeImage(index)">×</button></div>
            <div class="image-info"><p :title="item.name">{{ item.name }}</p><span>{{ formatSize(item.size) }}</span></div>
            <div class="image-actions"><button class="replace-button" :disabled="!canEdit" :aria-label="`替换第 ${index + 1} 张图片`" @click="chooseReplacement(item.id)">替换图片</button><button class="move-button" :disabled="!canEdit || index === 0" :aria-label="`将第 ${index + 1} 张图片前移`" title="前移" @click="moveImage(index, -1)">←</button><button class="move-button" :disabled="!canEdit || index === images.length - 1" :aria-label="`将第 ${index + 1} 张图片后移`" title="后移" @click="moveImage(index, 1)">→</button></div>
          </li>
        </ol>
        <p class="image-guidance">建议使用正方形图片。支持 JPG、PNG、WebP、AVIF，大图会自动优化后上传。</p>
      </section>

      <div class="save-bar">
        <div class="save-summary" role="status" aria-live="polite"><span class="status-dot" :class="{ unsaved: dirty }" aria-hidden="true"></span><div><strong>{{ workingLabel || (dirty ? '有未发布的修改' : '暂无未发布修改') }}</strong><p>点击发布后，官网所有访客都将看到更新。</p></div></div>
        <div class="save-actions"><button class="button secondary" :disabled="!dirty || !canEdit" @click="discard">放弃修改</button><button class="button primary" :disabled="!dirty || !canEdit || conflict || !images.length" @click="publish()">{{ workingLabel || '发布到首页' }}<span v-if="!workingLabel" aria-hidden="true">↗</span></button></div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { figmaAssets } from '../data/figmaAssets';
import { imageBase64, prepareCarouselImage, requestCarouselAdmin } from '../data/carouselAdmin';

const logo = figmaAssets.imgGroup;
const checking = ref(true), authenticated = ref(false), configured = ref(null), signingIn = ref(false);
const password = ref(''), error = ref(''), conflict = ref(false), loadingImages = ref(false), workingLabel = ref('');
const reloadNeeded = ref(false);
const images = ref([]), limits = ref({ maxImages: 48, maxUploadBytes: 3145728 });
const publication = ref({ status: '', revision: '', message: '' }), polling = ref(false);
const addInput = ref(null), replaceInput = ref(null), passwordInput = ref(null), replaceTarget = ref(null);
const originalOrder = ref('');
let revision = '', savedImages = [], pollTimer, pollStarted = 0, disposed = false;
const lifetime = new AbortController();
const api = (action, options = {}) => requestCarouselAdmin(action, { ...options, signal: lifetime.signal });
const dirty = computed(() => images.value.map(image => image.id).join('|') !== originalOrder.value);
const busy = computed(() => Boolean(workingLabel.value) || signingIn.value || publication.value.status === 'publishing');
const canEdit = computed(() => !busy.value && !loadingImages.value && Boolean(revision));
const publicationTitle = computed(() => ({ publishing: '图片已提交，正在更新官网', published: '首页轮播已更新', waiting: '图片已提交，仍在等待官网更新', failed: '官网更新暂未完成' }[publication.value.status]));
const publicationDescription = computed(() => ({ publishing: '更新通常需要一两分钟，你可以留在这里查看进度。', published: '刷新首页即可查看新图片。', waiting: '更新可能需要更长时间，请稍后检查状态。', failed: '已提交的图片仍会保留，请稍后检查更新状态。' }[publication.value.status]));
const release = items => items.filter(item => item.local).forEach(item => URL.revokeObjectURL(item.url));
const formatSize = size => !size ? '已发布图片' : size >= 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;

function showError(reason) {
  if (disposed || reason.name === 'AbortError') return;
  error.value = reason.message || '操作失败，请稍后重试。';
  if (reason.status === 401) { authenticated.value = false; password.value = ''; }
  if (reason.status === 409) { conflict.value = true; error.value = '图片列表已在其他地方更新。请重新加载后再修改，以免覆盖新的内容。'; }
}

async function checkSession() {
  checking.value = true; error.value = '';
  try {
    const state = await api('session');
    configured.value = state.configured;
    authenticated.value = state.authenticated;
    if (state.authenticated) await loadImages();
  } catch (reason) { showError(reason); }
  finally { checking.value = false; }
}

async function login() {
  signingIn.value = true; error.value = '';
  try {
    await api('login', { body: { password: password.value } });
    password.value = ''; authenticated.value = true; configured.value = true;
    if (!dirty.value || !revision) await loadImages();
    if (publication.value.revision && publication.value.status === 'publishing') checkPublication();
  } catch (reason) { showError(reason); }
  finally { signingIn.value = false; }
}

async function loadImages() {
  loadingImages.value = true;
  try {
    const result = await api('images');
    if (!Array.isArray(result.images) || !result.revision) throw new Error('图片列表读取失败，请重新加载。');
    const next = result.images.map(item => ({ ...item, id: `${item.path}:${item.sha}`, local: false }));
    release(images.value); images.value = next; savedImages = next.map(item => ({ ...item }));
    revision = result.revision; originalOrder.value = next.map(item => item.id).join('|');
    if (result.limits) limits.value = result.limits;
    conflict.value = false; reloadNeeded.value = false;
  } catch (reason) { reloadNeeded.value = true; throw reason; }
  finally { loadingImages.value = false; }
}

async function reload() {
  if (dirty.value && !window.confirm('重新加载会放弃当前未发布的修改，继续吗？')) return;
  error.value = '';
  try { await loadImages(); } catch (reason) { showError(reason); }
}

async function logout() {
  if (dirty.value && !window.confirm('退出登录会放弃当前未发布的修改，继续吗？')) return;
  workingLabel.value = '正在退出…';
  try {
    await api('logout', { body: {} });
    clearTimeout(pollTimer); release(images.value); images.value = []; savedImages = []; revision = ''; originalOrder.value = '';
    authenticated.value = false; password.value = ''; error.value = ''; publication.value = { status: '', revision: '', message: '' };
  } catch (reason) { showError(reason); }
  finally { workingLabel.value = ''; }
}

function chooseReplacement(id) { replaceTarget.value = id; replaceInput.value?.click(); }

async function selectFiles(event, targetId) {
  const files = Array.from(event.target.files || []); event.target.value = '';
  if (!files.length || !canEdit.value) return;
  error.value = '';
  if (!targetId && images.value.length + files.length > limits.value.maxImages) { error.value = `最多可使用 ${limits.value.maxImages} 张图片，请减少选择数量。`; return; }
  const prepared = [];
  workingLabel.value = '正在处理图片…';
  try {
    for (const file of files) prepared.push(await prepareCarouselImage(file, limits.value.maxUploadBytes));
    if (disposed) { release(prepared); return; }
    if (targetId) {
      const index = images.value.findIndex(image => image.id === targetId);
      if (index < 0) { release(prepared); return; }
      release([images.value[index]]); images.value.splice(index, 1, prepared[0]);
    } else images.value.push(...prepared);
  } catch (reason) { release(prepared); showError(reason); }
  finally { workingLabel.value = ''; }
}

function removeImage(index) { release(images.value.splice(index, 1)); }
function moveImage(index, direction) { const item = images.value.splice(index, 1)[0]; images.value.splice(index + direction, 0, item); }
function discard() { release(images.value); images.value = savedImages.map(item => ({ ...item })); error.value = ''; }

async function publish({ retry = false } = {}) {
  if ((!dirty.value && !retry) || !canEdit.value || conflict.value) return;
  error.value = ''; clearTimeout(pollTimer);
  try {
    const outgoing = [], uploads = images.value.filter(image => image.local).length;
    let uploaded = 0;
    workingLabel.value = '正在准备发布…';
    for (const item of images.value) {
      if (item.local) {
        workingLabel.value = `正在上传 ${++uploaded}/${uploads}…`;
        const upload = await api('upload', { body: { name: item.name, base64: await imageBase64(item.file) } });
        outgoing.push({ sha: upload.sha, extension: upload.extension, uploadToken: upload.uploadToken });
      } else outgoing.push({ path: item.path, sha: item.sha });
    }
    workingLabel.value = '正在提交更新…';
    const result = await api('publish', { body: { revision, images: outgoing } });
    publication.value = { status: result.status === 'published' ? 'published' : 'publishing', revision: result.revision, message: '' };
    originalOrder.value = images.value.map(item => item.id).join('|');
    revision = '';
    try { await loadImages(); } catch (reason) { showError(reason); }
    if (publication.value.status === 'publishing') { pollStarted = Date.now(); pollTimer = setTimeout(checkPublication, 4000); }
  } catch (reason) { showError(reason); }
  finally { workingLabel.value = ''; }
}

async function checkPublication() {
  if (!publication.value.revision || disposed || polling.value) return;
  clearTimeout(pollTimer); polling.value = true;
  try {
    const result = await api('status', { query: { revision: publication.value.revision } });
    const status = ['publishing', 'published', 'failed'].includes(result.status) ? result.status : 'publishing';
    publication.value = { ...publication.value, status, message: result.message || '' };
    if (status === 'publishing' && Date.now() - pollStarted < 180000) pollTimer = setTimeout(checkPublication, 6000);
    else if (status === 'publishing') publication.value.status = 'waiting';
  } catch (reason) {
    if (reason.status === 401) showError(reason);
    publication.value = { ...publication.value, status: 'waiting', message: '暂时无法获取更新进度，请稍后检查。' };
  } finally { polling.value = false; }
}

function protectDraft(event) { if (dirty.value || workingLabel.value) { event.preventDefault(); event.returnValue = ''; } }
onBeforeRouteLeave(() => !dirty.value && !workingLabel.value || window.confirm('离开会丢失未发布的修改，确定离开吗？'));
let previousTitle, robotsElement, previousRobots, createdRobots = false;
onMounted(() => {
  previousTitle = document.title; document.title = '首页轮播管理 · ORANGE';
  robotsElement = document.querySelector('meta[name="robots"]');
  if (!robotsElement) { robotsElement = document.createElement('meta'); robotsElement.name = 'robots'; document.head.appendChild(robotsElement); createdRobots = true; }
  previousRobots = robotsElement.getAttribute('content'); robotsElement.setAttribute('content', 'noindex, nofollow, noarchive');
  window.addEventListener('beforeunload', protectDraft); checkSession();
});
onBeforeUnmount(() => {
  disposed = true; lifetime.abort(); clearTimeout(pollTimer); release(images.value);
  window.removeEventListener('beforeunload', protectDraft); document.title = previousTitle;
  if (createdRobots) robotsElement?.remove();
  else if (previousRobots === null) robotsElement?.removeAttribute('content');
  else robotsElement?.setAttribute('content', previousRobots);
});
</script>

<style scoped>
.carousel-settings { min-height: 100vh; color: #20201e; background: #f7f7f5; font-family: var(--font-body), sans-serif; font-size: 15px; line-height: 1.5; }
.settings-header { height: 88px; display: flex; align-items: center; gap: 24px; padding-inline: max(32px, calc((100vw - 1344px) / 2)); background: #fff; border-bottom: 1px solid #e9e9e5; }
.settings-brand img { width: 145px; height: auto; }
.header-divider { height: 20px; width: 1px; background: #dcdcd7; }
.header-label { color: #71716b; font-size: 14px; }
.header-actions { margin-left: auto; display: flex; align-items: center; gap: 24px; font-size: 14px; }
.header-actions a:hover, .text-button:hover { color: var(--orange); }
.text-button { padding: 0; border: 0; background: none; color: #73736d; }
.settings-main { max-width: 1344px; margin: 0 auto; padding: 54px 32px 32px; }
.page-heading { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: 32px; }
.settings-eyebrow { font: 500 12px/1.5 var(--font-display), sans-serif; letter-spacing: .08em; color: #8c8c83; margin-bottom: 10px; }
h1 { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; font-size: 32px; line-height: 1.3; letter-spacing: -.035em; font-weight: 650; }
.private-badge { padding: 4px 10px; border: 1px solid #ddddd7; border-radius: 6px; font-size: 12px; font-weight: 400; letter-spacing: 0; color: #77776f; }
.page-description { color: #77776f; margin-top: 12px; }
.button { display: inline-flex; justify-content: center; align-items: center; gap: 14px; min-height: 44px; border-radius: 9px; padding: 11px 18px; font-size: 14px; font-weight: 600; white-space: nowrap; transition: background .2s ease, border-color .2s ease, box-shadow .2s ease; }
.button.primary { background: #ed5c32; border: 1px solid #ed5c32; color: #fff; }
.button.primary:hover:not(:disabled) { background: #d84d26; border-color: #d84d26; box-shadow: 0 3px 12px #d84d2625; }
.button.secondary { border: 1px solid #deded8; background: #fff; color: #3f3f39; }
.button.secondary:hover:not(:disabled) { background: #f6f6f3; border-color: #bdbdb5; }
button:disabled { cursor: not-allowed; opacity: .4; }
.image-panel { background: #fff; border: 1px solid #e5e5df; border-radius: 16px; overflow: hidden; }
.panel-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 26px 28px; border-bottom: 1px solid #edede8; }
.panel-toolbar h2 { display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 600; }
.image-count { font-size: 12px; font-weight: 500; padding: 1px 7px; border-radius: 5px; color: #74746e; background: #f0f0ec; }
.panel-toolbar p { color: #92928a; margin-top: 4px; font-size: 13px; }
.add-button { gap: 8px; }
.add-button > span { font-size: 21px; line-height: 1; font-weight: 400; }
.image-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; list-style: none; padding: 28px; margin: 0; }
.image-card { min-width: 0; }
.image-preview { position: relative; aspect-ratio: 1; overflow: hidden; border-radius: 10px; border: 1px solid #e6e6df; background: #f5f5f1; }
.image-preview img { width: 100%; height: 100%; object-fit: cover; }
.image-number, .draft-tag { position: absolute; left: 10px; top: 10px; border-radius: 5px; font-size: 11px; line-height: 1.5; padding: 3px 7px; background: #fffef2ef; color: #34342c; box-shadow: 0 1px 4px #0001; }
.draft-tag { top: auto; bottom: 10px; color: #a63e21; background: #fff1e7; font-weight: 500; }
.remove-image { position: absolute; right: 10px; top: 10px; width: 28px; height: 28px; padding: 0; border: 1px solid #ffffff7a; border-radius: 50%; color: #fff; background: #1b1b1b80; font-size: 20px; line-height: 1; transition: background .2s; }
.remove-image:hover:not(:disabled) { background: #a73123; }
.image-info { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 11px 0 9px; }
.image-info p { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 13px; }
.image-info span { flex-shrink: 0; color: #99998e; font-size: 11px; }
.image-actions { display: flex; align-items: center; gap: 6px; }
.replace-button, .move-button { min-height: 34px; border: 1px solid #e1e1db; border-radius: 6px; background: #fff; color: #66665d; font-size: 12px; transition: background .2s, border-color .2s; }
.replace-button { flex: 1; }
.move-button { width: 34px; font-size: 16px; }
.replace-button:hover:not(:disabled), .move-button:hover:not(:disabled) { border-color: #ed5c32; color: #d94d26; background: #fff7f2; }
.image-guidance { color: #92928a; font-size: 12px; border-top: 1px solid #edede8; padding: 17px 28px; }
.save-bar { position: sticky; bottom: 16px; z-index: 5; display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-top: 24px; padding: 18px 22px; background: #ffffffed; border: 1px solid #e1e1db; border-radius: 12px; box-shadow: 0 8px 30px #25251b0c; backdrop-filter: blur(14px); }
.save-summary { display: flex; gap: 12px; align-items: center; }
.save-summary strong { font-size: 14px; font-weight: 500; }
.save-summary p { color: #96968d; font-size: 12px; margin-top: 2px; }
.status-dot { flex: 0 0 7px; width: 7px; height: 7px; border-radius: 50%; background: #9ea99a; }
.status-dot.unsaved, .notice-warm .status-dot { background: #ed8757; }
.save-actions { display: flex; gap: 10px; }
.notice { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border: 1px solid; border-radius: 10px; font-size: 14px; margin-bottom: 20px; }
.notice-error { color: #9d3f34; border-color: #f2d8d4; background: #fff5f3; }
.notice-warm { color: #9c602d; border-color: #f1dfc6; background: #fffaef; }
.notice-success { color: #397256; border-color: #cfe5d8; background: #f3faf5; }
.notice-error .status-dot { background: #c96a5c; }
.notice-success .status-dot { background: #4b9169; }
.notice strong { font-weight: 600; }
.notice p { font-size: 12px; opacity: .8; margin-top: 3px; }
.inline-button { margin-left: auto; flex-shrink: 0; background: none; border: 0; padding: 3px; color: inherit; font-weight: 600; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.dismiss-notice { border: 0; background: none; color: inherit; font-size: 22px; margin-left: auto; }
.pulsing { animation: pulse 1.5s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: .35; } }
.panel-empty { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 100px 24px; color: #85857a; }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.login-area { display: flex; align-items: center; flex-direction: column; min-height: calc(100vh - 88px); padding: clamp(50px, 9vh, 110px) 24px 48px; }
.login-card { width: 100%; max-width: 430px; padding: 38px; background: #fff; border: 1px solid #e4e4dd; border-radius: 18px; box-shadow: 0 12px 50px #32321e05; }
.login-icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 13px; background: #fff1e9; color: #e16538; margin-bottom: 30px; }
.login-icon svg { width: 24px; height: 24px; stroke: currentColor; stroke-width: 1.5; }
.login-card h1 { font-size: 28px; }
.login-description { color: #8a8a80; margin-top: 12px; font-size: 13px; margin-bottom: 30px; }
.login-card label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.login-card input { width: 100%; height: 48px; border: 1px solid #dcdcd5; border-radius: 8px; padding: 0 14px; color: #25251f; font-size: 14px; background: #fdfdfb; outline-offset: 2px; }
.login-card input:focus { outline: 2px solid #ed5c3240; border-color: #ed5c32; }
.login-card input::placeholder { color: #b0b0a5; }
.login-submit { width: 100%; margin-top: 20px; justify-content: space-between; }
.form-error { color: #b24a3b; font-size: 12px; margin-top: 10px; }
.private-note { font-size: 12px; color: #aaa99e; margin-top: 24px; }
.draft-reminder { color: #9e774f; font-size: 12px; margin-top: 18px; }
.loading-line { color: #8b8b80; margin-top: 80px; }
@media (max-width: 1000px) { .image-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; } }
@media (max-width: 700px) {
  .settings-header { height: 72px; padding-inline: 20px; gap: 12px; }
  .settings-brand img { width: 112px; }
  .header-divider, .header-label { display: none; }
  .header-actions { gap: 16px; font-size: 12px; }
  .settings-main { padding: 32px 16px 24px; }
  .page-heading { align-items: flex-start; margin-bottom: 24px; gap: 12px; }
  h1 { font-size: 26px; gap: 10px; }
  .private-badge { font-size: 10px; padding: 3px 7px; }
  .page-description { font-size: 13px; margin-top: 10px; }
  .preview-home { display: none; }
  .panel-toolbar { padding: 20px 16px; gap: 8px; }
  .panel-toolbar h2 { font-size: 16px; }
  .panel-toolbar p { font-size: 11px; }
  .button { font-size: 13px; padding: 10px 14px; gap: 10px; }
  .image-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 14px; padding: 20px 16px; }
  .image-number, .draft-tag { left: 7px; font-size: 10px; }
  .remove-image { right: 7px; top: 7px; width: 26px; height: 26px; }
  .image-info { align-items: flex-start; flex-direction: column; gap: 1px; margin-top: 8px; }
  .image-info p { width: 100%; font-size: 12px; }
  .move-button { width: 28px; }
  .image-actions { gap: 4px; }
  .replace-button { min-width: 0; padding-inline: 2px; font-size: 11px; }
  .image-guidance { padding: 16px; font-size: 11px; }
  .save-bar { flex-direction: column; align-items: stretch; padding: 16px; gap: 14px; bottom: 10px; }
  .save-summary p { font-size: 11px; }
  .save-actions { justify-content: flex-end; }
  .save-actions .primary { flex: 1; }
  .notice { align-items: flex-start; flex-wrap: wrap; font-size: 13px; padding: 14px; }
  .publication-notice .status-dot { margin-top: 7px; }
  .notice .inline-button { margin-left: 19px; }
  .login-area { min-height: calc(100vh - 72px); padding: 50px 20px; }
  .login-card { padding: 28px; }
}
</style>
