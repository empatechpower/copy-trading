import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ComparePanel, CompareBar, MAX_COMPARE } from "./components/Compare";
import { FiltersBar } from "./components/FiltersBar";
import { Hero } from "./components/Hero";
import { Benchmarks, Disclosure, HowItWorks, Landscape, VsEtoro } from "./components/InfoSections";
import { Leaderboard } from "./components/Leaderboard";
import { PlatformCards } from "./components/PlatformCards";
import { TraderSheet } from "./components/TraderSheet";
import { COMPETITORS } from "./data/content";
import { PLATFORMS, PLATFORM_IDS } from "./data/platforms";
import { sampleSource, type TraderSource } from "./data/source";
import { filterTraders, SORT_LABELS } from "./lib/filter";
import { periodLabel } from "./lib/format";
import type { Filters, PlatformId, Trader } from "./types";

export default function App({ source = sampleSource }: { source?: TraderSource }) {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [loading, setLoading] = useState(true);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [collectedAt, setCollectedAt] = useState<string>();
  const [filters, setFilters] = useState<Filters>({ platform: "all", period: 90, risk: "all", sort: "gain", query: "" });
  const [compare, setCompare] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const leaderboardRef = useRef<HTMLElement>(null);
  const compareRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    source.listTraders()
      .then((list) => { if (alive) { setTraders(list); setWarnings(source.warnings?.() ?? []); setCollectedAt(source.collectedAt?.()); } })
      .catch((e) => { if (alive) setWarnings([e instanceof Error ? e.message : String(e)]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [source]);

  useEffect(() => {
    document.body.classList.toggle("compare-open", compare.length > 0);
  }, [compare.length]);

  const set = useCallback((patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch })), []);
  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 5200);
  }, []);

  const unconfirmed = filters.platform !== "all" && !PLATFORMS[filters.platform].copyTrading ? filters.platform : null;
  // No leaderboard at all only when an unconfirmed platform has no (dummy) traders to show.
  const signupOnly = unconfirmed && !traders.some((t) => t.platform === unconfirmed) ? unconfirmed : null;
  const hasLive = traders.some((t) => !t.isSample);
  const liveNames = [...new Set(traders.filter((t) => !t.isSample).map((t) => PLATFORMS[t.platform].name))].join(", ");
  const asOf = collectedAt
    ? ` collected ${new Date(collectedAt).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" })}`
    : "";
  const visible = useMemo(() => filterTraders(traders, filters), [traders, filters]);
  const byId = useMemo(() => new Map(traders.map((t) => [t.id, t])), [traders]);
  const detail = detailId != null ? byId.get(detailId) ?? null : null;

  const toggleCompare = (id: string) => {
    if (compare.includes(id)) return setCompare(compare.filter((x) => x !== id));
    if (compare.length >= MAX_COMPARE) return toast(`Compare holds up to ${MAX_COMPARE} traders in this demo — remove one first.`);
    setCompare([...compare, id]);
  };

  const affiliate = useCallback((platform: PlatformId, traderName?: string) => {
    const p = PLATFORMS[platform];
    if (p.affiliateUrl) {
      window.open(p.affiliateUrl, "_blank", "noopener,noreferrer");
      return;
    }
    toast(`Demo only: in the live product this button opens your approved ${p.name} affiliate sign-up link`
      + (traderName ? ` so the user can then copy ${traderName} inside ${p.name}` : "")
      + ". No real link is wired up yet.");
  }, [toast]);

  const closeDetail = useCallback(() => setDetailId(null), []);

  const pickPlatformCard = (id: PlatformId) => {
    set({ platform: filters.platform === id ? "all" : id });
    leaderboardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resultCount = signupOnly
    ? `${PLATFORMS[signupOnly].name} — no copy-trading leaderboard shown. Filters below don't apply.`
    : visible.length
      ? `Showing ${visible.length} ${visible.every((t) => t.isSample) ? "sample " : ""}trader${visible.length === 1 ? "" : "s"} · sorted by ${SORT_LABELS[filters.sort].toLowerCase()} · ${periodLabel(filters.period)} gains${unconfirmed ? ` · dummy data, ${PLATFORMS[unconfirmed].name} copy trading is not confirmed` : ""}`
      : "";

  const copyCount = PLATFORM_IDS.filter((id) => PLATFORMS[id].copyTrading).length;

  return (
    <>
      {source.isSample && hasLive && (
        <div className="demo-bar"><b>CLIENT DEMO — MIXED DATA.</b> {liveNames} traders show real figures{asOf}. Every other trader is an illustrative placeholder, not a real trader.</div>
      )}
      {source.isSample && !hasLive && (
        <div className="demo-bar"><b>CLIENT DEMO — SAMPLE DATA ONLY.</b> Trader names and figures below are illustrative placeholders, not live results or real traders.</div>
      )}
      <main className="wrap">
        <Hero copyPlatforms={copyCount} otherPlatforms={PLATFORM_IDS.length - copyCount} traderCount={traders.length} competitorCount={COMPETITORS.length} />
        <PlatformCards active={filters.platform} onPick={pickPlatformCard} />

        <section className="section" id="leaderboard" aria-label="Trader leaderboard" ref={leaderboardRef}>
          <div className="section-head">
            <div><h2>Trader leaderboard</h2>
              <p>{hasLive ? `${liveNames} figures are real; all others are samples.` : "Sample figures for demonstration."} Sort by gain — or by lowest drawdown, if capital preservation matters more. Tap <b style={{ color: "var(--amber)" }}>＋ Compare</b> on up to {MAX_COMPARE} traders to see them side by side.</p>
            </div>
          </div>
          <FiltersBar filters={filters} set={set} listDisabled={!!signupOnly} />
          {warnings.length > 0 && (
            <p className="source-warning" role="alert">Some trader data couldn't be loaded — {warnings.join(" · ")}</p>
          )}
          <p className="result-count" aria-live="polite">{loading ? "" : resultCount}</p>
          <Leaderboard
            traders={visible} period={filters.period} compare={compare} signupOnlyPlatform={signupOnly} loading={loading}
            onView={(t) => setDetailId(t.id)} onToggleCompare={toggleCompare} onAffiliate={affiliate}
          />
          {hasLive ? (
            <p className="sample-note">{liveNames} figures are <b>real account figures{asOf}</b> from its ratings page; risk scores for them are our own estimate from drawdown. Every other trader on this page is <b>sample / demo data</b>, not a real trader. Nothing here is a promise of any return.</p>
          ) : <p className="sample-note">All trader names, gains, drawdowns, win rates and copier counts on this page are <b>sample / demo data</b> created to show the product concept. They are not live figures, not real traders, and not a promise of any return. A live version would pull verified data only with each platform's permission / API access.</p>}
          <ComparePanel
            ref={compareRef}
            traders={compare.map((id) => byId.get(id)).filter((t): t is Trader => !!t)}
            period={filters.period}
            onView={(t) => setDetailId(t.id)} onRemove={toggleCompare} onClear={() => setCompare([])}
          />
        </section>

        <VsEtoro />
        <Landscape />
        <Benchmarks />
        <HowItWorks />
        <Disclosure />
      </main>

      {detail && (
        <TraderSheet trader={detail} period={filters.period} onPeriod={(period) => set({ period })} onClose={closeDetail} onAffiliate={affiliate} />
      )}
      <CompareBar count={compare.length} onView={() => compareRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })} onClear={() => setCompare([])} />
      <div className={"toast" + (toastMsg ? " show" : "")} role="status">{toastMsg}</div>
    </>
  );
}
