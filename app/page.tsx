"use client";

import { useMemo, useState } from "react";

type MainView = "overview" | "details";
type DetailView = "recovery" | "profit" | "driver";

const DISTRICTS = [
  { name: "鄞州区", indoor: 219.1, outdoor: 31.5, target: 350 },
  { name: "海曙区", indoor: 65.4, outdoor: 107.4, target: 250 },
  { name: "江北区", indoor: 59.9, outdoor: 57.0, target: 160 },
  { name: "镇海区", indoor: 101.7, outdoor: 0.5, target: 130 },
  { name: "北仑区", indoor: 56.8, outdoor: 225.3, target: 330 },
  { name: "高新区", indoor: 29.1, outdoor: 2.2, target: 50 },
  { name: "奉化区", indoor: 0, outdoor: 0, target: 15 },
].map((item) => ({
  ...item,
  total: Number((item.indoor + item.outdoor).toFixed(1)),
  completion: Number((((item.indoor + item.outdoor) / item.target) * 100).toFixed(1)),
  profit: Math.round((item.indoor + item.outdoor) * 100),
}));

const DRIVERS = [
  ["13761205662", 57938.555],
  ["18381383750", 53802.385],
  ["13086161361", 52611.955],
  ["18133136657", 51524.1],
  ["16657130065", 50067.95],
  ["15563777117", 49801.75],
  ["18384226354", 48994.22],
  ["15334418539", 46775.925],
  ["13857428944", 46396.35],
  ["15869304480", 44838.1],
  ["19145962407", 44692.055],
  ["15927313980", 43430.66],
  ["19160284532", 41628.75],
  ["15267873700", 41457.8],
  ["18980260480", 41232.635],
  ["18667887619", 40123.575],
  ["15361579925", 39191.85],
  ["13625588803", 39144.745],
  ["13088376018", 38306.425],
  ["18582653306", 37486.875],
  ["13567213966", 36420.425],
  ["18367499947", 36148.35],
  ["13155291239", 34170.375],
  ["15955847544", 32467.675],
  ["18785718786", 29642.35],
  ["19106026409", 27488.55],
  ["13736079880", 22604.125],
  ["13550448934", 18720.525],
  ["15756063393", 16248.475],
  ["13965301974", 15062.875],
  ["18185956064", 12818.6],
  ["18591303602", 9838.35],
  ["16657179695", 8100.19],
  ["13028903391", 7637.92],
  ["13547183217", 7518.425],
  ["15558378819", 6618.5],
  ["13972958352", 3924.3],
  ["13215168817", 2975.94],
  ["15583482509", 1044.1],
  ["13819828692", 110.3],
] as const;

const RECOVERY_TOTAL = 955.9;
const RECOVERY_TARGET = 1285;
const RECOVERY_RATE = 74.4;
const PROFIT_TOTAL = 95590;
const DRIVER_WEIGHT = DRIVERS.reduce((sum, driver) => sum + driver[1], 0);
const DRIVER_REVENUE = (DRIVER_WEIGHT / 1000) * 260;
const DRIVER_AVERAGE = DRIVER_REVENUE / DRIVERS.length;
const DRIVER_HIGHEST = (DRIVERS[0][1] / 1000) * 260;
const PROFIT_HISTORY = [
  { month: "2月", value: 4.86 },
  { month: "3月", value: 5.42 },
  { month: "4月", value: 6.18 },
  { month: "5月", value: 7.04 },
  { month: "6月", value: 8.31 },
  { month: "7月", value: 9.56 },
];

function currency(value: number, digits = 0) {
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function maskPhone(phone: string) {
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

function Header({ compact = false }: { compact?: boolean }) {
  return (
    <header className={`dashboard-header ${compact ? "is-compact" : ""}`}>
      <div className="brand-row">
        <div className="brand-mark" aria-hidden="true">搭</div>
        <div className="brand-copy">
          <p>宁波搭把手</p>
          <h1>经营驾驶舱</h1>
        </div>
        <div className="period-pill">
          <span className="period-dot" />
          7.1—7.31
        </div>
      </div>
      {!compact && (
        <div className="header-intro">
          <span>2026年7月经营概览</span>
          <p>让每一份回收都更有价值</p>
        </div>
      )}
    </header>
  );
}

function RecoveryHero() {
  return (
    <section className="recovery-hero" aria-label="回收量指标">
      <div className="hero-topline">
        <div>
          <span className="eyebrow">回收量指标</span>
          <p>本月累计完成</p>
        </div>
        <span className="status-chip">稳步推进</span>
      </div>

      <div className="hero-main">
        <div
          className="progress-ring"
          style={{ "--progress": `${RECOVERY_RATE * 3.6}deg` } as React.CSSProperties}
          aria-label={`回收量完成率 ${RECOVERY_RATE}%`}
        >
          <div className="progress-ring-inner">
            <strong>{RECOVERY_RATE}%</strong>
            <span>目标完成率</span>
          </div>
        </div>
        <div className="hero-number">
          <div>
            <strong>{RECOVERY_TOTAL}</strong>
            <span>吨</span>
          </div>
          <p>目标 {currency(RECOVERY_TARGET)} 吨</p>
          <div className="gap-label">
            距目标还差 <b>{currency(RECOVERY_TARGET - RECOVERY_TOTAL, 1)}</b> 吨
          </div>
        </div>
      </div>

      <div className="recovery-split">
        <div>
          <span className="split-dot indoor" />
          <p>箱内回收</p>
          <strong>532.0 <small>吨</small></strong>
        </div>
        <div className="split-divider" />
        <div>
          <span className="split-dot outdoor" />
          <p>箱外回收</p>
          <strong>423.9 <small>吨</small></strong>
        </div>
      </div>
    </section>
  );
}

function MetricCards() {
  return (
    <section className="metric-grid" aria-label="经营核心指标">
      <article className="metric-card profit-card">
        <div className="metric-copy">
          <div className="metric-heading">
            <span><i className="metric-icon profit-icon" aria-hidden="true">¥</i>净利润测算</span>
            <em>近6个月</em>
          </div>
          <strong><small>¥</small>{currency(PROFIT_TOTAL)}</strong>
          <p>按回收量 × 100元/吨测算</p>
        </div>
        <div className="mini-profit-chart" aria-label="近6个月净利润测算趋势">
          {PROFIT_HISTORY.map((item) => (
            <div className="mini-bar-column" key={item.month}>
              <span>{item.value.toFixed(1)}</span>
              <i style={{ height: `${(item.value / 9.56) * 52}px` }} />
              <small>{item.month}</small>
            </div>
          ))}
        </div>
      </article>

      <article className="metric-card driver-card">
        <div className="metric-heading">
          <span><i className="metric-icon driver-icon" aria-hidden="true">↗</i>司机端结算</span>
          <em>7月</em>
        </div>
        <div className="driver-metric-main">
          <div>
            <p>公司结算支出</p>
            <strong><small>¥</small>{currency(DRIVER_REVENUE / 10000, 2)}<i>万</i></strong>
          </div>
          <span>40名司机</span>
        </div>
        <div className="driver-income-stats">
          <div>
            <span>平均司机收入</span>
            <strong>¥{currency(DRIVER_AVERAGE)}</strong>
          </div>
          <div>
            <span>最高司机收入</span>
            <strong>¥{currency(DRIVER_HIGHEST)}</strong>
          </div>
        </div>
      </article>
    </section>
  );
}

function Overview() {
  return (
    <main className="page-content">
      <Header />
      <RecoveryHero />
      <MetricCards />

      <section className="insight-card">
        <div className="section-heading">
          <div>
            <span className="section-kicker">经营洞察</span>
            <h2>本月关键表现</h2>
          </div>
          <span className="spark-mark" aria-hidden="true">✦</span>
        </div>
        <div className="insight-list">
          <div className="insight-item">
            <span className="insight-rank">01</span>
            <div>
              <strong>北仑区回收量领先</strong>
              <p>累计282.1吨，区域目标完成率达85.5%</p>
            </div>
          </div>
          <div className="insight-item">
            <span className="insight-rank">02</span>
            <div>
              <strong>箱内回收贡献更高</strong>
              <p>占总体回收量55.7%，较箱外高108.1吨</p>
            </div>
          </div>
          <div className="insight-item">
            <span className="insight-rank">03</span>
            <div>
              <strong>司机收入水平需持续关注</strong>
              <p>平均收入8,054元，最高收入约1.51万元</p>
            </div>
          </div>
        </div>
      </section>

      <div className="data-note">
        <span aria-hidden="true">i</span>
        <p>Demo数据：统计周期7.1—7.31，司机结算按回收重量 × 260元/吨测算。</p>
      </div>
    </main>
  );
}

function RecoveryDetails() {
  return (
    <section className="detail-panel">
      <div className="detail-summary recovery-summary">
        <span>全市回收量</span>
        <div><strong>{RECOVERY_TOTAL}</strong><small>吨</small></div>
        <p>目标完成率 {RECOVERY_RATE}%</p>
      </div>

      <div className="legend-row">
        <span><i className="legend-dot indoor" />箱内</span>
        <span><i className="legend-dot outdoor" />箱外</span>
        <span className="legend-hint">单位：吨</span>
      </div>

      <div className="district-list">
        {DISTRICTS.map((district) => {
          const indoorShare = district.total ? (district.indoor / district.total) * district.completion : 0;
          const outdoorShare = district.total ? (district.outdoor / district.total) * district.completion : 0;
          return (
            <article className="district-card" key={district.name}>
              <div className="district-top">
                <div>
                  <strong>{district.name}</strong>
                  <span>目标 {district.target}吨</span>
                </div>
                <div className="district-total">
                  <b>{district.total.toFixed(1)}</b>
                  <small>吨</small>
                  <em>{district.completion}%</em>
                </div>
              </div>
              <div className="district-bar" aria-label={`${district.name}完成率${district.completion}%`}>
                <span className="indoor-bar" style={{ width: `${Math.min(indoorShare, 100)}%` }} />
                <span className="outdoor-bar" style={{ width: `${Math.min(outdoorShare, 100 - indoorShare)}%` }} />
              </div>
              <div className="district-bottom">
                <span>箱内 <b>{district.indoor.toFixed(1)}</b></span>
                <span>箱外 <b>{district.outdoor.toFixed(1)}</b></span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ProfitDetails() {
  const maxProfit = Math.max(...DISTRICTS.map((district) => district.profit));
  return (
    <section className="detail-panel">
      <div className="detail-summary profit-summary">
        <span>全市净利润测算</span>
        <div><small>¥</small><strong>{currency(PROFIT_TOTAL)}</strong></div>
        <p>按100元/吨统一测算</p>
      </div>

      <div className="chart-card">
        <div className="chart-title">
          <strong>各区净利润测算</strong>
          <span>单位：元</span>
        </div>
        <div className="profit-chart">
          {DISTRICTS.map((district, index) => (
            <div className="profit-row" key={district.name}>
              <span className="profit-name">{district.name}</span>
              <div className="profit-track">
                <span
                  className="profit-fill"
                  style={{ width: `${district.profit ? Math.max((district.profit / maxProfit) * 100, 7) : 0}%` }}
                />
              </div>
              <strong>{currency(district.profit)}</strong>
              {index === 0 ? <span className="leader-label">重点贡献</span> : null}
            </div>
          ))}
        </div>
      </div>

      <div className="method-note">
        <span>测算口径</span>
        <p>各区总回收量 × 100元/吨，仅用于经营趋势参考。</p>
      </div>
    </section>
  );
}

function DriverDetails() {
  const [expanded, setExpanded] = useState(false);
  const driverRows = useMemo(
    () =>
      DRIVERS.map(([phone, kg], index) => ({
        phone,
        kg,
        ton: kg / 1000,
        revenue: (kg / 1000) * 260,
        rank: index + 1,
      })),
    [],
  );
  const visibleRows = expanded ? driverRows : driverRows.slice(0, 10);

  return (
    <section className="detail-panel">
      <div className="detail-summary driver-summary">
        <span>司机端结算支出</span>
        <div><small>¥</small><strong>{currency(DRIVER_REVENUE / 10000, 2)}</strong><small>万</small></div>
        <p>7月 · 40名司机 · 回收量1,239.01吨</p>
      </div>

      <div className="driver-table-card">
        <div className="driver-table-head">
          <span>排名 / 司机</span>
          <span>回收量</span>
          <span>结算金额</span>
        </div>
        <div className="driver-list">
          {visibleRows.map((driver) => (
            <div className="driver-row" key={driver.phone}>
              <div className="driver-person">
                <span className={`rank-badge rank-${driver.rank}`}>{driver.rank}</span>
                <div>
                  <strong>{maskPhone(driver.phone)}</strong>
                  <small>司机编号 · {String(driver.rank).padStart(2, "0")}</small>
                </div>
              </div>
              <span className="driver-ton">{driver.ton.toFixed(2)}<small>吨</small></span>
              <strong className="driver-income">¥{currency(driver.revenue)}</strong>
            </div>
          ))}
        </div>
        <button className="expand-button" type="button" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "收起司机列表" : "查看全部40名司机"}
          <span className={expanded ? "is-up" : ""}>⌄</span>
        </button>
      </div>

      <div className="method-note">
        <span>结算口径</span>
        <p>公司结算支出 = 司机回收重量 × 260元/吨，用于平衡司机收入水平与回收定价。</p>
      </div>
    </section>
  );
}

function Details() {
  const [detailView, setDetailView] = useState<DetailView>("recovery");
  return (
    <main className="page-content details-page">
      <Header compact />
      <div className="details-heading">
        <div>
          <span className="section-kicker">数据明细</span>
          <h2>经营数据拆解</h2>
        </div>
        <span className="month-badge">7月</span>
      </div>

      <div className="detail-tabs" role="tablist" aria-label="明细类型">
        <button
          className={detailView === "recovery" ? "active" : ""}
          type="button"
          role="tab"
          aria-selected={detailView === "recovery"}
          onClick={() => setDetailView("recovery")}
        >
          回收量
        </button>
        <button
          className={detailView === "profit" ? "active" : ""}
          type="button"
          role="tab"
          aria-selected={detailView === "profit"}
          onClick={() => setDetailView("profit")}
        >
          净利润测算
        </button>
        <button
          className={detailView === "driver" ? "active" : ""}
          type="button"
          role="tab"
          aria-selected={detailView === "driver"}
          onClick={() => setDetailView("driver")}
        >
          司机结算
        </button>
      </div>

      {detailView === "recovery" && <RecoveryDetails />}
      {detailView === "profit" && <ProfitDetails />}
      {detailView === "driver" && <DriverDetails />}
    </main>
  );
}

function BottomNavigation({
  current,
  onChange,
}: {
  current: MainView;
  onChange: (view: MainView) => void;
}) {
  return (
    <nav className="bottom-navigation" aria-label="主导航">
      <button
        type="button"
        className={current === "overview" ? "active" : ""}
        aria-current={current === "overview" ? "page" : undefined}
        onClick={() => {
          onChange("overview");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        <span className="nav-icon overview-icon" aria-hidden="true"><i /><i /><i /></span>
        <b>经营概览</b>
      </button>
      <button
        type="button"
        className={current === "details" ? "active" : ""}
        aria-current={current === "details" ? "page" : undefined}
        onClick={() => {
          onChange("details");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        <span className="nav-icon details-icon" aria-hidden="true"><i /><i /><i /></span>
        <b>数据明细</b>
      </button>
    </nav>
  );
}

export default function Home() {
  const [view, setView] = useState<MainView>("overview");

  return (
    <div className="app-shell">
      {view === "overview" ? <Overview /> : <Details />}
      <BottomNavigation current={view} onChange={setView} />
    </div>
  );
}
