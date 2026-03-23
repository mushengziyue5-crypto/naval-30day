// generate.js - 生成指定天数的PNG图片
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { CONTENT } = require('./content');
const { makeCoverCard, makeContentCard } = require('./template');

async function generateDay(dayNum, outputDir = './output') {
  const dayIndex = dayNum - 1;
  if (dayIndex < 0 || dayIndex >= CONTENT.length) {
    throw new Error(`Day ${dayNum} 不存在，有效范围：1-${CONTENT.length}`);
  }

  const day = CONTENT[dayIndex];
  const dayStr = String(dayNum).padStart(2, '0');
  const dayDir = path.join(outputDir, `Day${dayStr}`);
  fs.mkdirSync(dayDir, { recursive: true });

  // 生成所有HTML
  const htmlFiles = [];

  // 封面
  const coverHtml = makeCoverCard({
    dayNum,
    title: day.title,
    subtitle: day.subtitle,
    week: day.week,
    weekEn: day.weekEn,
    intro: day.intro,
    totalCards: day.cards.length,
  });
  const coverHtmlPath = path.join(dayDir, '00_cover.html');
  fs.writeFileSync(coverHtmlPath, coverHtml);
  htmlFiles.push({ html: coverHtmlPath, png: path.join(dayDir, `Day${dayStr}_00_封面.png`) });

  // 内容卡
  day.cards.forEach((card, i) => {
    const cardHtml = makeContentCard({
      dayNum,
      totalCards: day.cards.length,
      cardIndex: i,
      card,
      week: day.week,
      weekEn: day.weekEn,
    });
    const cardHtmlPath = path.join(dayDir, `${String(i+1).padStart(2,'0')}_card.html`);
    fs.writeFileSync(cardHtmlPath, cardHtml);
    htmlFiles.push({
      html: cardHtmlPath,
      png: path.join(dayDir, `Day${dayStr}_${String(i+1).padStart(2,'0')}_${card.tag.replace(/[✦❌·\s\/]/g,'')}.png`)
    });
  });

  // Playwright截图
  console.log(`📸 开始截图 Day ${dayNum}：${day.title}`);
  const browser = await chromium.launch();
  for (const f of htmlFiles) {
    const page = await browser.newPage();
    await page.setViewportSize({ width: 1080, height: 1440 });
    await page.goto('file://' + path.resolve(f.html));
    await page.waitForTimeout(3000); // 等待字体加载
    await page.screenshot({ path: f.png, fullPage: false });
    await page.close();
    console.log(`  ✅ ${path.basename(f.png)}`);
  }
  await browser.close();

  // 清理HTML临时文件
  htmlFiles.forEach(f => fs.unlinkSync(f.html));

  const pngPaths = htmlFiles.map(f => f.png);
  console.log(`✨ Day ${dayNum} 完成！共 ${pngPaths.length} 张图片`);
  return pngPaths;
}

module.exports = { generateDay };
