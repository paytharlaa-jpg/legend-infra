import Pinned from "./Pinned";
import s from "./home.module.css";

const Copy = ({ range, side = "left", title, gold, body }: { range: string; side?: "left" | "right"; title: string; gold?: string; body?: string }) => (
  <div className={`${s.copy} ${side === "left" ? s.copyLeft : s.copyRight}`} data-range={range} style={{ opacity: 0, visibility: "hidden" }}>
    <h2 className={s.copyTitle}>
      {title} {gold && <span className={s.gold}>{gold}</span>}
    </h2>
    {body && <p className={s.copyBody}>{body}</p>}
  </div>
);

export function DumpSection() {
  return (
    <Pinned scene="dump" height="380vh" camera={{ position: [-90, 5.5, 34], fov: 32 }}>
      <Copy range="0,0.4" title="We move" gold="earth." body="Excavation, hauling and site preparation — the heavy work that makes every foundation possible." />
      <Copy range="0.5,1" side="right" title="Ground" gold="ready." body="Levelled, compacted and set out to the millimetre before a single column rises." />
    </Pinned>
  );
}

export function CraneSection() {
  return (
    <Pinned scene="crane" height="420vh" camera={{ position: [-2, 14, 40], fov: 36 }}>
      <Copy range="0,0.3" title="Steel," gold="lifted." body="Every bar, beam and bundle moved with a plan." />
      <Copy range="0.36,0.66" side="right" title="Precision at" gold="height." body="Swing, trolley, lower — choreographed lifts on a live site." />
      <Copy range="0.78,1" title="Placed." gold="Perfectly." body="Reinforcement set exactly where the engineer drew it." />
    </Pinned>
  );
}

export function RiseSection() {
  return (
    <Pinned scene="rise" height="460vh" camera={{ position: [25, 14, 38], fov: 36 }} toggle={{ labels: ["Residential", "Commercial"], at: 0.56 }}>
      <Copy range="0,0.5" title="Your home," gold="raised right." body="Villas and independent houses — structure, finish and handover." />
      <Copy range="0.6,1" side="right" title="Your tower," gold="built bold." body="Offices, retail and commercial landmarks — delivered end to end." />
    </Pinned>
  );
}

export function TimelapseSection() {
  return (
    <Pinned scene="timelapse" height="460vh" camera={{ position: [-92, 34, 128], fov: 34 }}>
      <Copy range="0.02,0.24" title="Month 03." gold="Ground broken." body="Foundations cast and the core begins to climb." />
      <Copy range="0.3,0.52" side="right" title="Month 09." gold="Topping out." body="Floor after floor, day after day — the frame reaches its full height." />
      <Copy range="0.6,0.82" title="Month 18." gold="Sealed in glass." body="The facade follows the frame up — lights start coming on at night." />
      <Copy range="0.9,1" side="right" title="Month 24." gold="Handed over." body="On time, on budget, built to last." />
    </Pinned>
  );
}
