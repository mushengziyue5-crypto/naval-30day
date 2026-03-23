// template.js - 根据内容数据生成HTML卡片

const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@700;900&family=Noto+Sans+SC:wght@400;500;700&family=EB+Garamond:ital@1&display=swap" rel="stylesheet">`;

const BASE_CSS = `
* { margin:0; padding:0; box-sizing:border-box; }
body { width:1080px; height:1440px; overflow:hidden; background:#F4E9D2;
  font-family:'Noto Sans SC',sans-serif; display:flex; flex-direction:column; }
.top-band { background:#B8920A; height:14px; flex-shrink:0; }
.bottom-band { background:#B8920A; height:10px; flex-shrink:0; }
.bg { position:absolute; inset:0; z-index:0; }
.main { flex:1; position:relative; z-index:1; padding:60px 80px; display:flex; flex-direction:column; }

/* zone1 nav ≈100px */
.nav { display:flex; justify-content:space-between; align-items:center;
  padding-bottom:28px; border-bottom:3px solid #1A1208; margin-bottom:44px; flex-shrink:0; }
.nav-day { font-size:28px; font-weight:500; color:#6A5A40; letter-spacing:3px; }
.nav-page { font-size:28px; font-weight:300; color:rgba(26,18,8,0.35); }

/* zone2 tag ≈80px */
.tag { display:flex; align-items:center; gap:16px; margin-bottom:36px; flex-shrink:0; }
.tag-bar { width:7px; height:42px; background:#B8920A; border-radius:2px; flex-shrink:0; }
.tag-text { font-size:27px; font-weight:700; color:#7A6040; letter-spacing:5px; text-transform:uppercase; }

/* zone3 headline ≈260px */
.headline { font-family:'Noto Serif SC',serif; font-size:76px; font-weight:700;
  line-height:1.42; color:#1A1208; letter-spacing:2px; margin-bottom:40px; flex-shrink:0; }
.headline em { font-style:normal; color:#B8920A; }

/* zone4 rule ≈50px */
.rule { height:2px; background:rgba(180,140,40,0.28); margin-bottom:40px; flex-shrink:0; }

/* zone5 body flex:1 */
.body-zone { flex:1; display:flex; flex-direction:column; overflow:hidden; }

/* zone6 bottom fixed */
.bottom-zone { flex-shrink:0; margin-top:28px; }

/* --- body内容组件 --- */
.body-text { font-size:44px; font-weight:400; color:#3A2E1A; line-height:1.85; }
.body-text strong { font-weight:700; color:#1A1208; }
.body-text em { font-style:normal; color:#B8920A; font-weight:700; }

.items { display:flex; flex-direction:column; gap:26px; }
.item { display:flex; align-items:flex-start; gap:22px; }
.item-icon { width:52px; height:52px; flex-shrink:0;
  display:flex; align-items:center; justify-content:center;
  font-size:22px; font-weight:700; margin-top:4px; }
.item-icon.num { background:rgba(180,140,40,0.12); border:1px solid rgba(180,140,40,0.3); color:#8A7050; }
.item-icon.star { background:#B8920A; color:#FFF8E8; font-size:20px; }
.item-text { flex:1; font-size:42px; font-weight:400; color:#3A2E1A; line-height:1.6; }
.item-text strong { font-weight:700; color:#1A1208; }

.steps { display:flex; flex-direction:column; gap:36px; }
.step { display:flex; gap:28px; align-items:flex-start; }
.step-num { font-family:'Noto Serif SC',serif; font-size:86px; font-weight:900;
  line-height:1; color:rgba(180,140,40,0.18); flex-shrink:0; width:94px; text-align:center; }
.step-body { flex:1; border-left:3px solid rgba(180,140,40,0.3); padding-left:28px; padding-top:6px; }
.step-title { font-size:40px; font-weight:700; color:#1A1208; margin-bottom:8px; }
.step-title span { color:#B8920A; }
.step-desc { font-size:34px; font-weight:400; color:#5A4A30; line-height:1.65; }

.compare-cards { display:flex; flex-direction:column; gap:20px; }
.ccard { display:flex; align-items:stretch; border:1px solid rgba(180,140,40,0.22);
  background:rgba(255,248,235,0.6); }
.ccard.active { border:2px solid #B8920A; background:rgba(200,169,110,0.14); }
.ccard-left { width:158px; flex-shrink:0; display:flex; flex-direction:column;
  align-items:center; justify-content:center;
  background:rgba(180,140,40,0.08); border-right:1px solid rgba(180,140,40,0.2); padding:18px 8px; }
.ccard.active .ccard-left { background:rgba(180,140,40,0.16); }
.left-cn { font-family:'Noto Serif SC',serif; font-size:44px; font-weight:700; color:#1A1208; }
.left-en { font-size:20px; font-weight:500; color:#8A7050; letter-spacing:2px; margin-top:4px; }
.ccard-right { flex:1; padding:20px 28px; display:flex; flex-direction:column; justify-content:center; }
.right-title { font-size:32px; font-weight:700; color:#1A1208; margin-bottom:6px; }
.ccard.active .right-title { color:#B8920A; }
.right-desc { font-size:28px; font-weight:400; color:#4A3E28; line-height:1.6; }
.right-badge { display:inline-block; margin-top:8px; background:#B8920A; color:#FFF8E8;
  font-size:20px; font-weight:700; padding:4px 14px; letter-spacing:2px; }

.questions { display:flex; flex-direction:column; gap:26px; }
.q-item { display:flex; align-items:flex-start; gap:20px; }
.q-num { width:48px; height:48px; flex-shrink:0; border:2px solid rgba(180,140,40,0.5);
  display:flex; align-items:center; justify-content:center;
  font-size:24px; font-weight:700; color:#B8920A; margin-top:4px; }
.q-text { flex:1; font-size:38px; font-weight:400; color:#3A2E1A; line-height:1.7; }
.q-text strong { font-weight:700; }

/* --- bottom组件 --- */
.insight { background:rgba(200,169,110,0.18); border-left:8px solid #B8920A; padding:26px 32px; }
.insight-title { font-family:'Noto Serif SC',serif; font-size:32px; font-weight:700; color:#1A1208; margin-bottom:8px; }
.insight-body { font-size:30px; font-weight:400; color:#4A3A20; line-height:1.7; }

.en-note { font-family:'EB Garamond',serif; font-size:30px; font-style:italic;
  color:#9A8A68; line-height:1.7; padding-top:28px; border-top:1px solid rgba(26,18,8,0.12); }

.gold-block { background:rgba(200,169,110,0.18); border-left:8px solid #B8920A;
  padding:28px 36px; position:relative; margin-bottom:24px; }
.gq-mark { font-family:'Noto Serif SC',serif; font-size:100px; line-height:0.6;
  color:rgba(180,140,40,0.12); position:absolute; top:10px; left:22px; }
.gq-text { font-family:'Noto Serif SC',serif; font-size:50px; font-weight:700;
  color:#1A1208; line-height:1.5; letter-spacing:2px; position:relative; z-index:1; margin-bottom:16px; }
.gq-text em { font-style:normal; color:#B8920A; }
.gq-author { font-family:'EB Garamond',serif; font-size:24px; font-style:italic;
  color:#8A7050; border-top:1px solid rgba(180,140,40,0.25); padding-top:14px; }

.tomorrow { border-top:3px solid #1A1208; padding-top:22px;
  display:flex; justify-content:space-between; align-items:center; }
.tmr-label { font-size:24px; font-weight:500; color:#9A8A70; letter-spacing:3px; }
.tmr-title { font-family:'Noto Serif SC',serif; font-size:28px; font-weight:700; color:#1A1208; margin-top:6px; }
.tmr-arrow { font-family:'Noto Serif SC',serif; font-size:46px; color:rgba(180,140,40,0.5); }

.progress { display:flex; align-items:center; gap:14px; padding-top:24px;
  border-top:1px solid rgba(26,18,8,0.1); }
.prog-label { font-size:24px; font-weight:500; color:#9A8A70; letter-spacing:3px; white-space:nowrap; }
.prog-track { flex:1; height:5px; background:rgba(180,140,40,0.15); border-radius:3px; }
.prog-fill { height:100%; background:#B8920A; border-radius:3px; }
.prog-num { font-size:24px; font-weight:700; color:#B8920A; white-space:nowrap; }
`;

// 渲染body区域
function renderBody(bodyType, bodyData) {
  switch (bodyType) {
    case 'text':
      return `<div class="body-text">${bodyData}</div>`;

    case 'list-num':
      return `<div class="items">${bodyData.map((t, i) =>
        `<div class="item"><div class="item-icon num">${String(i+1).padStart(2,'0')}</div><div class="item-text">${t}</div></div>`
      ).join('')}</div>`;

    case 'list-star':
      return `<div class="items">${bodyData.map(t =>
        `<div class="item"><div class="item-icon star">✦</div><div class="item-text">${t}</div></div>`
      ).join('')}</div>`;

    case 'steps':
      return `<div class="steps">${bodyData.map(s =>
        `<div class="step">
          <div class="step-num">${s.num}</div>
          <div class="step-body">
            <div class="step-title">${s.title}</div>
            <div class="step-desc">${s.desc}</div>
          </div>
        </div>`
      ).join('')}</div>`;

    case 'compare':
      return `<div class="compare-cards">${bodyData.map(c =>
        `<div class="ccard${c.active?' active':''}">
          <div class="ccard-left"><div class="left-cn">${c.cn}</div><div class="left-en">${c.en}</div></div>
          <div class="ccard-right">
            <div class="right-title">${c.title}</div>
            <div class="right-desc">${c.desc}</div>
            ${c.badge ? `<div class="right-badge">${c.badge}</div>` : ''}
          </div>
        </div>`
      ).join('')}</div>`;

    case 'questions':
      return `<div class="questions">${bodyData.map((t, i) =>
        `<div class="q-item"><div class="q-num">Q${i+1}</div><div class="q-text">${t}</div></div>`
      ).join('')}</div>`;

    default:
      return `<div class="body-text">${bodyData}</div>`;
  }
}

// 渲染bottom区域
function renderBottom(bottomType, bottomData) {
  switch (bottomType) {
    case 'en':
      return `<div class="en-note">${bottomData}</div>`;

    case 'insight':
      return `<div class="insight">
        <div class="insight-title">${bottomData.title}</div>
        <div class="insight-body">${bottomData.body}</div>
      </div>`;

    case 'progress':
      const pct = Math.round(bottomData.current / bottomData.total * 100);
      return `<div class="progress">
        <div class="prog-label">进度</div>
        <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        <div class="prog-num">${bottomData.current} / ${bottomData.total}</div>
      </div>`;

    case 'quote-tomorrow':
      const tmr = bottomData.nextDay
        ? `<div class="tomorrow">
            <div>
              <div class="tmr-label">明日预告 · DAY ${String(bottomData.nextDay).padStart(2,'0')}</div>
              <div class="tmr-title">${bottomData.nextTitle}</div>
            </div>
            <div class="tmr-arrow">→</div>
          </div>`
        : `<div class="tomorrow">
            <div><div class="tmr-label">🎉 恭喜完成30天学习！</div>
            <div class="tmr-title">继续行动，知识才会生根</div></div>
          </div>`;
      return `<div class="gold-block">
        <div class="gq-mark">"</div>
        <div class="gq-text">${bottomData.quote}</div>
        <div class="gq-author">— Naval Ravikant · The Almanack</div>
      </div>${tmr}`;

    default:
      return '';
  }
}

// 生成内容卡HTML
function makeContentCard({ dayNum, totalCards, cardIndex, card, week, weekEn }) {
  const pageNum = `${'①②③④⑤⑥⑦⑧⑨⑩'[cardIndex]} · ${cardIndex + 2} / ${totalCards + 1}`;
  const navDay = `DAY ${String(dayNum).padStart(2,'0')} · ${week.split('·')[1]?.trim() || week}`;

  return `<!DOCTYPE html><html lang="zh"><head><meta charset="UTF-8">${FONTS}
<style>${BASE_CSS}</style></head>
<body>
<div class="top-band"></div>
<div class="bg" style="background:radial-gradient(ellipse 80% 40% at ${85 - cardIndex*10}% ${5 + cardIndex*8}%, rgba(180,140,40,0.08) 0%, transparent 55%);"></div>
<div class="main">
  <div class="nav">
    <div class="nav-day">${navDay}</div>
    <div class="nav-page">${pageNum}</div>
  </div>
  <div class="tag"><div class="tag-bar"></div><div class="tag-text">${card.tag}</div></div>
  <div class="headline">${card.headline}</div>
  <div class="rule"></div>
  <div class="body-zone">${renderBody(card.bodyType, card.bodyData)}</div>
  <div class="bottom-zone">${renderBottom(card.bottomType, card.bottomData)}</div>
</div>
<div class="bottom-band"></div>
</body></html>`;
}

// 生成封面HTML
function makeCoverCard({ dayNum, title, subtitle, week, weekEn, intro, totalCards }) {
  const dayStr = String(dayNum).padStart(2, '0');
  return `<!DOCTYPE html><html lang="zh"><head><meta charset="UTF-8">${FONTS}
<style>
${BASE_CSS.replace('background:#F4E9D2;', 'background:#F2E6CC;')}
.header { display:flex; justify-content:space-between; align-items:flex-start;
  padding-bottom:28px; border-bottom:3px solid #1A1208; margin-bottom:44px; flex-shrink:0; }
.pub-name { font-family:'Noto Serif SC',serif; font-size:32px; font-weight:700; color:#1A1208; letter-spacing:2px; }
.pub-sub { font-size:21px; font-weight:400; color:#7A6A50; margin-top:7px; }
.series { text-align:right; font-size:21px; color:#9A8A70; line-height:2; }
.hero { flex:1; display:flex; flex-direction:column; justify-content:center; }
.eyebrow { display:flex; align-items:center; gap:16px; margin-bottom:28px; }
.eyebrow-bar { width:7px; height:34px; background:#C8A96E; border-radius:2px; }
.eyebrow-text { font-size:25px; font-weight:700; color:#6A5A40; letter-spacing:5px; text-transform:uppercase; }
.day-bg { font-family:'Noto Serif SC',serif; font-size:260px; font-weight:900;
  line-height:0.85; color:rgba(180,140,40,0.09); margin-bottom:-52px; letter-spacing:-10px; }
.cover-title { font-family:'Noto Serif SC',serif; font-size:100px; font-weight:700;
  line-height:1.35; color:#1A1208; letter-spacing:4px; position:relative; z-index:1; margin-bottom:24px; }
.cover-title em { font-style:normal; color:#B8920A; }
.cover-sub { font-family:'EB Garamond',serif; font-size:30px; font-style:italic; color:#7A6040; margin-bottom:36px; }
.cover-desc { font-size:34px; font-weight:400; color:#5A4A30; line-height:1.85;
  border-left:6px solid rgba(200,169,110,0.7); padding-left:26px; }
.footer { border-top:1px solid rgba(26,18,8,0.18); padding-top:26px; margin-top:36px;
  display:flex; justify-content:space-between; align-items:flex-end; flex-shrink:0; }
.footer-label { font-size:21px; font-weight:400; color:#9A8A70; letter-spacing:3px; }
.footer-title { font-family:'Noto Serif SC',serif; font-size:26px; font-weight:700; color:#1A1208; margin-top:7px; }
.footer-page { font-size:21px; font-weight:300; color:rgba(26,18,8,0.3); letter-spacing:3px; }
</style></head>
<body>
<div class="top-band"></div>
<div class="bg" style="background:radial-gradient(ellipse 100% 50% at 50% 0%, rgba(180,140,40,0.11) 0%, transparent 55%), radial-gradient(ellipse 60% 70% at 5% 100%, rgba(140,100,20,0.06) 0%, transparent 50%);"></div>
<div class="main" style="padding:60px 80px;">
  <div class="header">
    <div>
      <div class="pub-name">NAVAL · 30天知识体系</div>
      <div class="pub-sub">Wealth · Mind · Freedom</div>
    </div>
    <div class="series">${week}<br>${weekEn}</div>
  </div>
  <div class="hero">
    <div class="eyebrow"><div class="eyebrow-bar"></div><div class="eyebrow-text">Day ${dayStr} · 今日主题</div></div>
    <div class="day-bg">${dayStr}</div>
    <div class="cover-title">${title.replace(/([？！。，])/g, '$1<br>').replace(/<br>$/, '')}</div>
    <div class="cover-sub">${subtitle}</div>
    <div class="cover-desc">${intro}</div>
  </div>
  <div class="footer">
    <div>
      <div class="footer-label">本期内容 · 共${totalCards}张</div>
      <div class="footer-title">${week}</div>
    </div>
    <div class="footer-page">封面 · 1 / ${totalCards + 1}</div>
  </div>
</div>
<div class="bottom-band"></div>
</body></html>`;
}

module.exports = { makeCoverCard, makeContentCard };
