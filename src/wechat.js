// wechat.js - 微信公众号API操作
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

// ── 获取 access_token ──────────────────────────────────────
async function getAccessToken(appId, appSecret) {
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${appSecret}`;
  const data = await httpGet(url);
  if (data.errcode) throw new Error(`获取token失败: ${data.errmsg}`);
  console.log(`🔑 Access Token 获取成功，有效期 ${data.expires_in}s`);
  return data.access_token;
}

// ── 上传永久图片素材 ───────────────────────────────────────
async function uploadImage(accessToken, imagePath) {
  const url = `https://api.weixin.qq.com/cgi-bin/material/add_material?access_token=${accessToken}&type=image`;
  const filename = path.basename(imagePath);
  const imageBuffer = fs.readFileSync(imagePath);

  const boundary = '----FormBoundary' + Math.random().toString(36).slice(2);
  const header = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="media"; filename="${filename}"\r\nContent-Type: image/png\r\n\r\n`
  );
  const footer = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Buffer.concat([header, imageBuffer, footer]);

  const data = await httpPost('api.weixin.qq.com',
    `/cgi-bin/material/add_material?access_token=${accessToken}&type=image`,
    body,
    `multipart/form-data; boundary=${boundary}`
  );

  if (data.errcode) throw new Error(`上传图片失败 ${filename}: ${data.errmsg}`);
  console.log(`  📤 上传成功: ${filename} → ${data.media_id}`);
  return data.media_id;
}

// ── 上传封面图（thumb类型）─────────────────────────────────
async function uploadThumb(accessToken, imagePath) {
  const url = `https://api.weixin.qq.com/cgi-bin/material/add_material?access_token=${accessToken}&type=thumb`;
  const filename = path.basename(imagePath);
  const imageBuffer = fs.readFileSync(imagePath);

  const boundary = '----FormBoundary' + Math.random().toString(36).slice(2);
  const header = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="media"; filename="${filename}"\r\nContent-Type: image/png\r\n\r\n`
  );
  const footer = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Buffer.concat([header, imageBuffer, footer]);

  const data = await httpPost('api.weixin.qq.com',
    `/cgi-bin/material/add_material?access_token=${accessToken}&type=thumb`,
    body,
    `multipart/form-data; boundary=${boundary}`
  );

  if (data.errcode) throw new Error(`上传封面失败: ${data.errmsg}`);
  console.log(`  🖼️  封面上传成功 → ${data.media_id}`);
  return data.media_id;
}

// ── 上传图片到图文消息（返回URL用于正文嵌入）───────────────
async function uploadNewsImage(accessToken, imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);
  const filename = path.basename(imagePath);

  const boundary = '----FormBoundary' + Math.random().toString(36).slice(2);
  const header = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="media"; filename="${filename}"\r\nContent-Type: image/png\r\n\r\n`
  );
  const footer = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Buffer.concat([header, imageBuffer, footer]);

  const data = await httpPost('api.weixin.qq.com',
    `/cgi-bin/media/uploadimg?access_token=${accessToken}`,
    body,
    `multipart/form-data; boundary=${boundary}`
  );

  if (data.errcode) throw new Error(`上传图文图片失败: ${data.errmsg}`);
  return data.url;
}

// ── 创建草稿并发布 ─────────────────────────────────────────
async function createAndPublish(accessToken, { dayNum, title, week, thumbMediaId, imageUrls }) {
  const dayStr = String(dayNum).padStart(2, '0');

  // 构建正文HTML - 每张图片竖向排列
  const contentHtml = imageUrls.map(url =>
    `<p><img src="${url}" style="width:100%;display:block;"/></p>`
  ).join('\n');

  // 创建草稿
  const draftPayload = JSON.stringify({
    articles: [{
      title: `Day ${dayStr}｜${title}`,
      author: 'Naval · 30天知识体系',
      digest: `第${dayNum}天：${title}`,
      content: contentHtml,
      content_source_url: '',
      thumb_media_id: thumbMediaId,
      need_open_comment: 1,
      only_fans_can_comment: 0,
    }]
  });

  const draftData = await httpPostJson(
    `https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${accessToken}`,
    draftPayload
  );
  if (draftData.errcode) throw new Error(`创建草稿失败: ${draftData.errmsg}`);
  console.log(`📝 草稿创建成功: media_id=${draftData.media_id}`);

  // 提交发布
  const publishPayload = JSON.stringify({ media_id: draftData.media_id });
  const publishData = await httpPostJson(
    `https://api.weixin.qq.com/cgi-bin/freepublish/submit?access_token=${accessToken}`,
    publishPayload
  );
  if (publishData.errcode) throw new Error(`发布失败: ${publishData.errmsg}`);
  console.log(`🚀 发布成功！publish_id=${publishData.publish_id}`);

  return publishData.publish_id;
}

// ── 完整流程：生成图片 → 上传 → 发布 ─────────────────────
async function uploadAndPublish(accessToken, { dayNum, title, week, pngPaths }) {
  console.log(`\n📡 开始上传 Day ${dayNum} 到公众号...`);

  // 1. 封面图（第一张）上传为thumb
  const thumbMediaId = await uploadThumb(accessToken, pngPaths[0]);

  // 2. 所有图片上传为图文内嵌图片，获取URL
  console.log(`  上传 ${pngPaths.length} 张图片...`);
  const imageUrls = [];
  for (const p of pngPaths) {
    const url = await uploadNewsImage(accessToken, p);
    imageUrls.push(url);
  }

  // 3. 创建草稿并发布
  const publishId = await createAndPublish(accessToken, {
    dayNum, title, week, thumbMediaId, imageUrls
  });

  return publishId;
}

// ── HTTP工具函数 ──────────────────────────────────────────

function httpGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

function httpPost(hostname, path, body, contentType) {
  return new Promise((resolve, reject) => {
    const req = https.request({ hostname, path, method: 'POST',
      headers: { 'Content-Type': contentType, 'Content-Length': body.length }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function httpPostJson(url, jsonStr) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const body = Buffer.from(jsonStr);
    const req = https.request({
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': body.length }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

module.exports = { getAccessToken, uploadAndPublish };
