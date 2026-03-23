// index.js - 主入口：计算今天是第几天，生成并发布
const path = require('path');
const { generateDay } = require('./generate');
const { getAccessToken, uploadAndPublish } = require('./wechat');
const { CONTENT } = require('./content');

async function main() {
  // ── 配置 ──────────────────────────────────────────────────
  const APP_ID     = process.env.WECHAT_APPID;
  const APP_SECRET = process.env.WECHAT_APPSECRET;
  const START_DATE = process.env.START_DATE || '2025-01-01'; // 课程开始日期

  if (!APP_ID || !APP_SECRET) {
    throw new Error('请设置环境变量 WECHAT_APPID 和 WECHAT_APPSECRET');
  }

  // ── 计算今天是第几天 ──────────────────────────────────────
  const start = new Date(START_DATE);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  const dayNum = diffDays + 1;

  console.log(`\n📅 今天是课程第 ${dayNum} 天 (${TODAY_STR()})`);
  console.log(`   开始日期：${START_DATE}`);

  if (dayNum < 1) {
    console.log('⏳ 课程还未开始，请检查 START_DATE 配置');
    return;
  }
  if (dayNum > 30) {
    console.log('🎉 30天课程已全部完成！');
    return;
  }

  const day = CONTENT[dayNum - 1];
  console.log(`   主题：${day.title}\n`);

  // ── 1. 生成图片 ───────────────────────────────────────────
  const outputDir = path.join(__dirname, '../output');
  const pngPaths = await generateDay(dayNum, outputDir);

  // ── 2. 上传并发布到公众号 ─────────────────────────────────
  const accessToken = await getAccessToken(APP_ID, APP_SECRET);
  await uploadAndPublish(accessToken, {
    dayNum,
    title: day.title,
    week: day.week,
    pngPaths,
  });

  console.log(`\n✅ Day ${dayNum} 全部完成！图文已发布到公众号`);
}

function TODAY_STR() {
  return new Date().toISOString().slice(0, 10);
}

main().catch(err => {
  console.error('❌ 出错：', err.message);
  process.exit(1);
});
