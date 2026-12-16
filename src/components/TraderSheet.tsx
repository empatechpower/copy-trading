import { useEffect, useRef, useState } from "react";
import { PLATFORMS } from "../data/platforms";
import { fmtGain, fmtMoney, fmtNum, initials, orDash, periodLabel, riskColor, riskWord } from "../lib/format";
import type { Period, PlatformId, Trader } from "../types";
import { BigChart } from "./Charts";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface Props {
  trader: Trader;
  period: Period;
  onPeriod: (p: Period) => void;
  onClose: () => void;
  onAffiliate: (platform: PlatformId, traderName: string) => void;
}

export function TraderSheet({ trader: t, period, onPeriod, onClose, onAffiliate }: Props) {
  const p = PLATFORMS[t.platform];
  const g = t.gains[period];
  const S = t.isSample ? "sample " : "";
  const realCurve = (t.curves?.[period]?.length ?? 0) > 1;
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const minAmt = Math.max(t.minCopy ?? 50, 50);
  const [amount, setAmount] = useState(Math.max(1000, minAmt));

  // Lock scroll, focus the close button, trap Tab inside the sheet, close on
  // Escape, and give focus back to whatever opened the sheet.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab" || !sheetRef.current) return;
      const items = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      if (opener && opener.isConnected) opener.focus();
    };
  }, [onClose]);

  return (
    <div className="overlay show" role="dialog" aria-modal="true" aria-labelledby="sheetName" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" ref={sheetRef}>
        <div className="sheet-head">
          <div className="avatar" style={{ background: `hsl(${t.hue},55%,38%)` }}>{initials(t.name)}</div>
          <div>
            <h3 id="sheetName">{t.name}</h3>
            <div className="tsub"><span className="pdot" style={{ background: p.color }} />{p.name} · {t.style} · {t.markets}</div>
            {t.isSample ? <div className="tsub" style={{ color: "var(--amber)", fontWeight: 700 }}>Sample / demo profile — not a real trader</div> : <div className="tsub">Figures from {p.name}'s published ratings</div>}
          </div>
          <button type="button" className="close" ref={closeRef} aria-label="Close trader details" onClick={onClose}>✕</button>
        </div>

        <div className="chart-box">
          <div className="chart-top">
            <div>
              <div className="cap">{t.isSample ? "Sample gain" : "Gain"} · {periodLabel(period)}</div>
              <div className="big" style={{ color: g >= 0 ? "var(--mint)" : "var(--red)" }}>{fmtGain(g)}</div>
            </div>
            <div className="seg" role="group" aria-label="Chart period">
              {([30, 90, 365] as Period[]).map((v) => (
                <button key={v} type="button" className={period === v ? "active" : ""} aria-pressed={period === v} onClick={() => onPeriod(v)}>
                  {periodLabel(v)}
                </button>
              ))}
            </div>
          </div>
          <BigChart trader={t} period={period} />
          <div className="chart-foot"><span>{periodLabel(period)} ago</span><span>{realCurve ? `Return history from ${p.name}` : t.isSample ? "Illustrative curve from sample data" : "Illustrative curve — no history for this period"}</span><span>Today</span></div>
        </div>

        <div className="mgrid">
          <Cell v={`${t.maxDrawdown.toFixed(1)}%`} k="Max drawdown — worst peak-to-trough fall" color="var(--amber)" />
          <Cell v={orDash(t.winRate, (v) => `${v}%`)} k="Win rate across closed trades" />
          <Cell v={orDash(t.copiers, fmtNum)} k="Copiers following this trader" />
          <Cell v={`${t.risk}/10`} k={`Risk score · ${riskWord(t.risk)} risk${t.riskDerived ? " · estimated from drawdown" : ""}`} color={riskColor(t.risk)} />
          {t.allTimeReturn != null && <Cell v={fmtGain(t.allTimeReturn)} k="Return since the account started" />}
          {t.minCopy != null && <Cell v={`$${t.minCopy}`} k="Minimum copy amount" />}
          {t.trades != null && <Cell v={fmtNum(t.trades)} k={`Trades in ${S}history`} />}
          {t.avgHold != null && <Cell v={t.avgHold} k="Average holding time" />}
          <Cell v={fmtGain(t.gains[365])} k={t.isSample ? "Sample 1-year gain" : "1-year return"} />
          {t.account?.equity != null && <Cell v={fmtMoney(t.account.equity, t.account.currency)} k="Account equity" />}
          {t.account?.totalProfit != null && <Cell v={fmtMoney(t.account.totalProfit, t.account.currency)} k="Total profit" color="var(--mint)" />}
          {t.account?.leverage != null && <Cell v={`1:${t.account.leverage}`} k="Leverage" />}
          {(t.account?.server || t.account?.registered) && (
            <Cell v={t.account?.server ?? "—"} k={t.account?.registered ? `Server · registered ${t.account.registered.slice(0, 10)}` : "Server"} />
          )}
        </div>

        <h4>Before you copy — the risk in plain numbers</h4>
        <p className="body-text">
          This trader's worst {S}drawdown was <b style={{ color: "var(--ink)" }}>{t.maxDrawdown.toFixed(1)}%</b>. Drag the amount to see what a fall
          of that size would have meant for a copy allocation. This is an illustration from {S}history, not a forecast — a future drawdown could be larger.
        </p>
        <div className="calc">
          <label htmlFor="copyAmt">Copy amount <output htmlFor="copyAmt">${fmtNum(amount)}</output></label>
          <input type="range" id="copyAmt" min={minAmt} max={10000} step={50} value={amount} onChange={(e) => setAmount(+e.target.value)} />
          <div className="calc-out">
            <Cell v={`$${fmtNum(Math.round(amount * (1 + t.maxDrawdown / 100)))}`} k={`Value at the worst ${S}drawdown (${t.maxDrawdown.toFixed(1)}%)`} bg />
            <Cell v={`−$${fmtNum(Math.round((amount * Math.abs(t.maxDrawdown)) / 100))}`} k="Paper loss at that trough — only locked in if you stop there" color="var(--red)" bg />
          </div>
        </div>

        <h4>How copying this trader works</h4>
        {!p.copyTrading && (
          <p className="body-text" style={{ color: "var(--amber)", marginBottom: 8 }}>{p.name} copy trading is not confirmed. These steps show how it would work if it were available.</p>
        )}
        <p className="body-text">
          1. Tap the button below to open your own {p.name} account through our affiliate link and fund it.{" "}
          2. In {p.name}'s copy-trading section, find this trader, set your copy amount{t.minCopy != null ? ` (minimum $${t.minCopy})` : ""} and a stop-copy limit.{" "}
          3. Their trades mirror into your account proportionally. You can pause or stop copying at any time inside {p.name} — your funds stay in your own account throughout.
        </p>

        <div className="cta-block">
          <button type="button" className="btn btn-primary" onClick={() => onAffiliate(t.platform, t.name)}>Sign up via affiliate link → Copy this trader</button>
          <p className="cta-note">
            {p.affiliateUrl
              ? `Affiliate link: we may earn a commission from ${p.name} if you open and fund an account.`
              : `Demo placeholder link — no real affiliate URL yet. Live version: approved ${p.name} affiliate link, with commission disclosed.`}{" "}
            Copying can lose money; past performance does not guarantee future results.
          </p>
        </div>
      </div>
    </div>
  );
}

function Cell({ v, k, color, bg }: { v: string; k: string; color?: string; bg?: boolean }) {
  return (
    <div className="mcell" style={bg ? { background: "var(--bg2)" } : undefined}>
      <div className="v" style={color ? { color } : undefined}>{v}</div>
      <div className="k">{k}</div>
    </div>
  );
}
