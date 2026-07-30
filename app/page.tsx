"use client";

import { useMemo, useState } from "react";

type MainView = "overview" | "details";
type DetailView = "recovery" | "profit" | "driver";

const CATEGORY_NAMES = ["废纸", "废玻璃", "废织物", "有价值塑料", "饮料瓶", "其他"] as const;

function categoryWeights(total: number, shares: readonly number[]) {
  if (!total) return CATEGORY_NAMES.map(() => 0);
  const values = shares.slice(0, -1).map((share) => Number((total * share).toFixed(1)));
  values.push(Number((total - values.reduce((sum, value) => sum + value, 0)).toFixed(1)));
  return values;
}

const DISTRICTS = [
  { name: "鄞州区", shortName: "鄞州", indoor: 219.1, outdoor: 31.5, target: 350, sites: 126, active: 91.3, indoorActive: 94.8, outdoorActive: 83.6, shares: [0.46, 0.08, 0.09, 0.2, 0.11, 0.06] },
  { name: "海曙区", shortName: "海曙", indoor: 65.4, outdoor: 107.4, target: 250, sites: 98, active: 86.7, indoorActive: 89.4, outdoorActive: 82.3, shares: [0.42, 0.11, 0.1, 0.19, 0.12, 0.06] },
  { name: "江北区", shortName: "江北", indoor: 59.9, outdoor: 57.0, target: 160, sites: 72, active: 84.5, indoorActive: 88.1, outdoorActive: 80.2, shares: [0.44, 0.09, 0.08, 0.21, 0.13, 0.05] },
  { name: "镇海区", shortName: "镇海", indoor: 101.7, outdoor: 0.5, target: 130, sites: 61, active: 88.2, indoorActive: 91.7, outdoorActive: 79.4, shares: [0.48, 0.07, 0.08, 0.2, 0.1, 0.07] },
  { name: "北仑区", shortName: "北仑", indoor: 56.8, outdoor: 225.3, target: 330, sites: 112, active: 93.6, indoorActive: 90.4, outdoorActive: 96.8, shares: [0.45, 0.08, 0.07, 0.22, 0.12, 0.06] },
  { name: "高新区", shortName: "高新", indoor: 29.1, outdoor: 2.2, target: 50, sites: 34, active: 79.4, indoorActive: 83.3, outdoorActive: 72.7, shares: [0.39, 0.1, 0.09, 0.23, 0.13, 0.06] },
  { name: "奉化区", shortName: "奉化", indoor: 0, outdoor: 0, target: 15, sites: 18, active: 0, indoorActive: 0, outdoorActive: 0, shares: [0, 0, 0, 0, 0, 0] },
].map((item) => {
  const total = Number((item.indoor + item.outdoor).toFixed(1));
  return {
    ...item,
    total,
    completion: Number(((total / item.target) * 100).toFixed(1)),
    profit: Math.round(total * 100),
    categories: categoryWeights(total, item.shares),
  };
});

const DRIVERS = [
  ["13761205662", 57938.555], ["18381383750", 53802.385], ["13086161361", 52611.955],
  ["18133136657", 51524.1], ["16657130065", 50067.95], ["15563777117", 49801.75],
  ["18384226354", 48994.22], ["15334418539", 46775.925], ["13857428944", 46396.35],
  ["15869304480", 44838.1], ["19145962407", 44692.055], ["15927313980", 43430.66],
  ["19160284532", 41628.75], ["15267873700", 41457.8], ["18980260480", 41232.635],
  ["18667887619", 40123.575], ["15361579925", 39191.85], ["13625588803", 39144.745],
  ["13088376018", 38306.425], ["18582653306", 37486.875], ["13567213966", 36420.425],
  ["18367499947", 36148.35], ["13155291239", 34170.375], ["15955847544", 32467.675],
  ["18785718786", 29642.35], ["19106026409", 27488.55], ["13736079880", 22604.125],
  ["13550448934", 18720.525], ["15756063393", 16248.475], ["13965301974", 15062.875],
  ["18185956064", 12818.6], ["18591303602", 9838.35], ["16657179695", 8100.19],
  ["13028903391", 7637.92], ["13547183217", 7518.425], ["15558378819", 6618.5],
  ["13972958352", 3924.3], ["13215168817", 2975.94], ["15583482509", 1044.1],
  ["13819828692", 110.3],
] as const;

const REGION_DRIVERS: Record<string, readonly string[]> = {
  鄞州区: ["13086161361", "18384226354", "19145962407", "13625588803", "13567213966", "18367499947", "15955847544", "18785718786", "13736079880", "13550448934", "18185956064", "16657179695", "13028903391", "16657130065", "13547183217", "19106026409", "13215168817"],
  北仑区: ["18381383750", "18133136657", "15869304480", "18667887619", "19160284532", "13972958352"],
  镇海区: ["15927313980", "15563777117", "15361579925", "13155291239", "19106026409", "18591303602"],
  江北区: ["13761205662", "15334418539", "13857428944", "15756063393", "13965301974", "15563777117", "15558378819", "15583482509"],
  海曙区: ["15267873700", "18980260480", "13088376018", "18582653306", "13761205662", "13857428944", "15756063393", "13819828692", "15334418539"],
  高新区: ["16657130065", "19160284532", "18785718786"],
  奉化区: [],
};

const RECOVERY_TOTAL = 955.9;
const RECOVERY_TARGET = 1285;
const RECOVERY_RATE = 74.4;
const INDOOR_TOTAL = 532;
const OUTDOOR_TOTAL = 423.9;
const PROFIT_TOTAL = 95590;
const DRIVER_WEIGHT = DRIVERS.reduce((sum, driver) => sum + driver[1], 0);
const DRIVER_SETTLEMENT = (DRIVER_WEIGHT / 1000) * 260;
const DRIVER_AVERAGE = DRIVER_SETTLEMENT / DRIVERS.length;

const DRIVER_ROWS = DRIVERS.map(([phone, kg], index) => ({
  phone,
  kg,
  ton: kg / 1000,
  income: (kg / 1000) * 260,
  rank: index + 1,
  regions: Object.entries(REGION_DRIVERS)
    .filter(([, phones]) => phones.includes(phone))
    .map(([region]) => region.replace("区", "")),
}));

function median(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const DRIVER_MEDIAN = median(DRIVER_ROWS.map((driver) => driver.income)) ?? 0;
const DRIVER_HIGHEST = DRIVER_ROWS[0].income;

const PROFIT_HISTORY = [
  { month: "2月", value: 4.86 }, { month: "3月", value: 5.42 },
  { month: "4月", value: 6.18 }, { month: "5月", value: 7.04 },
  { month: "6月", value: 8.31 }, { month: "7月", value: 9.56 },
];

const RECOVERY_STRUCTURE_HISTORY = [
  { month: "2月", indoor: 61.2 }, { month: "3月", indoor: 59.8 },
  { month: "4月", indoor: 58.6 }, { month: "5月", indoor: 57.4 },
  { month: "6月", indoor: 56.3 }, { month: "7月", indoor: 55.7 },
];

const categoryTotals = CATEGORY_NAMES.map((_, categoryIndex) =>
  DISTRICTS.reduce((sum, district) => sum + district.categories[categoryIndex], 0),
);
const PAPER_SHARE = (categoryTotals[0] / RECOVERY_TOTAL) * 100;
const PLASTIC_SHARE = ((categoryTotals[3] + categoryTotals[4]) / RECOVERY_TOTAL) * 100;

function currency(value: number, digits = 0) {
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function maskPhone(phone: string) {
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

function driverMedianByDistrict(district: string) {
  const phones = REGION_DRIVERS[district] ?? [];
  return median(DRIVER_ROWS.filter((driver) => phones.includes(driver.phone)).map((driver) => driver.income));
}

function Header({ compact = false }: { compact?: boolean }) {
  return (
    <header className={`dashboard-header ${compact ? "is-compact" : ""}`}>
      <div className="brand-row">
        <div className="brand-mark" aria-hidden="true">搭</div>
        <div className="brand-copy">
          <p>宁波搭把手</p>
          <h1>可回收物回收驾驶舱</h1>
        </div>
        <div className="period-pill"><span className="period-dot" />7.1—7.31</div>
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

function RecoveryStructure() {
  return (
    <div className="structure-panel">
      <div className="structure-current">
        <div>
          <span><i className="legend-dot indoor" />箱内回收</span>
          <strong>{((INDOOR_TOTAL / RECOVERY_TOTAL) * 100).toFixed(1)}%</strong>
          <small>{INDOOR_TOTAL.toFixed(1)}吨</small>
        </div>
        <div>
          <span><i className="legend-dot outdoor" />箱外回收</span>
          <strong>{((OUTDOOR_TOTAL / RECOVERY_TOTAL) * 100).toFixed(1)}%</strong>
          <small>{OUTDOOR_TOTAL.toFixed(1)}吨</small>
        </div>
      </div>
      <div className="structure-trend">
        <div className="structure-title">
          <strong>箱内外结构趋势</strong>
          <span>箱内占比缓慢回落</span>
        </div>
        <div className="structure-bars">
          {RECOVERY_STRUCTURE_HISTORY.map((item) => (
            <div className="structure-column" key={item.month}>
              <div className="structure-stack" title={`${item.month} 箱内${item.indoor}% / 箱外${(100 - item.indoor).toFixed(1)}%`}>
                <i className="structure-indoor" style={{ height: `${item.indoor}%` }} />
                <i className="structure-outdoor" style={{ height: `${100 - item.indoor}%` }} />
              </div>
              <small>{item.month}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RecoveryHero() {
  return (
    <section className="recovery-hero" aria-label="回收量指标">
      <div className="hero-topline">
        <div><span className="eyebrow">回收量指标</span><p>本月累计完成</p></div>
        <span className="status-chip">稳步推进</span>
      </div>
      <div className="hero-main">
        <div
          className="progress-ring"
          style={{ "--progress": `${RECOVERY_RATE * 3.6}deg` } as React.CSSProperties}
          aria-label={`回收量完成率 ${RECOVERY_RATE}%`}
        >
          <div className="progress-ring-inner"><strong>{RECOVERY_RATE}%</strong><span>目标完成率</span></div>
        </div>
        <div className="hero-number">
          <div><strong>{RECOVERY_TOTAL}</strong><span>吨</span></div>
          <p>目标 {currency(RECOVERY_TARGET)} 吨</p>
          <div className="gap-label">距目标还差 <b>{currency(RECOVERY_TARGET - RECOVERY_TOTAL, 1)}</b> 吨</div>
        </div>
      </div>
      <div className="material-share-row">
        <div><span>废纸占比</span><strong>{PAPER_SHARE.toFixed(1)}%</strong></div>
        <div><span>塑料占比</span><strong>{PLASTIC_SHARE.toFixed(1)}%</strong><small>含饮料瓶</small></div>
      </div>
      <RecoveryStructure />
    </section>
  );
}

function MetricCards() {
  return (
    <section className="metric-grid" aria-label="经营核心指标">
      <article className="metric-card profit-card">
        <div className="metric-copy">
          <div className="metric-heading"><span><i className="metric-icon profit-icon" aria-hidden="true">¥</i>净利润测算</span></div>
          <strong><small>¥</small>{currency(PROFIT_TOTAL)}</strong>
          <p>按回收量 × 100元/吨测算</p>
        </div>
        <div className="mini-profit-chart" aria-label="净利润测算趋势">
          {PROFIT_HISTORY.map((item) => (
            <div className="mini-bar-column" key={item.month}>
              <span>{item.value.toFixed(1)}</span>
              <i style={{ height: `${(item.value / 9.56) * 44}px` }} />
              <small>{item.month}</small>
            </div>
          ))}
        </div>
      </article>
      <article className="metric-card driver-card">
        <div className="metric-heading"><span><i className="metric-icon driver-icon" aria-hidden="true">↗</i>司机端结算</span></div>
        <div className="driver-metric-main">
          <div><p>公司结算支出</p><strong><small>¥</small>{currency(DRIVER_SETTLEMENT / 10000, 2)}<i>万</i></strong></div>
          <span>40名司机</span>
        </div>
        <div className="driver-income-stats">
          <div><span>平均司机收入</span><strong>¥{currency(DRIVER_AVERAGE)}</strong></div>
          <div><span>司机工资中位数</span><strong>¥{currency(DRIVER_MEDIAN)}</strong></div>
          <div><span>最高司机收入</span><strong>¥{currency(DRIVER_HIGHEST)}</strong></div>
        </div>
      </article>
    </section>
  );
}

function OverviewTable({
  title,
  type,
}: {
  title: string;
  type: "performance" | "sites";
}) {
  return (
    <section className="overview-table-card">
      <div className="overview-table-title"><span className="section-kicker">区域概览</span><h2>{title}</h2></div>
      <div className="table-scroll">
        {type === "performance" ? (
          <table className="overview-table performance-table">
            <thead><tr><th>行政区</th><th>完成率</th><th>回收量</th><th>利润</th><th>司机收益中位数</th></tr></thead>
            <tbody>
              {DISTRICTS.map((district) => {
                const districtMedian = driverMedianByDistrict(district.name);
                return (
                  <tr key={district.name}>
                    <th>{district.shortName}</th>
                    <td><b className={district.completion >= 80 ? "good-value" : ""}>{district.completion}%</b></td>
                    <td>{district.total.toFixed(1)}吨</td>
                    <td>¥{currency(district.profit)}</td>
                    <td>{districtMedian === null ? "—" : `¥${currency(districtMedian)}`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="overview-table site-table">
            <thead><tr><th>行政区</th><th>区域点位数</th><th>点位活跃率</th><th>箱内点位活跃率</th><th>箱外点位活跃率</th></tr></thead>
            <tbody>
              {DISTRICTS.map((district) => (
                <tr key={district.name}>
                  <th>{district.shortName}</th><td>{district.sites}</td><td>{district.active}%</td>
                  <td>{district.indoorActive}%</td><td>{district.outdoorActive}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="swipe-hint">左右滑动查看完整数据</p>
    </section>
  );
}

function Overview() {
  return (
    <main className="page-content">
      <Header />
      <RecoveryHero />
      <MetricCards />
      <OverviewTable title="区域经营表现" type="performance" />
      <OverviewTable title="区域点位运营" type="sites" />
    </main>
  );
}

function CategoryBreakdown({ weights, profit = false }: { weights: number[]; profit?: boolean }) {
  const max = Math.max(...weights, 1);
  return (
    <div className="category-breakdown">
      <div className="category-head"><span>回收品类</span><span>{profit ? "收益测算" : "回收重量"}</span></div>
      {CATEGORY_NAMES.map((category, index) => (
        <div className="category-row" key={category}>
          <span>{category}</span>
          <div className="category-track"><i style={{ width: `${(weights[index] / max) * 100}%` }} /></div>
          <strong>{profit ? `¥${currency(weights[index] * 100)}` : `${weights[index].toFixed(1)}吨`}</strong>
        </div>
      ))}
    </div>
  );
}

function RecoveryDetails() {
  const [openDistrict, setOpenDistrict] = useState<string | null>(null);
  return (
    <section className="detail-panel">
      <div className="detail-summary recovery-summary">
        <span>全市回收量</span><div><strong>{RECOVERY_TOTAL}</strong><small>吨</small></div>
        <p>目标完成率 {RECOVERY_RATE}% · 废纸 {PAPER_SHARE.toFixed(1)}% · 塑料 {PLASTIC_SHARE.toFixed(1)}%</p>
      </div>
      <div className="legend-row">
        <span><i className="legend-dot indoor" />箱内</span><span><i className="legend-dot outdoor" />箱外</span>
        <span className="legend-hint">点击行政区查看品类</span>
      </div>
      <div className="district-list">
        {DISTRICTS.map((district) => {
          const isOpen = openDistrict === district.name;
          const indoorShare = district.total ? (district.indoor / district.total) * district.completion : 0;
          const outdoorShare = district.total ? (district.outdoor / district.total) * district.completion : 0;
          return (
            <article className={`district-card ${isOpen ? "is-open" : ""}`} key={district.name}>
              <button className="district-toggle" type="button" aria-expanded={isOpen} onClick={() => setOpenDistrict(isOpen ? null : district.name)}>
                <div className="district-top">
                  <div><strong>{district.name}</strong><span>目标 {district.target}吨</span></div>
                  <div className="district-total"><b>{district.total.toFixed(1)}</b><small>吨</small><em>{district.completion}%</em><i>⌄</i></div>
                </div>
                <div className="district-bar" aria-label={`${district.name}完成率${district.completion}%`}>
                  <span className="indoor-bar" style={{ width: `${Math.min(indoorShare, 100)}%` }} />
                  <span className="outdoor-bar" style={{ width: `${Math.min(outdoorShare, 100 - indoorShare)}%` }} />
                </div>
                <div className="district-bottom"><span>箱内 <b>{district.indoor.toFixed(1)}</b></span><span>箱外 <b>{district.outdoor.toFixed(1)}</b></span></div>
              </button>
              {isOpen && <CategoryBreakdown weights={district.categories} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ProfitDetails() {
  const [openDistrict, setOpenDistrict] = useState<string | null>(null);
  const maxProfit = Math.max(...DISTRICTS.map((district) => district.profit));
  return (
    <section className="detail-panel">
      <div className="detail-summary profit-summary">
        <span>全市净利润测算</span><div><small>¥</small><strong>{currency(PROFIT_TOTAL)}</strong></div>
        <p>按100元/吨统一测算</p>
      </div>
      <div className="chart-card">
        <div className="chart-title"><strong>各区净利润测算</strong><span>点击行政区查看品类收益</span></div>
        <div className="profit-chart">
          {DISTRICTS.map((district) => {
            const isOpen = openDistrict === district.name;
            return (
              <div className={`profit-item ${isOpen ? "is-open" : ""}`} key={district.name}>
                <button className="profit-row" type="button" aria-expanded={isOpen} onClick={() => setOpenDistrict(isOpen ? null : district.name)}>
                  <span className="profit-name">{district.name}</span>
                  <span className="profit-track"><i className="profit-fill" style={{ width: `${district.profit ? Math.max((district.profit / maxProfit) * 100, 7) : 0}%` }} /></span>
                  <strong>{currency(district.profit)}</strong><i className="row-chevron">⌄</i>
                </button>
                {isOpen && <CategoryBreakdown weights={district.categories} profit />}
              </div>
            );
          })}
        </div>
      </div>
      <div className="method-note"><span>测算口径</span><p>各区、各品类均按回收重量 × 100元/吨统一测算。</p></div>
    </section>
  );
}

function DriverDetails() {
  const [expanded, setExpanded] = useState(false);
  const visibleRows = useMemo(() => expanded ? DRIVER_ROWS : DRIVER_ROWS.slice(0, 10), [expanded]);
  return (
    <section className="detail-panel">
      <div className="detail-summary driver-summary">
        <span>司机端结算支出</span><div><small>¥</small><strong>{currency(DRIVER_SETTLEMENT / 10000, 2)}</strong><small>万</small></div>
        <p>40名司机 · 工资中位数 ¥{currency(DRIVER_MEDIAN)}</p>
      </div>
      <div className="driver-table-card">
        <div className="driver-table-head"><span>排名 / 司机</span><span>负责区域</span><span>回收量</span><span>结算金额</span></div>
        <div className="driver-list">
          {visibleRows.map((driver) => (
            <div className="driver-row" key={driver.phone}>
              <div className="driver-person"><span className={`rank-badge rank-${driver.rank}`}>{driver.rank}</span><strong>{maskPhone(driver.phone)}</strong></div>
              <span className="driver-regions">{driver.regions.length ? driver.regions.join("、") : "待分配"}</span>
              <span className="driver-ton">{driver.ton.toFixed(2)}<small>吨</small></span>
              <strong className="driver-income">¥{currency(driver.income)}</strong>
            </div>
          ))}
        </div>
        <button className="expand-button" type="button" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "收起司机列表" : "查看全部40名司机"}<span className={expanded ? "is-up" : ""}>⌄</span>
        </button>
      </div>
      <div className="method-note"><span>结算口径</span><p>公司结算支出 = 司机回收重量 × 260元/吨，用于平衡司机收入水平与回收定价。</p></div>
    </section>
  );
}

function Details() {
  const [detailView, setDetailView] = useState<DetailView>("recovery");
  return (
    <main className="page-content details-page">
      <Header compact />
      <div className="details-heading"><div><span className="section-kicker">数据明细</span><h2>经营数据拆解</h2></div><span className="month-badge">7月</span></div>
      <div className="detail-tabs" role="tablist" aria-label="明细类型">
        <button className={detailView === "recovery" ? "active" : ""} type="button" role="tab" aria-selected={detailView === "recovery"} onClick={() => setDetailView("recovery")}>回收量</button>
        <button className={detailView === "profit" ? "active" : ""} type="button" role="tab" aria-selected={detailView === "profit"} onClick={() => setDetailView("profit")}>净利润测算</button>
        <button className={detailView === "driver" ? "active" : ""} type="button" role="tab" aria-selected={detailView === "driver"} onClick={() => setDetailView("driver")}>司机结算</button>
      </div>
      {detailView === "recovery" && <RecoveryDetails />}
      {detailView === "profit" && <ProfitDetails />}
      {detailView === "driver" && <DriverDetails />}
    </main>
  );
}

function BottomNavigation({ current, onChange }: { current: MainView; onChange: (view: MainView) => void }) {
  return (
    <nav className="bottom-navigation" aria-label="主导航">
      <button type="button" className={current === "overview" ? "active" : ""} aria-current={current === "overview" ? "page" : undefined} onClick={() => { onChange("overview"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
        <span className="nav-icon overview-icon" aria-hidden="true"><i /><i /><i /></span><b>经营概览</b>
      </button>
      <button type="button" className={current === "details" ? "active" : ""} aria-current={current === "details" ? "page" : undefined} onClick={() => { onChange("details"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
        <span className="nav-icon details-icon" aria-hidden="true"><i /><i /><i /></span><b>数据明细</b>
      </button>
    </nav>
  );
}

export default function Home() {
  const [view, setView] = useState<MainView>("overview");
  return <div className="app-shell">{view === "overview" ? <Overview /> : <Details />}<BottomNavigation current={view} onChange={setView} /></div>;
}
