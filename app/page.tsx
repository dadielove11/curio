import Link from 'next/link'
import type { ReactNode } from 'react'
import { LandingInteractions } from '@/components/LandingInteractions'
import { LandingNav } from '@/components/LandingNav'

export default function CoverPage() {
  return (
    <main className="landing-page">
      <LandingNav />
      <LandingInteractions />

      <section className="landing-hero">
        <div className="landing-hero-bg" aria-hidden="true">
          <SampleCard className="landing-float-a" no="247" title="克制是设计中最难的修辞" tags="设计 · 摘抄">
            “Less, but better.” — 节制不是减法，是把不必要的全部拿走以后…
          </SampleCard>
          <SampleCard className="landing-float-b" no="245" title="京都·珈琲家あさぬま" tags="旅行 · 光" image />
          <SampleCard className="landing-float-c" no="242" title="春夜宴桃李园序" tags="古典">
            “光阴者，百代之过客也…”
          </SampleCard>
          <SampleCard className="landing-float-d" no="241" title="束带本·线装一函四册" tags="工艺 · 书" image="book" />
        </div>

        <div className="landing-hero-inner">
          <div className="landing-eyebrow">
            <span className="landing-rule" />
            <span className="landing-mono">个 人 档 案 室 · MMXXIV</span>
            <span className="landing-rule" />
          </div>
          <h1 className="landing-headline">
            把<em>值得回看</em>的碎片，<br />
            编号、归位、<em>保管</em>。
          </h1>
          <p className="landing-sub">
            不是工具，是阅览室 —— 灵感、链接、图像、片段、思绪，<br />
            都装裱好，留给以后的你。
          </p>
          <div className="landing-hero-cta">
            <Link href="/signup" className="landing-btn landing-btn-hero-primary">
              <span className="landing-seal" />开 始 入 档
            </Link>
            <Link href="/login" className="landing-btn landing-btn-hero-ghost">已 有 账 户</Link>
          </div>
        </div>

        <div className="landing-hero-meta">
          <span>EST. MMXIX · VOLUME IV</span>
          <span>↓ 入 内</span>
        </div>
      </section>

      <section className="landing-section" id="manifesto">
        <div className="landing-section-inner">
          <SectionEyebrow>理 念 · MANIFESTO</SectionEyebrow>
          <h2 className="landing-section-title">
            所谓档案，不在于<em>收得多</em>，<br />
            而在于<em>找得回</em>。
          </h2>
          <p className="landing-section-lead">
            Curio 不追逐“无所不收”的笔记软件，也不假装能整理你的人生。
            它只做一件事：让你愿意收的那些东西，被妥善地放好，
            再被你愿意地翻回来。
          </p>

          <div className="landing-pillars">
            <Pillar no="I" name="INTAKE · 入 档" title="一键收进来">
              粘贴、拖入、键盘呼出。整个动作不超过两秒。标签会自己跟上，编号会自己增长。
            </Pillar>
            <Pillar no="II" name="FILE · 归 类" title="抽屉，不是文件夹">
              无须建结构、无须做决定。标签是流动的，抽屉按形态分：摘抄、思绪、图像、工艺。
            </Pillar>
            <Pillar no="III" name="REVISIT · 回 看" title="翻一本旧册">
              不是按更新时间倒序，而是按册页装裱起来。能搜索，也能慢慢翻过去。
            </Pillar>
          </div>
        </div>
      </section>

      <section className="landing-section landing-preview-section" id="preview">
        <div className="landing-section-inner">
          <SectionEyebrow>阅 览 室 · INSIDE</SectionEyebrow>
          <h2 className="landing-section-title">
            推门进来，<br />
            看看里面<em>长什么样</em>。
          </h2>
          <div className="landing-preview-frame">
            <div className="landing-preview-window">
              <aside className="landing-preview-rail">
                <div className="landing-preview-logo">C</div>
                {['全部', '摘抄', '图像', '思绪', '工艺'].map((item, index) => (
                  <span key={item} className={index === 0 ? 'active' : ''}>{item}</span>
                ))}
              </aside>
              <div className="landing-preview-main">
                <div className="landing-preview-head">
                  <div>
                    <div className="landing-mono">ALBUM · IV · 二〇二四 秋</div>
                    <h3>全 部 藏 品</h3>
                    <p><strong>247</strong> 件 · <strong>+9</strong> 本周 · <strong>42</strong> 标签</p>
                  </div>
                  <div className="landing-preview-tabs">
                    <span>册页</span><span>目录</span><span>时序</span>
                  </div>
                </div>
                <div className="landing-preview-grid">
                  {[
                    ['№ 247', '克制是设计中最难的修辞', '“Less, but better.” — 节制不是减法。'],
                    ['№ 245', '京都·珈琲家あさぬま', '银盐 35mm · 午后三时'],
                    ['№ 244', '持续比完美更接近艺术', '一件仍在变化的东西更有生命。'],
                    ['№ 242', '春夜宴桃李园序', '光阴者，百代之过客也。'],
                  ].map(([no, title, body]) => (
                    <article key={no} className="landing-preview-card">
                      <div className="landing-num">{no}</div>
                      <h4>{title}</h4>
                      <p>{body}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section" id="stats">
        <div className="landing-section-inner">
          <SectionEyebrow>在 用 · IN USE</SectionEyebrow>
          <h2 className="landing-section-title">
            <em>已经</em>在收纳的，<br />
            远比你想的多。
          </h2>
          <div className="landing-stats">
            <Stat label="总 藏 品" value="3,847" detail="件已入档" />
            <Stat label="册 子" value="216" detail="册主在记录" />
            <Stat label="本 周 新 入" value="128" detail="件新藏品" />
            <Stat label="回 看 率" value="42%" detail="月内被重新翻开" />
          </div>
        </div>
      </section>

      <section className="landing-join" id="join">
        <div className="landing-join-inner">
          <span className="landing-mono">入 册 · ENTER</span>
          <h2>给你的<em>下一个十年</em>，<br />留一个抽屉。</h2>
          <p>免费开始，永远免费保留一份本地导出。不卖广告，不训练模型，不替你“整理”任何东西。</p>
          <div className="landing-join-actions">
            <Link href="/signup" className="landing-btn landing-btn-join-primary">
              <span className="landing-seal" />开 始 入 档
            </Link>
            <Link href="/login" className="landing-btn landing-btn-join-ghost">已 有 账 户 · 登 入</Link>
          </div>
        </div>
      </section>
    </main>
  )
}

function SampleCard({
  className,
  no,
  title,
  tags,
  image,
  children,
}: {
  className: string
  no: string
  title: string
  tags: string
  image?: boolean | string
  children?: ReactNode
}) {
  return (
    <article className={`landing-float-card ${className}`}>
      <span className="landing-corner landing-corner-tl" />
      <span className="landing-corner landing-corner-tr" />
      <span className="landing-corner landing-corner-bl" />
      <span className="landing-corner landing-corner-br" />
      <div className="landing-num">№ {no}</div>
      {image && <div className={`landing-float-img ${image === 'book' ? 'book' : ''}`} />}
      <h4>{title}</h4>
      {children && <p>{children}</p>}
      <div className="landing-tags">{tags}</div>
    </article>
  )
}

function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="landing-section-eyebrow">
      <span className="landing-rule" />
      <span className="landing-mono">{children}</span>
    </div>
  )
}

function Pillar({ no, name, title, children }: { no: string; name: string; title: string; children: ReactNode }) {
  return (
    <article className="landing-pillar">
      <div className="landing-pillar-no">{no}</div>
      <div className="landing-pillar-name">{name}</div>
      <h3>{title}</h3>
      <p>{children}</p>
    </article>
  )
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="landing-stat">
      <div className="landing-stat-label">{label}</div>
      <div className="landing-stat-value">{value}</div>
      <div className="landing-stat-detail">{detail}</div>
    </div>
  )
}
