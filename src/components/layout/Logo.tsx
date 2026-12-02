import Image from "next/image";
import { SITE } from "@/lib/site";
import s from "./logo.module.css";

/**
 * Brand marks.
 * `Logo` is the horizontal lockup used in tight bars (header): the sunburst mark beside the
 * wordmark, set in the same Roman serif as the supplied artwork so "INFRA" stays legible small.
 * `LogoStack` is the supplied artwork itself, for places with room (footer, loader).
 */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`${s.lockup} ${light ? s.light : ""}`}>
      <Image src="/logos/mark.webp" alt="" aria-hidden width={512} height={213} className={s.mark} priority />
      <span className={s.words}>
        <span className={s.legend}>Legend</span>
        <span className={s.sub}>
          <i />
          Infra
          <i />
        </span>
      </span>
    </span>
  );
}

/** The full supplied lockup. `group` switches to the Legend Group mark. */
export function LogoStack({ group = false, width = 220, className }: { group?: boolean; width?: number; className?: string }) {
  const src = group ? "/logos/legend-group.webp" : "/logos/legend-infra.webp";
  return (
    <Image
      src={src}
      alt={group ? SITE.group : SITE.name}
      width={900}
      height={group ? 611 : 614}
      style={{ width, height: "auto" }}
      className={className}
    />
  );
}
