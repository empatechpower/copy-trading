import { PLATFORMS } from "../data/platforms";
import { fmtGain, fmtNum, initials, orDash, periodLabel, riskColor } from "../lib/format";
import type { Period, PlatformId, Trader } from "../types";
import { Sparkline } from "./Charts";

interface Props {
  traders: Trader[];
  period: Period;
  compare: string[];
  onView: (t: Trader) => void;
  onToggleCompare: (id: string) => void;
  onAffiliate: (platform: PlatformId) => void;
  signupOnlyPlatform: PlatformId | null;
  loading?: boolean;
}

export function Leaderboard({ traders, period, compare, onView, onToggleCompare, onAffiliate, signupOnlyPlatform, loading }: Props) {
  const pl = periodLabel(period);
  return (
    <div className="board">
      <div className="board-head" aria-hidden="true">
        <div>#</div><div>Trader</div><div>Gain · {pl}</div><div>Max drawdown</div>
        <div>Win rate</div><div>Copiers</div><div>Risk</div><div />
      </div>
      {signupOnlyPlatform ? (
        <SignupOnlyNote platform={signupOnlyPlatform} onAffiliate={onAffiliate} />
      ) : loading ? (
        <div className="empty"><b>Loading traders…</b></div>
      ) : traders.length === 0 ? (
        <div className="empty"><b>No sample traders match those filters</b>Try a different platform, risk level or search term.</div>
      ) : (
        traders.map((t, i) => {
          const p = PLATFORMS[t.platform];
          const g = t.gains[period];
          const inCmp = compare.includes(t.id);
          return (
            <div className="trow" key={t.id}>
              <div className={"rank" + (i < 3 ? " top" : "")}>{i + 1}</div>
              <div className="trader">
                <div className="avatar" style={{ background: `hsl(${t.hue},55%,38%)` }}>{initials(t.name)}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="tname">{t.name}</div>
                  <div className="tsub"><span className="pdot" style={{ background: p.color }} />{p.name} · {t.style}</div>
                </div>
              </div>
              <div className={"gain" + (g < 0 ? " neg" : "")}>{fmtGain(g)}<small>{pl} {t.isSample ? "sample " : ""}gain</small></div>
              <div className="metric dd desktop-only">{t.maxDrawdown.toFixed(1)}%<small>max drawdown</small></div>
              <div className="metric desktop-only">{orDash(t.winRate, (v) => `${v}%`)}<small>win rate</small></div>
              <div className="metric desktop-only">{orDash(t.copiers, fmtNum)}<small>copiers{t.minCopy != null ? ` · min $${t.minCopy}` : ""}</small></div>
              <div className="desktop-only">
                <div className="risk">
                  <span className="riskbar"><i style={{ width: `${t.risk * 10}%`, background: riskColor(t.risk) }} /></span>
                  <span className="rv">{t.risk}/10</span>
                </div>
                <div style={{ marginTop: 6 }}><Sparkline trader={t} period={period} /></div>
              </div>
              <div className="mobile-stats">
                <span className="metric dd">{t.maxDrawdown.toFixed(1)}%<small>max drawdown</small></span>
                <span className="metric">{orDash(t.winRate, (v) => `${v}%`)}<small>win rate</small></span>
                <span className="metric">{orDash(t.copiers, fmtNum)}<small>copiers</small></span>
                <span className="metric">Risk {t.risk}/10<small>min copy {orDash(t.minCopy, (v) => `$${v}`)}</small></span>
              </div>
              <div className="row-actions">
                <button type="button" className="btn btn-primary" onClick={(e) => { (e.currentTarget as HTMLElement).focus(); onView(t); }}>View trader</button>
                <button type="button" className={"btn btn-ghost" + (inCmp ? " on" : "")} aria-pressed={inCmp} onClick={() => onToggleCompare(t.id)}>
                  {inCmp ? "✓ Comparing" : "＋ Compare"}
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

function SignupOnlyNote({ platform, onAffiliate }: { platform: PlatformId; onAffiliate: (p: PlatformId) => void }) {
  const p = PLATFORMS[platform];
  return (
    <div className="moomoo-note">
      <h3>{p.name}: affiliate sign-up / learn platform — copy trading to be confirmed</h3>
      <p>
        {p.name} has an affiliate programme, so it can sit in this product as a <b style={{ color: "var(--ink)" }}>sign-up and learning</b> option
        for stocks and ETFs. We could not confirm a native copy-trader leaderboard for Singapore accounts, so this demo does{" "}
        <b style={{ color: "var(--ink)" }}>not</b> promise {p.name} copy trading.
      </p>
      <p>If {p.name} confirms copy trading (or an approved data feed) for Singapore, its traders would appear here in the same format — gain, drawdown, win rate and risk side by side.</p>
      <button type="button" className="btn btn-primary" style={{ maxWidth: 420 }} onClick={() => onAffiliate(platform)}>
        Sign up via affiliate link → {p.name}{p.affiliateUrl ? "" : " (demo)"}
      </button>
    </div>
  );
}
