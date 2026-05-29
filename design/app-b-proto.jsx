/* global React */
// Curio · B 装裱册页 · 可点击 Prototype
// — 竖排抽屉栏 + 装裱卡片 + 角标 + 沉浸阅读
// — Tweaks: 主题色 / 密度 / 字体 / 纸纹 / 角标显隐

const { useState, useMemo, useEffect } = React;

const BPROTO_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "gold",
  "density": "standard",
  "headlineFont": "noto-serif",
  "grainStrength": 0.6,
  "cornerMarks": true,
  "showRail": true
}/*EDITMODE-END*/;

const BP_ACCENTS = {
  gold:   { gold: '#8e6a1a', goldDeep: '#6b4f10', goldFaint: 'rgba(142,106,26,0.10)' },
  bronze: { gold: '#9a5424', goldDeep: '#723a14', goldFaint: 'rgba(154,84,36,0.10)' },
  ink:    { gold: '#2c6a55', goldDeep: '#18412f', goldFaint: 'rgba(44,106,85,0.10)' },
  rust:   { gold: '#933626', goldDeep: '#6e2515', goldFaint: 'rgba(147,54,38,0.10)' },
};

const BP_FONTS = {
  'noto-serif':  '"Noto Serif SC","Source Han Serif SC","Songti SC",serif',
  'lxgw-wenkai': '"LXGW WenKai","霞鹜文楷","Noto Serif SC",serif',
  'songti':      '"Songti SC","STSong","Noto Serif SC",serif',
  'sans':        '"Noto Sans SC","PingFang SC",-apple-system,sans-serif',
};

const BP_DENSITY = {
  loose:    { col: 2, gap: 40, matPad: '32px 36px 28px', matPadBig: '40px 44px 32px' },
  standard: { col: 3, gap: 32, matPad: '24px 28px 22px', matPadBig: '32px 36px 28px' },
  dense:    { col: 4, gap: 24, matPad: '20px 22px 18px', matPadBig: '26px 30px 22px' },
};

const bPalette = {
  paper:      '#f4ede0',
  mat:        '#f9f3e6',
  paperLo:    '#ebe2cf',
  ink:        '#221d12',
  inkMid:     '#5d543f',
  inkMute:    '#928871',
  rule:       'rgba(34,29,18,0.14)',
  ruleStrong: 'rgba(34,29,18,0.30)',
};

const bFonts = {
  latin: '"Cormorant Garamond","EB Garamond",Georgia,serif',
  mono:  '"JetBrains Mono","IBM Plex Mono",ui-monospace,monospace',
};

// ── data ─────────────────────────────────────────────────────────
const ENTRIES = [
  { no: '247', kind: '摘抄', title: '克制是设计中最难的修辞', body: '"Less, but better." — 节制不是减法，是把不必要的全部拿走以后，留下的那个不可替代的形。一件物品最难的不是被加进去什么，而是当所有添加都被允许、所有装饰都触手可及时，还能识别出"什么都不要更好"的那个瞬间。', source: 'Massimo Vignelli · The Vignelli Canon, 2008', tags: ['设计','英文','摘抄'], date: '10.18', drawer: '摘抄', featured: true },
  { no: '246', kind: '链接', title: 'The Pomodoro Method for Deep Work', body: '在 25 分钟的专注里，关键不是开始，而是不被打断 —— 真正稀缺的不是时间，是连续的时间。', source: 'calnewport.com · 2024.03', tags: ['工艺','时间'], date: '10.17', drawer: '工艺', isLink: true },
  { no: '245', kind: '图像', title: '京都·珈琲家あさぬま', source: '银盐 35mm · 午后三时', tags: ['旅行','光','京都'], date: '10.16', drawer: '图像', img: 'paper' },
  { no: '244', kind: '思绪', body: '或许，"持续"比"完美"更接近艺术的本质。一件未完成的、仍在变化的东西，比一件凝固的成品更有生命。', date: '10.14', tags: ['写作','思绪'], drawer: '思绪' },
  { no: '243', kind: '工程', title: 'useEffect cleanup', body: '副作用的反义词不是无作用，是收得回来的作用。', code: true, tags: ['React','工程'], date: '10.08', drawer: '工程' },
  { no: '242', kind: '引文', title: '春夜宴桃李园序', body: '"光阴者，百代之过客也。而浮生若梦，为欢几何？古人秉烛夜游，良有以也。"', source: '李白', tags: ['古典','文学'], date: '10.05', drawer: '古典' },
  { no: '241', kind: '图像', title: '束带本·线装一函四册', source: '工坊近作 · 安徽宣纸 · 真丝线装', tags: ['工艺','书'], date: '09.22', drawer: '工艺', img: 'binding' },
  { no: '240', kind: '阅读', title: '《无声告白》读至中段', body: '她终其一生想活成另一个人，而那个人，从一开始就不是她。', source: 'Celeste Ng', tags: ['小说','阅读'], date: '09.18', drawer: '阅读' },
  { no: '239', kind: '摘抄', title: '论速度', body: '"快不是快，是从容地不慢下来。"', source: '不详', tags: ['摘抄','思绪'], date: '09.15', drawer: '摘抄' },
  { no: '238', kind: '图像', title: '宇治·茶道具', source: '茶道具的素朴', tags: ['旅行','工艺'], date: '09.10', drawer: '图像', img: 'tea' },
];

const DRAWERS = [
  { name: '全部', count: 247 },
  { name: '本周', count: 9 },
  { name: '摘抄', count: 31 },
  { name: '思绪', count: 22 },
  { name: '图像', count: 38 },
  { name: '工艺', count: 12 },
  { name: '工程', count: 18 },
  { name: '古典', count: 8 },
  { name: '旅行', count: 14 },
  { name: '阅读', count: 8 },
];

const SUB_TAGS = ['设计','摘抄','思绪','图像','工艺','英文','古典','旅行','光','React'];

// ── matted card (clickable) ──────────────────────────────────────
function BPCard({ e, big, ctx, onOpen, onTag, pinned, onPin }) {
  const { gold, goldDeep, headlineF, density, cornerMarks } = ctx;
  const [hover, setHover] = useState(false);
  const matPad = big ? density.matPadBig : density.matPad;

  const imgBg = e.img === 'paper' ? 'linear-gradient(135deg,#c4a468,#8a6e3a 55%,#3e2f15)'
              : e.img === 'tea'   ? 'linear-gradient(135deg,#6b5530,#2d2110 70%)'
              : 'linear-gradient(135deg,#7a5d2a,#1a1208 70%)';

  return (
    <div
      onClick={() => onOpen(e)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        breakInside: 'avoid', marginBottom: density.gap,
        background: bPalette.mat,
        padding: matPad,
        position: 'relative',
        cursor: 'pointer',
        boxShadow: hover
          ? '0 1px 0 rgba(255,255,255,0.5) inset, 0 22px 40px -22px rgba(34,29,18,0.40), 0 1px 0 rgba(34,29,18,0.06)'
          : '0 1px 0 rgba(255,255,255,0.5) inset, 0 16px 32px -22px rgba(34,29,18,0.30), 0 1px 0 rgba(34,29,18,0.06)',
        transform: hover ? 'translateY(-3px)' : 'none',
        transition: 'transform .28s cubic-bezier(.2,.7,.3,1), box-shadow .28s',
      }}>
      {/* corner brackets */}
      {cornerMarks && (
        <>
          <span style={{ position: 'absolute', top: 8, left: 8, width: 10, height: 10, borderLeft: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
          <span style={{ position: 'absolute', top: 8, right: 8, width: 10, height: 10, borderRight: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
          <span style={{ position: 'absolute', bottom: 8, left: 8, width: 10, height: 10, borderLeft: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
          <span style={{ position: 'absolute', bottom: 8, right: 8, width: 10, height: 10, borderRight: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
        </>
      )}

      {/* meta */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: big ? 18 : 12 }}>
        <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: big ? 18 : 14, color: gold, letterSpacing: '0.06em' }}>
          № {e.no}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em', textTransform: 'uppercase' }}>
            {e.kind} · {e.date}
          </span>
          {/* pin star */}
          <span
            onClick={(ev) => { ev.stopPropagation(); onPin(e.no); }}
            title={pinned ? '取消置顶' : '置顶'}
            style={{
              cursor: 'pointer', lineHeight: 1,
              opacity: pinned ? 1 : (hover ? 0.6 : 0),
              transition: 'opacity .2s, color .2s',
              color: pinned ? gold : bPalette.inkMute,
              fontFamily: bFonts.latin, fontSize: 14,
            }}
          >{pinned ? '✦' : '✧'}</span>
        </div>
      </div>

      {/* image */}
      {e.img && (
        <div style={{
          width: '100%', height: big ? 280 : 200, marginBottom: big ? 22 : 16,
          background: imgBg, position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 25% 25%, rgba(255,236,194,0.4), transparent 55%)' }} />
          {e.img === 'paper' && (
            <div style={{ position: 'absolute', left: '38%', top: '20%', right: '20%', bottom: '15%',
              background: 'linear-gradient(180deg, rgba(255,240,210,0.15), rgba(255,240,210,0.04))',
              borderLeft: '1px solid rgba(255,236,200,0.2)',
            }} />
          )}
          <span style={{ position: 'absolute', left: 14, bottom: 12, fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: big ? 20 : 16, color: 'rgba(255,240,210,0.8)', letterSpacing: '0.04em' }}>
            plate.{e.no}
          </span>
        </div>
      )}

      {/* title */}
      {e.title && (
        <h3 style={{ margin: 0, marginBottom: e.body || e.source ? 10 : 12, fontFamily: headlineF, fontWeight: 500, fontSize: big ? 26 : 19, lineHeight: 1.35, color: bPalette.ink, letterSpacing: '0.03em' }}>
          {e.title}
        </h3>
      )}

      {/* body */}
      {e.body && !e.code && (
        <p style={{ margin: 0, marginBottom: e.source ? 8 : 14, fontFamily: headlineF, fontSize: big ? 16 : 14, lineHeight: 1.85, color: bPalette.inkMid, letterSpacing: '0.02em',
          display: '-webkit-box', WebkitLineClamp: big ? 6 : (density.col === 4 ? 3 : 5), WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>{e.body}</p>
      )}

      {/* code */}
      {e.code && (
        <pre style={{ margin: '0 0 14px', padding: '14px 16px', background: 'rgba(34,29,18,0.06)', fontFamily: bFonts.mono, fontSize: 11, lineHeight: 1.8, color: bPalette.ink, borderLeft: `2px solid ${gold}` }}>
{`useEffect(() => {
  return () => clearInterval(t);
}, []);`}
        </pre>
      )}

      {/* source caption */}
      {e.source && (
        <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 12, color: bPalette.inkMute, marginBottom: 14, paddingLeft: 14, borderLeft: `1px solid ${bPalette.rule}` }}>
          {e.source}
        </div>
      )}

      {/* tags caption row */}
      <div style={{ paddingTop: 12, borderTop: `1px solid ${bPalette.rule}`, display: 'flex', gap: 16, alignItems: 'baseline' }}>
        {e.tags.slice(0, 3).map(t => (
          <span key={t} onClick={(ev) => { ev.stopPropagation(); onTag(t); }} style={{ fontFamily: bFonts.mono, fontSize: 9, color: goldDeep, letterSpacing: '0.28em', textTransform: 'uppercase', cursor: 'pointer' }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── vertical rail ────────────────────────────────────────────────
function BPRail({ activeDrawer, onPick, ctx }) {
  const { gold, headlineF } = ctx;
  return (
    <aside style={{
      width: 64, padding: '36px 0 28px',
      borderRight: `1px solid ${bPalette.rule}`,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      flex: '0 0 auto',
    }}>
      <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 24, color: bPalette.ink, lineHeight: 1, marginBottom: 44 }}>
        C
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
        {DRAWERS.map(d => (
          <div key={d.name} onClick={() => onPick(d.name)} style={{
            writingMode: 'vertical-rl', textOrientation: 'mixed',
            fontFamily: headlineF, fontSize: 12,
            letterSpacing: '0.4em',
            color: activeDrawer === d.name ? gold : bPalette.inkMute,
            cursor: 'pointer',
            position: 'relative', paddingLeft: 4,
            borderLeft: activeDrawer === d.name ? `1px solid ${gold}` : '1px solid transparent',
            transition: 'color .2s, border-color .2s',
          }}>{d.name}</div>
        ))}
      </div>

      <div style={{ fontFamily: bFonts.mono, fontSize: 8, color: bPalette.inkMute, letterSpacing: '0.32em', writingMode: 'vertical-rl', marginTop: 24 }}>
        v 1.4
      </div>
    </aside>
  );
}

// ── header ──────────────────────────────────────────────────────
function BPHeader({ drawer, count, query, onQuery, view, onView, ctx }) {
  const { gold, headlineF } = ctx;
  const title = drawer === '全部' ? '全 部 藏 品' : drawer + (drawer.length === 1 || drawer.length === 2 ? '' : '');
  return (
    <header style={{
      padding: '48px 64px 32px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
      borderBottom: `1px solid ${bPalette.rule}`,
    }}>
      <div>
        <div style={{ fontFamily: bFonts.mono, fontSize: 10, color: gold, letterSpacing: '0.36em', marginBottom: 12 }}>
          ALBUM · IV · 二〇二四 秋
        </div>
        <h1 style={{ margin: 0, fontFamily: headlineF, fontWeight: 500, fontSize: 44, color: bPalette.ink, letterSpacing: '0.06em', lineHeight: 1 }}>
          {drawer === '全部' ? '全 部 藏 品' : drawer}
        </h1>
        <div style={{ marginTop: 18, fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 15, color: bPalette.inkMute }}>
          <span style={{ color: gold, fontSize: 22 }}>{count}</span> &nbsp;件 · &nbsp;
          <span style={{ color: gold }}>+9</span> 本周新入 · &nbsp;
          <span style={{ color: gold }}>42</span> 标签
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 18 }}>
        <div style={{
          width: 360, paddingBottom: 8, borderBottom: `1px solid ${bPalette.ruleStrong}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <span style={{ color: gold, marginRight: 12, fontSize: 16 }}>⌕</span>
            <input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="检 索 藏 品"
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none',
                fontFamily: headlineF, fontSize: 14, color: bPalette.ink, letterSpacing: '0.08em' }} />
          </div>
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em' }}>⌘ K</span>
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'baseline' }}>
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.28em' }}>视图</span>
          {[['album','册页'],['index','目录'],['timeline','时序']].map(([v, t]) => (
            <span key={v} onClick={() => onView(v)} style={{
              fontFamily: headlineF, fontSize: 12,
              color: view === v ? bPalette.ink : bPalette.inkMid,
              borderBottom: view === v ? `1px solid ${gold}` : '1px solid transparent',
              paddingBottom: 4, letterSpacing: '0.16em', cursor: 'pointer',
              transition: 'color .15s, border-color .15s',
            }}>{t}</span>
          ))}
        </div>
      </div>
    </header>
  );
}

// ── sub strip ────────────────────────────────────────────────────
function BPSubStrip({ tag, onTag, ctx }) {
  const { gold, headlineF } = ctx;
  return (
    <div style={{ padding: '20px 64px', display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${bPalette.rule}`, flexWrap: 'wrap', gap: 16 }}>
      <div style={{ display: 'flex', gap: 22, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: gold, letterSpacing: '0.28em' }}>常翻 ›</span>
        {['全部', ...SUB_TAGS].map(t => (
          <span key={t} onClick={() => onTag(t)} style={{
            fontFamily: headlineF, fontSize: 13,
            color: tag === t ? bPalette.ink : bPalette.inkMid,
            letterSpacing: '0.1em',
            borderBottom: tag === t ? `1px solid ${gold}` : '1px solid transparent',
            paddingBottom: 3, cursor: 'pointer',
            transition: 'color .15s',
          }}>{t}</span>
        ))}
      </div>
      <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 13, color: bPalette.inkMute }}>
        按 入档时序 · 倒序
      </span>
    </div>
  );
}

// ── FAB ───────────────────────────────────────────────────────────
function BPFab({ onClick, ctx }) {
  const { gold, headlineF } = ctx;
  const [hover, setHover] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{
      position: 'absolute', right: 48, bottom: 40,
      background: bPalette.ink, color: bPalette.paper,
      padding: '16px 28px',
      fontFamily: headlineF, fontSize: 13, letterSpacing: '0.24em',
      display: 'flex', alignItems: 'center', gap: 14,
      boxShadow: hover ? '0 26px 50px -14px rgba(34,29,18,0.6)' : '0 20px 40px -14px rgba(34,29,18,0.5)',
      cursor: 'pointer', zIndex: 5,
      transition: 'box-shadow .25s, transform .25s',
      transform: hover ? 'translateY(-2px)' : 'none',
    }}>
      <span style={{ width: 6, height: 6, background: gold, transform: 'rotate(45deg)' }} />
      入  档
    </div>
  );
}

// ── DETAIL · 沉浸阅读 ────────────────────────────────────────────
function BPDetail({ e, onClose, ctx, onTag, onPrev, onNext, hasPrev, hasNext, position }) {
  const { gold, goldDeep, headlineF } = ctx;
  useEffect(() => {
    const k = (ev) => {
      if (ev.key === 'Escape') onClose();
      if (ev.key === 'ArrowLeft'  && hasPrev) { ev.preventDefault(); onPrev(); }
      if (ev.key === 'ArrowRight' && hasNext) { ev.preventDefault(); onNext(); }
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose, onPrev, onNext, hasPrev, hasNext]);

  const imgBg = e.img === 'paper' ? 'linear-gradient(135deg,#c4a468,#8a6e3a 55%,#3e2f15)'
              : e.img === 'tea'   ? 'linear-gradient(135deg,#6b5530,#2d2110 70%)'
              : 'linear-gradient(135deg,#7a5d2a,#1a1208 70%)';

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(34,29,18,0.45)',
      backdropFilter: 'blur(10px)', zIndex: 50,
      animation: 'bpFadeIn .25s ease-out',
      display: 'flex', alignItems: 'stretch', justifyContent: 'stretch',
    }}>
      {/* prev/next side buttons */}
      {hasPrev && (
        <button onClick={(ev) => { ev.stopPropagation(); onPrev(); }} title="上一件 ←"
          style={{
            position: 'absolute', left: 24, top: '50%', transform: 'translateY(-50%)',
            background: 'rgba(244,237,224,0.12)', color: 'rgba(244,237,224,0.85)',
            border: '1px solid rgba(244,237,224,0.18)',
            width: 48, height: 48, borderRadius: '50%',
            cursor: 'pointer', fontSize: 18, lineHeight: 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2,
            fontFamily: bFonts.latin, fontStyle: 'italic',
            transition: 'background .15s, transform .15s',
        }} onMouseEnter={(ev) => { ev.currentTarget.style.background = 'rgba(244,237,224,0.22)'; }}
           onMouseLeave={(ev) => { ev.currentTarget.style.background = 'rgba(244,237,224,0.12)'; }}>
          ←
        </button>
      )}
      {hasNext && (
        <button onClick={(ev) => { ev.stopPropagation(); onNext(); }} title="下一件 →"
          style={{
            position: 'absolute', right: 24, top: '50%', transform: 'translateY(-50%)',
            background: 'rgba(244,237,224,0.12)', color: 'rgba(244,237,224,0.85)',
            border: '1px solid rgba(244,237,224,0.18)',
            width: 48, height: 48, borderRadius: '50%',
            cursor: 'pointer', fontSize: 18, lineHeight: 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2,
            fontFamily: bFonts.latin, fontStyle: 'italic',
            transition: 'background .15s',
        }} onMouseEnter={(ev) => { ev.currentTarget.style.background = 'rgba(244,237,224,0.22)'; }}
           onMouseLeave={(ev) => { ev.currentTarget.style.background = 'rgba(244,237,224,0.12)'; }}>
          →
        </button>
      )}

      {/* position counter */}
      <div style={{ position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)',
        fontFamily: bFonts.mono, fontSize: 10, letterSpacing: '0.32em',
        color: 'rgba(244,237,224,0.6)', zIndex: 2,
      }}>{position}</div>
      <div onClick={(ev) => ev.stopPropagation()} style={{
        margin: 'auto',
        width: 'min(1180px, 96%)', maxHeight: '94vh',
        background: bPalette.paper,
        boxShadow: '0 60px 120px -30px rgba(34,29,18,0.6), 0 0 0 1px rgba(34,29,18,0.10)',
        display: 'grid', gridTemplateColumns: '1fr 340px',
        animation: 'bpSlideUp .35s cubic-bezier(.2,.7,.3,1)',
        overflow: 'hidden',
      }}>
        {/* reading column */}
        <div style={{ padding: '40px 56px 56px', overflow: 'auto' }}>
          {/* breadcrumb */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: headlineF, fontSize: 12, color: bPalette.inkMid, letterSpacing: '0.1em' }}>
              <span onClick={onClose} style={{ fontFamily: bFonts.latin, fontStyle: 'italic', color: gold, cursor: 'pointer' }}>← 返回册页</span>
              <span style={{ color: bPalette.inkMute }}>/</span>
              <span>{e.drawer}</span>
              <span style={{ color: bPalette.inkMute }}>/</span>
              <span style={{ color: bPalette.ink }}>№ {e.no}</span>
            </div>
          </div>

          <div style={{ fontFamily: bFonts.mono, fontSize: 10, color: gold, letterSpacing: '0.36em', marginBottom: 20 }}>
            FOLIO · {e.kind.toUpperCase()} · MMXXIV · X · {e.date.split('.')[1]}
          </div>

          <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 52, color: gold, lineHeight: 1, marginBottom: 8 }}>
            № {e.no}
          </div>

          {e.title && (
            <h1 style={{ margin: 0, fontFamily: headlineF, fontWeight: 500, fontSize: 38, color: bPalette.ink, lineHeight: 1.3, letterSpacing: '0.04em', marginBottom: 32 }}>
              {e.title}
            </h1>
          )}

          {e.img && (
            <div style={{ width: '100%', height: 360, marginBottom: 32, background: imgBg, position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 25% 25%, rgba(255,236,194,0.45), transparent 55%)' }} />
              <span style={{ position: 'absolute', left: 18, bottom: 14, fontFamily: bFonts.latin, fontStyle: 'italic', color: 'rgba(255,240,210,0.78)', fontSize: 20 }}>plate.{e.no}</span>
              <span style={{ position: 'absolute', right: 18, bottom: 14, fontFamily: bFonts.mono, fontSize: 10, color: 'rgba(255,240,210,0.6)', letterSpacing: '0.24em' }}>F2.8 · 1/125 · ISO 200</span>
            </div>
          )}

          {/* pull-quote variant for first sentence if摘抄/引文 */}
          {(e.kind === '摘抄' || e.kind === '引文') && e.body && (() => {
            const first = e.body.split('—')[0].trim();
            const hasQuotes = /^["'""]/.test(first);
            const display = hasQuotes ? first : `"${first}"`;
            return (
              <div style={{
                padding: '20px 32px', marginBottom: 28,
                borderLeft: `2px solid ${gold}`,
                fontFamily: bFonts.latin, fontStyle: 'italic',
                fontSize: 26, lineHeight: 1.5, color: bPalette.ink, letterSpacing: '0.02em',
              }}>
                {display}
              </div>
            );
          })()}

          {e.body && !e.code && (
            <p style={{ margin: '0 0 24px', fontFamily: headlineF, fontSize: 16, lineHeight: 1.95, color: bPalette.inkMid, maxWidth: 580 }}>
              {(e.kind === '摘抄' || e.kind === '引文') ? e.body.split('—').slice(1).join('—').trim() || '' : e.body}
            </p>
          )}

          {e.code && (
            <pre style={{ margin: '0 0 24px', padding: '20px 24px', background: 'rgba(34,29,18,0.06)', fontFamily: bFonts.mono, fontSize: 13, lineHeight: 1.85, color: bPalette.ink, borderLeft: `3px solid ${gold}` }}>
{`useEffect(() => {
  const t = setInterval(tick, 1000);
  return () => clearInterval(t);
}, []);`}
            </pre>
          )}

          {e.source && (
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: bPalette.inkMute, paddingLeft: 16, borderLeft: `1px solid ${bPalette.rule}` }}>
              — {e.source}
            </div>
          )}
        </div>

        {/* meta aside */}
        <aside style={{ background: bPalette.mat, padding: '40px 32px', borderLeft: `1px solid ${bPalette.rule}`, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          <button onClick={onClose} style={{ alignSelf: 'flex-end', background: 'transparent', border: 'none', fontFamily: bFonts.latin, fontSize: 24, color: bPalette.inkMute, cursor: 'pointer', marginBottom: 18 }}>✕</button>

          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 8 }}>入 档</div>
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 22, color: bPalette.ink }}>
              MMXXIV · X · {e.date.split('.')[1]}
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 12 }}>标 签</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {e.tags.map(t => (
                <div key={t} onClick={() => { onTag(t); onClose(); }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `1px solid ${bPalette.rule}`, paddingBottom: 6, cursor: 'pointer' }}>
                  <span style={{ fontFamily: headlineF, fontSize: 14, color: bPalette.ink, letterSpacing: '0.06em' }}>{t}</span>
                  <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 13, color: gold }}>{ENTRIES.filter(x => x.tags.includes(t)).length} 件</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 12 }}>批 注</div>
            <textarea placeholder="日后回看时想留给自己的话…" style={{
              width: '100%', minHeight: 100, padding: 12,
              background: bPalette.paper, border: `1px solid ${bPalette.rule}`,
              fontFamily: headlineF, fontSize: 13, lineHeight: 1.8, color: bPalette.ink,
              outline: 'none', resize: 'vertical',
            }} />
          </div>

          <div style={{ marginTop: 'auto', display: 'flex', gap: 18, fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.28em' }}>
            <span style={{ cursor: 'pointer' }}>编 辑</span>
            <span style={{ cursor: 'pointer' }}>移 档</span>
            <span style={{ cursor: 'pointer', color: gold }}>置 顶</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

// ── COMPOSE — B style: full-height sheet from the right ──────────
function BPCompose({ onClose, ctx }) {
  const { gold, goldDeep, headlineF } = ctx;
  const [tags, setTags] = useState(['设计','摘抄']);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [kind, setKind] = useState('摘抄');

  useEffect(() => {
    const k = (ev) => {
      if (ev.key === 'Escape') onClose();
      if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') onClose();
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(34,29,18,0.42)',
      backdropFilter: 'blur(10px)', zIndex: 50,
      animation: 'bpFadeIn .25s ease-out',
    }}>
      <div onClick={(ev) => ev.stopPropagation()} style={{
        position: 'absolute', top: 0, right: 0, bottom: 0,
        width: 'min(560px, 100%)', background: bPalette.mat,
        boxShadow: '-30px 0 80px -10px rgba(34,29,18,0.5)',
        display: 'flex', flexDirection: 'column',
        animation: 'bpSlideInRight .35s cubic-bezier(.2,.7,.3,1)',
      }}>
        {/* header with gold corner marks */}
        <header style={{
          padding: '32px 40px 24px',
          borderBottom: `1px solid ${bPalette.rule}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          position: 'relative',
        }}>
          <span style={{ position: 'absolute', top: 8, left: 8, width: 12, height: 12, borderLeft: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
          <span style={{ position: 'absolute', top: 8, right: 8, width: 12, height: 12, borderRight: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
          <div>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: goldDeep, letterSpacing: '0.36em', marginBottom: 8 }}>
              入 档 · 第 二 四 八 件
            </div>
            <h2 style={{ margin: 0, fontFamily: headlineF, fontSize: 26, color: bPalette.ink, fontWeight: 500, letterSpacing: '0.04em' }}>
              装 裱 新 一 件
            </h2>
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 13, color: bPalette.inkMute, marginTop: 4 }}>
              MMXXIV · X · XVIII · 14:32
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontFamily: bFonts.latin, fontSize: 22, color: bPalette.inkMute, cursor: 'pointer' }}>✕</button>
        </header>

        {/* kind chooser */}
        <div style={{ padding: '18px 40px', borderBottom: `1px solid ${bPalette.rule}`, display: 'flex', gap: 0 }}>
          {['文字','摘抄','链接','图像','代码','引文'].map(t => (
            <span key={t} onClick={() => setKind(t)} style={{
              flex: 1, textAlign: 'center', padding: '6px 0',
              fontFamily: headlineF, fontSize: 12,
              color: kind === t ? bPalette.ink : bPalette.inkMid,
              letterSpacing: '0.12em',
              borderBottom: kind === t ? `2px solid ${gold}` : `1px solid transparent`,
              cursor: 'pointer', transition: 'color .15s',
            }}>{t}</span>
          ))}
        </div>

        {/* body */}
        <div style={{ flex: 1, padding: '28px 40px', overflow: 'auto' }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 8 }}>标 题</div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="一句话足以..." autoFocus style={{
              width: '100%', border: 'none', background: 'transparent',
              borderBottom: `1px solid ${bPalette.ruleStrong}`,
              fontFamily: headlineF, fontSize: 22, color: bPalette.ink, fontWeight: 500,
              letterSpacing: '0.04em', padding: '6px 0', outline: 'none',
            }} />
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 8 }}>正 文</div>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="粘贴文本、记录想法、链接..." style={{
              width: '100%', minHeight: 160, padding: 16,
              background: bPalette.paper, border: `1px solid ${bPalette.rule}`,
              fontFamily: headlineF, fontSize: 14, lineHeight: 1.9, color: bPalette.ink, letterSpacing: '0.02em',
              outline: 'none', resize: 'vertical',
            }} />
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 6 }}>出 处</div>
            <input placeholder="作者、来源、链接…" style={{
              width: '100%', border: 'none', background: 'transparent',
              borderBottom: `1px solid ${bPalette.rule}`,
              fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: bPalette.inkMid,
              padding: '6px 0', outline: 'none',
            }} />
          </div>

          <div>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 10 }}>标 签</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {tags.map(t => (
                <span key={t} style={{
                  fontFamily: headlineF, fontSize: 12, letterSpacing: '0.12em',
                  color: bPalette.paper, background: bPalette.ink,
                  padding: '5px 12px', display: 'inline-flex', alignItems: 'center', gap: 8,
                }}>
                  {t}<span onClick={() => setTags(tags.filter(x => x !== t))} style={{ color: gold, opacity: 0.7, cursor: 'pointer' }}>×</span>
                </span>
              ))}
              <input placeholder="+ 添加" style={{
                background: 'transparent', border: `1px dashed ${bPalette.ruleStrong}`,
                fontFamily: headlineF, fontSize: 12, letterSpacing: '0.08em',
                color: bPalette.inkMute, padding: '5px 12px', outline: 'none', width: 110,
              }} />
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'baseline' }}>
              <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em' }}>常用 ›</span>
              {['思绪','工艺','古典','旅行','书','英文'].filter(t => !tags.includes(t)).map(t => (
                <span key={t} onClick={() => setTags([...tags, t])} style={{ fontFamily: headlineF, fontSize: 12, color: bPalette.inkMid, letterSpacing: '0.08em', cursor: 'pointer' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        <footer style={{ padding: '20px 40px', borderTop: `1px solid ${bPalette.rule}`, background: bPalette.paperLo, display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
          <span style={{ position: 'absolute', bottom: 8, left: 8, width: 12, height: 12, borderLeft: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
          <span style={{ position: 'absolute', bottom: 8, right: 8, width: 12, height: 12, borderRight: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em' }}>
            <span style={{ color: gold }}>⌘ ↵</span> 入档 · esc 取消
          </span>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={onClose} style={{ fontFamily: headlineF, fontSize: 12, padding: '10px 22px', background: 'transparent', border: `1px solid ${bPalette.rule}`, color: bPalette.inkMid, letterSpacing: '0.2em', cursor: 'pointer' }}>取 消</button>
            <button onClick={onClose} style={{ fontFamily: headlineF, fontSize: 12, padding: '10px 22px', background: bPalette.ink, border: 'none', color: bPalette.paper, letterSpacing: '0.24em', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 5, height: 5, background: gold, transform: 'rotate(45deg)' }} />
              入 档
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

// ── VIEW · 目录 (tag cloud + alphabetical index) ─────────────────
function BPIndexView({ entries, onTag, onOpen, ctx, onSwitchToAlbum }) {
  const { gold, goldDeep, headlineF } = ctx;
  const counts = useMemo(() => {
    const m = {};
    entries.forEach(e => e.tags.forEach(t => { m[t] = (m[t] || 0) + 1; }));
    return m;
  }, [entries]);
  const tagSorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const maxN = tagSorted[0] ? tagSorted[0][1] : 1;
  const sizeFor = (n) => 14 + (n / maxN) * 30;  // 14–44 px

  // by stroke/initial bucket — simplistic Chinese first-char grouping
  const grouped = useMemo(() => {
    const groups = {};
    tagSorted.forEach(([t, n]) => {
      const key = t[0];
      if (!groups[key]) groups[key] = [];
      groups[key].push([t, n]);
    });
    return Object.entries(groups);
  }, [tagSorted]);

  return (
    <div style={{ flex: 1, padding: '40px 64px 80px', overflow: 'auto', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 64 }}>
      {/* cloud */}
      <div>
        <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 24 }}>
          按 频 次 · 大 字 即 多
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'baseline' }}>
          {tagSorted.map(([t, n]) => (
            <span key={t} onClick={() => { onTag(t); onSwitchToAlbum && onSwitchToAlbum(); }} style={{
              fontFamily: headlineF,
              fontSize: sizeFor(n), lineHeight: 1.1,
              color: n >= maxN * 0.6 ? bPalette.ink : bPalette.inkMid,
              letterSpacing: '0.04em', cursor: 'pointer',
              transition: 'color .15s, transform .15s',
              display: 'inline-flex', alignItems: 'baseline', gap: 4,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = gold; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = n >= maxN * 0.6 ? bPalette.ink : bPalette.inkMid; }}
            >
              {t}
              <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: Math.max(11, sizeFor(n) * 0.35), color: gold }}>{n}</span>
            </span>
          ))}
        </div>
      </div>

      {/* alphabetical-ish column */}
      <aside style={{ borderLeft: `1px solid ${bPalette.rule}`, paddingLeft: 36 }}>
        <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 24 }}>
          按 首 字
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {grouped.map(([h, list]) => (
            <div key={h} style={{ display: 'flex', gap: 22, padding: '10px 0', borderBottom: `1px solid ${bPalette.rule}`, alignItems: 'baseline' }}>
              <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 22, color: gold, minWidth: 32 }}>{h}</span>
              <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: '8px 18px' }}>
                {list.map(([t, n]) => (
                  <span key={t} onClick={() => { onTag(t); onSwitchToAlbum && onSwitchToAlbum(); }} style={{ fontFamily: headlineF, fontSize: 13, color: bPalette.inkMid, letterSpacing: '0.06em', cursor: 'pointer' }}>
                    {t}<span style={{ color: bPalette.inkMute, fontSize: 11, marginLeft: 4 }}>· {n}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

// ── VIEW · 时序 (week-grouped concertina) ────────────────────────
function BPTimelineView({ entries, ctx, onOpen, onTag, pins, onPin }) {
  const { gold, headlineF, density } = ctx;
  // group by month for prototype (real product would use real week math)
  const groups = useMemo(() => {
    const m = {};
    entries.forEach(e => {
      const month = e.date.split('.')[0];
      if (!m[month]) m[month] = [];
      m[month].push(e);
    });
    return Object.entries(m).map(([month, items]) => ({
      month,
      label: `二〇二四 · ${['一','二','三','四','五','六','七','八','九','十','十一','十二'][parseInt(month, 10) - 1]}月`,
      latin: ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][parseInt(month, 10) - 1],
      items,
    }));
  }, [entries]);

  return (
    <div style={{ flex: 1, padding: '0 0 80px', overflow: 'auto' }}>
      {groups.map((g, gi) => (
        <section key={g.month} style={{ padding: '40px 64px 28px', borderBottom: gi < groups.length - 1 ? `1px dashed ${bPalette.rule}` : 'none' }}>
          <header style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginBottom: 24 }}>
            <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 44, color: gold, lineHeight: 1, letterSpacing: '0.04em' }}>{g.latin}</span>
            <h2 style={{ margin: 0, fontFamily: headlineF, fontWeight: 500, fontSize: 22, color: bPalette.ink, letterSpacing: '0.06em' }}>{g.label}</h2>
            <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,' + bPalette.ruleStrong + ' 0 24px, transparent 24px)' }} />
            <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: bPalette.inkMute }}>{g.items.length} 件</span>
          </header>
          <div style={{ columnCount: density.col, columnGap: density.gap }}>
            {g.items.map(e => (
              <BPCard key={e.no} e={e} ctx={ctx} onOpen={onOpen} onTag={onTag} pinned={pins.includes(e.no)} onPin={onPin} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// ── KEYBOARD HELP overlay ────────────────────────────────────────
function BPKbdHelp({ onClose, ctx }) {
  const { gold, headlineF } = ctx;
  useEffect(() => {
    const k = (ev) => { if (ev.key === 'Escape' || ev.key === '?') { ev.preventDefault(); onClose(); } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  const rows = [
    ['⌘ N', '入档新一件'],
    ['⌘ K', '聚焦搜索框'],
    ['⌘ ↵', '保存并关闭弹窗'],
    ['← →', '上下一件（详情页内）'],
    ['Esc', '关闭弹窗 / 返回册页'],
    ['?', '显示 / 隐藏快捷键'],
  ];
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(34,29,18,0.4)', backdropFilter: 'blur(8px)',
      zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'bpFadeIn .2s ease-out',
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: bPalette.mat, padding: '36px 44px',
        boxShadow: '0 40px 80px -20px rgba(34,29,18,0.5), 0 0 0 1px rgba(34,29,18,0.10)',
        width: 'min(420px, 90%)', position: 'relative',
      }}>
        <span style={{ position: 'absolute', top: 8, left: 8, width: 12, height: 12, borderLeft: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
        <span style={{ position: 'absolute', top: 8, right: 8, width: 12, height: 12, borderRight: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
        <span style={{ position: 'absolute', bottom: 8, left: 8, width: 12, height: 12, borderLeft: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
        <span style={{ position: 'absolute', bottom: 8, right: 8, width: 12, height: 12, borderRight: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
        <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: gold, letterSpacing: '0.36em', marginBottom: 8 }}>KEYS · 快 捷 键</div>
        <h2 style={{ margin: 0, fontFamily: headlineF, fontSize: 22, color: bPalette.ink, fontWeight: 500, letterSpacing: '0.04em', marginBottom: 24 }}>
          手  边
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {rows.map(([k, d]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '10px 0', borderTop: `1px solid ${bPalette.rule}` }}>
              <span style={{ fontFamily: bFonts.mono, fontSize: 11, color: gold, letterSpacing: '0.18em', padding: '2px 8px', border: `1px solid ${bPalette.rule}`, background: bPalette.paper }}>{k}</span>
              <span style={{ fontFamily: headlineF, fontSize: 13, color: bPalette.inkMid, letterSpacing: '0.06em' }}>{d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── EMPTY / NO RESULTS ───────────────────────────────────────────
function BPNoResults({ ctx, query, tag, drawer }) {
  const { gold, headlineF } = ctx;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 80, textAlign: 'center' }}>
      <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 80, color: ctx.goldFaint, lineHeight: 1, marginBottom: 24 }}>—</div>
      <div style={{ fontFamily: bFonts.mono, fontSize: 10, color: bPalette.inkMute, letterSpacing: '0.36em', marginBottom: 14 }}>ALBUM · 暂 无 结 果</div>
      <h2 style={{ margin: 0, fontFamily: headlineF, fontWeight: 500, fontSize: 28, color: bPalette.ink, letterSpacing: '0.06em', lineHeight: 1.4, maxWidth: 480 }}>
        这一卷里，<span style={{ color: gold }}>还没有</span><br/>符合的藏品。
      </h2>
      <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: bPalette.inkMute, marginTop: 18, maxWidth: 380, lineHeight: 1.8 }}>
        {query ? `搜索 "${query}" 暂无结果。` : `${drawer !== '全部' ? drawer + ' 抽屉 ' : ''}${tag !== '全部' ? '· 标签「' + tag + '」' : ''}下暂无收藏。`}
      </div>
    </div>
  );
}

// ── MAIN APP ────────────────────────────────────────────────────
function BPApp() {
  const [tweaks, setTweak] = (window.useTweaks || ((d) => [d, () => {}]))(BPROTO_DEFAULTS);

  const [drawer, setDrawer] = useState('全部');
  const [tag, setTag] = useState('全部');
  const [query, setQuery] = useState('');
  const [openEntry, setOpenEntry] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [view, setView] = useState('album');
  const [pins, setPins] = useState(['247']);  // pre-pinned for demo
  const [kbdOpen, setKbdOpen] = useState(false);
  const searchInputRef = React.useRef(null);

  const togglePin = (no) => setPins(p => p.includes(no) ? p.filter(x => x !== no) : [...p, no]);

  const accent = BP_ACCENTS[tweaks.accent] || BP_ACCENTS.gold;
  const headlineF = BP_FONTS[tweaks.headlineFont] || BP_FONTS['noto-serif'];
  const density = BP_DENSITY[tweaks.density] || BP_DENSITY.standard;
  const ctx = {
    ...accent, headlineF, density,
    cornerMarks: tweaks.cornerMarks,
  };

  useEffect(() => {
    const k = (ev) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key === 'n') { ev.preventDefault(); setComposeOpen(true); }
      if ((ev.metaKey || ev.ctrlKey) && ev.key === 'k') {
        ev.preventDefault();
        const el = document.querySelector('input[placeholder*="检 索"]');
        if (el) el.focus();
      }
      if (ev.key === '?' && !openEntry && !composeOpen) { ev.preventDefault(); setKbdOpen(true); }
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [openEntry, composeOpen]);

  const filtered = useMemo(() => {
    const result = ENTRIES.filter(e => {
      if (drawer !== '全部' && drawer !== '本周' && e.drawer !== drawer) return false;
      if (tag !== '全部' && !e.tags.includes(tag)) return false;
      if (query) {
        const hay = ((e.title || '') + ' ' + (e.body || '') + ' ' + (e.source || '') + ' ' + e.tags.join(' ')).toLowerCase();
        if (!hay.includes(query.toLowerCase())) return false;
      }
      return true;
    });
    // pinned first, then original order
    return [
      ...result.filter(e => pins.includes(e.no)),
      ...result.filter(e => !pins.includes(e.no)),
    ];
  }, [drawer, tag, query, pins]);

  // open-entry prev/next navigation within current filter
  const openIdx = openEntry ? filtered.findIndex(e => e.no === openEntry.no) : -1;
  const onPrev = () => openIdx > 0 && setOpenEntry(filtered[openIdx - 1]);
  const onNext = () => openIdx >= 0 && openIdx < filtered.length - 1 && setOpenEntry(filtered[openIdx + 1]);

  const grainCss = `
    repeating-linear-gradient(0deg, transparent 0 2px, rgba(34,29,18,${0.018 * tweaks.grainStrength}) 2px 3px),
    repeating-linear-gradient(90deg, transparent 0 2px, rgba(34,29,18,${0.018 * tweaks.grainStrength}) 2px 3px),
    radial-gradient(ellipse at 80% 0%, rgba(142,106,26,${0.06 * tweaks.grainStrength}), transparent 55%)
  `;

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: bPalette.paper,
      backgroundImage: grainCss,
      fontFamily: headlineF,
      display: 'flex',
      overflow: 'hidden',
    }}>
      {tweaks.showRail && <BPRail activeDrawer={drawer} onPick={(d) => { setDrawer(d); setTag('全部'); }} ctx={ctx} />}

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        <BPHeader drawer={drawer} count={filtered.length} query={query} onQuery={setQuery} view={view} onView={setView} ctx={ctx} />
        <BPSubStrip tag={tag} onTag={setTag} ctx={ctx} />

        {filtered.length === 0 ? (
          <BPNoResults ctx={ctx} query={query} tag={tag} drawer={drawer} />
        ) : view === 'index' ? (
          <BPIndexView entries={filtered} onTag={setTag} onOpen={setOpenEntry} ctx={ctx} onSwitchToAlbum={() => setView('album')} />
        ) : view === 'timeline' ? (
          <BPTimelineView entries={filtered} ctx={ctx} onOpen={setOpenEntry} onTag={setTag} pins={pins} onPin={togglePin} />
        ) : (
          <div style={{ flex: 1, padding: '36px 64px 100px', overflow: 'auto' }}>
            {pins.length > 0 && (
              <div style={{ marginBottom: 28 }}>
                <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: accent.gold, letterSpacing: '0.36em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 6, height: 6, background: accent.gold, transform: 'rotate(45deg)' }} />
                  常 翻 · PINNED
                  <span style={{ flex: 1, height: 1, background: bPalette.rule }} />
                </div>
              </div>
            )}
            <div style={{ columnCount: density.col, columnGap: density.gap }}>
              {filtered.map((e, i) => (
                <BPCard key={e.no} e={e} big={e.featured && i === 0} ctx={ctx}
                  onOpen={setOpenEntry} onTag={setTag}
                  pinned={pins.includes(e.no)} onPin={togglePin} />
              ))}
            </div>
          </div>
        )}

        <BPFab onClick={() => setComposeOpen(true)} ctx={ctx} />

        {/* ? key hint at bottom-left */}
        <button onClick={() => setKbdOpen(true)} title="快捷键 (?)" style={{
          position: 'absolute', left: 24, bottom: 28,
          background: 'transparent', border: `1px solid ${bPalette.rule}`,
          color: bPalette.inkMute, cursor: 'pointer',
          fontFamily: bFonts.mono, fontSize: 11, letterSpacing: '0.18em',
          padding: '6px 12px',
          transition: 'border-color .15s, color .15s',
        }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = ctx.goldFaint; e.currentTarget.style.color = ctx.gold; }}
           onMouseLeave={(e) => { e.currentTarget.style.borderColor = bPalette.rule; e.currentTarget.style.color = bPalette.inkMute; }}>
          ? 快 捷 键
        </button>
      </main>

      {openEntry && (
        <BPDetail
          e={openEntry}
          onClose={() => setOpenEntry(null)}
          ctx={ctx}
          onTag={setTag}
          onPrev={onPrev} onNext={onNext}
          hasPrev={openIdx > 0} hasNext={openIdx >= 0 && openIdx < filtered.length - 1}
          position={openIdx >= 0 ? `${String(openIdx + 1).padStart(2,'0')} / ${String(filtered.length).padStart(2,'0')}` : ''}
        />
      )}
      {composeOpen && <BPCompose onClose={() => setComposeOpen(false)} ctx={ctx} />}
      {kbdOpen && <BPKbdHelp onClose={() => setKbdOpen(false)} ctx={ctx} />}

      {window.TweaksPanel && (
        <window.TweaksPanel title="Tweaks">
          <window.TweakSection label="主题色" />
          <window.TweakRadio label="点缀色" value={tweaks.accent}
            options={[
              { value: 'gold',   label: '暗金' },
              { value: 'bronze', label: '赤铜' },
              { value: 'ink',    label: '松青' },
              { value: 'rust',   label: '丹砂' },
            ]}
            onChange={(v) => setTweak('accent', v)} />

          <window.TweakSection label="排版" />
          <window.TweakRadio label="密度" value={tweaks.density}
            options={[
              { value: 'loose',    label: '宽松' },
              { value: 'standard', label: '标准' },
              { value: 'dense',    label: '紧凑' },
            ]}
            onChange={(v) => setTweak('density', v)} />
          <window.TweakSelect label="标题字体" value={tweaks.headlineFont}
            options={[
              { value: 'noto-serif',  label: '思源宋体' },
              { value: 'lxgw-wenkai', label: '霞鹜文楷' },
              { value: 'songti',      label: '宋体' },
              { value: 'sans',        label: '无衬线' },
            ]}
            onChange={(v) => setTweak('headlineFont', v)} />

          <window.TweakSection label="材质" />
          <window.TweakSlider label="纸纹" value={tweaks.grainStrength} min={0} max={1.5} step={0.1}
            onChange={(v) => setTweak('grainStrength', v)} />
          <window.TweakToggle label="金色角标" value={tweaks.cornerMarks}
            onChange={(v) => setTweak('cornerMarks', v)} />
          <window.TweakToggle label="左侧抽屉栏" value={tweaks.showRail}
            onChange={(v) => setTweak('showRail', v)} />
        </window.TweaksPanel>
      )}

      <style>{`
        @keyframes bpFadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes bpSlideUp { from { opacity: 0; transform: translateY(40px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes bpSlideInRight { from { transform: translateX(40px); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
        ::selection { background: ${accent.gold}; color: ${bPalette.paper}; }
        textarea::placeholder, input::placeholder { color: ${bPalette.inkMute}; font-style: italic; }
      `}</style>
    </div>
  );
}

Object.assign(window, { BPApp });
