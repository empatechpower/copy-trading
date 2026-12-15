import { BENCHMARKS, COMPETITORS } from "../data/content";

const Tick = () => <span className="tick">✓</span>;
const Cross = () => <span className="cross">—</span>;
const Vision = () => <span className="vision-tag">VISION / ROADMAP</span>;

export function VsEtoro() {
  return (
    <section className="section" aria-label="Us versus eToro">
      <div className="section-head"><div><h2>Us vs eToro</h2><p>eToro proves the demand for copy trading. The gap is independence: its copying lives inside its own ecosystem.</p></div></div>
      <div className="shared-strip">
        <span className="flabel">Both have</span>
        {["Trader discovery", "Performance rankings", "Automatic copying", "Multi-asset access"].map((s) => <span key={s} className="shared-pill">{s}</span>)}
      </div>
      <div className="vs-grid">
        <div className="vs-card us">
          <h3>Proposed platform</h3>
          <p className="vs-sub">An independent, multi-broker, multi-asset copy-trading intelligence and execution network.</p>
          <ul className="vs-list">
            <li><Tick /><span className="txt">Multiple brokers in one place<small>Traders from competing brokers, side by side — as in the leaderboard above.</small></span></li>
            <li><Tick /><span className="txt">Independent global rankings<small>Ranked on gain <i>and</i> drawdown, win rate and risk — not one broker's house list.</small></span></li>
            <li><Tick /><span className="txt">Cross-broker execution<Vision /><small>Copy a trader onto a different broker account. Needs broker partnerships and regulatory review — not live in this demo.</small></span></li>
            <li><Tick /><span className="txt">Independent AI risk comparison across providers<Vision /><small>One risk lens applied consistently across every provider. To be built and validated — not live in this demo.</small></span></li>
            <li><Tick /><span className="txt">Affiliate sign-up → copy<small>Revenue from platform affiliate links when a user opens and funds an account (placeholder links in this demo).</small></span></li>
          </ul>
        </div>
        <div className="vs-card">
          <h3>eToro</h3>
          <p className="vs-sub">The consumer benchmark for social investing and multi-asset copy trading — within its own ecosystem.</p>
          <ul className="vs-list">
            <li><Cross /><span className="txt">Single broker / ecosystem<small>Copying is limited to eToro Popular Investors on eToro accounts.</small></span></li>
            <li><Cross /><span className="txt">House rankings only<small>No independent ranking of traders from competing brokers.</small></span></li>
            <li><Cross /><span className="txt">No cross-broker execution<small>A trade copied on eToro stays on eToro.</small></span></li>
            <li><Cross /><span className="txt">Risk view stays in-house<small>No independent, cross-provider AI risk comparison.</small></span></li>
            <li><Tick /><span className="txt">Proven consumer experience<small>The benchmark to match on ease of discovery and copying.</small></span></li>
          </ul>
        </div>
      </div>
      <p className="position-note">
        <b>Positioning note:</b> we deliberately do <b>not</b> claim “world's first” for this concept. That claim should only be considered after a full
        competitor and patent review — the landscape below shows adjacent players already cover parts of this space.
      </p>
    </section>
  );
}

export function Landscape() {
  return (
    <section className="section" aria-label="Competitor landscape">
      <div className="section-head"><div><h2>Competitor landscape</h2><p>Who already does part of this — and what each one teaches us.</p></div></div>
      <div className="landscape">
        {COMPETITORS.map((c) => (
          <div className="comp" key={c.name}><div className="cname">{c.name}</div><div className="ccat">{c.cat}</div><p>{c.text}</p></div>
        ))}
      </div>
    </section>
  );
}

export function Benchmarks() {
  return (
    <section className="section" aria-label="Benchmarks and opportunity">
      <div className="section-head"><div><h2>The four benchmarks</h2><p>No single competitor combines all four strengths. That combination is the opportunity.</p></div></div>
      <div className="bench-grid">
        {BENCHMARKS.map((b) => (
          <div className="bench" key={b.name}><div className="bfor">{b.area}</div><div className="bname">{b.name}</div><p>{b.text}</p></div>
        ))}
      </div>
      <div className="opportunity">
        <div>
          <div className="big">The opportunity: combine the best of the four</div>
          <p>
            eToro-grade ease, ZuluTrade-grade broker connectivity, Myfxbook-grade verification and Darwinex-grade risk evaluation — in one <b>independent</b> network,
            monetised through <b>affiliate sign-up → copy</b>. Cross-broker execution and AI risk comparison are the roadmap that would deepen the moat, subject to broker partnerships.
          </p>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="section" aria-label="How it works">
      <div className="section-head"><div><h2>How it works</h2><p>We compare and refer. The copying itself always happens inside the trading platform.</p></div></div>
      <div className="steps">
        <div className="step"><div className="num">1</div><h3>Compare traders</h3>
          <p>Filter by platform, gain period and risk. Look past the headline gain: check <b>max drawdown</b> (the worst peak-to-trough fall), win rate, copier count and the minimum copy amount.</p></div>
        <div className="step"><div className="num">2</div><h3>Sign up via affiliate link</h3>
          <p>Choose a trader and tap <b>“Sign up via affiliate link → Copy this trader”</b>. You open and fund your own account on that platform — your money stays with the platform, never with us.</p></div>
        <div className="step"><div className="num">3</div><h3>Copy inside the platform</h3>
          <p>Set your copy amount and stop-loss in the platform's copy-trading section. Their trades then mirror into your account proportionally. <b>Pause or stop copying any time.</b></p></div>
      </div>
    </section>
  );
}

export function Disclosure() {
  return (
    <section className="disclosure" aria-label="Affiliate disclosure and risk warning">
      <h2>Affiliate disclosure &amp; risk warning</h2>
      <p><b>Affiliate disclosure:</b> In the live product, sign-up buttons would be affiliate / referral links. If you open and fund an account through one, we may earn a commission from the platform at no extra cost to you. That commission is how this comparison service would be paid — it does not change the trader's results, and it is disclosed here so you can judge our rankings with that in mind. In this demo, every button is a placeholder and leads nowhere.</p>
      <p><b>Risk warning:</b> Copy trading is high-risk. <b>Past performance does not guarantee future results</b> — a trader with a strong sample gain here can lose money next month, and copying them can lose some or all of your capital. That is why every row shows max drawdown and risk score next to the gain. Never copy with money you cannot afford to lose, start small, and set a stop-copy limit inside the platform.</p>
      <p><b>About this demo:</b> All figures are sample data for a client presentation. A live version needs each platform's data / API permission and approved affiliate links before any real trader or return is shown, and the presentation of investment products in Singapore must comply with applicable MAS requirements on financial advice and advertising.</p>
      <p><b>Roadmap honesty:</b> Cross-broker execution and independent AI risk comparison across providers are <b>vision / roadmap</b> items in this concept — they require broker partnerships, verified data feeds and regulatory review, and are not live features of this demo. Competitor descriptions above summarise each player's positioning for discussion; verify current features before external use.</p>
    </section>
  );
}
