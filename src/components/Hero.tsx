export function Hero({ copyPlatforms, otherPlatforms, traderCount, competitorCount }: {
  copyPlatforms: number; otherPlatforms: number; traderCount: number; competitorCount: number;
}) {
  return (
    <section className="hero">
      <div>
        <span className="eyebrow"><span className="dot" /> Independent · Multi-broker · Multi-asset</span>
        <h1>One ranking for traders<br />across brokers.<br /><span className="hl">Then copy the best fit.</span></h1>
        <p className="lede">
          An independent copy-trading <b>intelligence and execution network</b> — not tied to one broker's ecosystem.
          Compare traders from competing platforms in a single ranking, with <b>max drawdown, win rate and risk score</b> beside
          every gain. Happy with a trader? Sign up on their platform through our affiliate link and start copying inside that platform.
        </p>
      </div>
      <div className="hero-stats" aria-label="Demo summary">
        <div className="stat"><div className="n">{copyPlatforms}+{otherPlatforms}</div><div className="l">Copy platforms compared, plus moomoo sign-up / learn</div></div>
        <div className="stat"><div className="n">{traderCount}</div><div className="l">Sample traders on this demo board</div></div>
        <div className="stat"><div className="n">{competitorCount}</div><div className="l">Competitors mapped in the landscape below</div></div>
        <div className="stat"><div className="n">Risk<small> first</small></div><div className="l">Drawdown &amp; risk shown on every row</div></div>
      </div>
    </section>
  );
}
