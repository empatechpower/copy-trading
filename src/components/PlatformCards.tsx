import { PLATFORMS, PLATFORM_IDS } from "../data/platforms";
import type { PlatformId } from "../types";

export function PlatformCards({ active, onPick }: { active: PlatformId | "all"; onPick: (id: PlatformId) => void }) {
  return (
    <section className="section" aria-label="Platforms">
      <div className="section-head"><div><h2>Platforms</h2><p>Tap a platform to filter the leaderboard.</p></div></div>
      <div className="platforms">
        {PLATFORM_IDS.map((id) => {
          const p = PLATFORMS[id];
          return (
            <button key={id} type="button" className={"plat" + (active === id ? " active" : "")} aria-pressed={active === id} onClick={() => onPick(id)}>
              <span className="logo" style={{ background: p.color }}>{p.letter}</span>
              <span className="name">{p.name}</span>
              <span className="meta">{p.meta}</span>
              <span className={"tag " + (p.copyTrading ? "copy" : "tbc")}>{p.copyTrading ? "COPY TRADING" : "COPY: TO CONFIRM"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
