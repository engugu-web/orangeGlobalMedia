const ENDPOINT = '/api/carousel-admin';

export async function requestCarouselAdmin(action, { body, query = {}, signal } = {}) {
  const params = new URLSearchParams({ action, ...query });
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 90000);
  try {
    const response = await fetch(`${ENDPOINT}?${params}`, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload) {
      const error = new Error(payload?.error || '暂时无法连接管理服务，请稍后重试。');
      error.status = response.status;
      error.code = payload?.code;
      throw error;
    }
    return payload;
  } catch (error) {
    if (error.name === 'AbortError' && !signal?.aborted) throw new Error('请求超时，请检查网络后重试。');
    if (error instanceof TypeError) throw new Error('网络连接失败，请检查网络后重试。');
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', cancel);
  }
}

export async function prepareCarouselImage(file, maxBytes = 3 * 1024 * 1024) {
  if (!/\.(png|jpe?g|webp|avif)$/i.test(file.name) || !/^image\/(png|jpeg|webp|avif)$/.test(file.type)) {
    throw new Error(`“${file.name}”不是支持的图片，请选择 JPG、PNG、WebP 或 AVIF。`);
  }
  if (!file.size || file.size > 20 * 1024 * 1024) throw new Error(`“${file.name}”大小需在 20 MB 以内。`);
  const source = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = source;
    await image.decode().catch(() => { throw new Error(`“${file.name}”无法读取，请重新导出图片。`); });
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('图片尺寸无效。');
    let prepared = file;
    if (Math.max(image.naturalWidth, image.naturalHeight) > 1600 || file.size > maxBytes) {
      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      let blob;
      for (const quality of [0.88, 0.75, 0.6]) {
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        if (blob && blob.size <= maxBytes) break;
      }
      if (!blob || blob.size > maxBytes) throw new Error(`“${file.name}”压缩后仍然过大，请选择较小的图片。`);
      const extension = blob.type === 'image/webp' ? 'webp' : 'png';
      prepared = new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${extension}`, { type: blob.type });
    }
    return {
      id: crypto.randomUUID(),
      name: prepared.name,
      size: prepared.size,
      url: URL.createObjectURL(prepared),
      file: prepared,
      local: true,
    };
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function imageBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('图片读取失败，请重新选择。'));
    reader.readAsDataURL(file);
  });
}
