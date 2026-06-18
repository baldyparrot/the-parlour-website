/**
 * E-ink dashboard — theme router.
 *
 * Select theme via URL: /eink?theme=solari | swiss | mission
 * Default: swiss
 *
 * Pi script usage:
 *   python eink/refresh.py --url http://mac.local:5173/eink?theme=solari
 */

import { useSearchParams } from "react-router-dom";
import { useDashboardData } from "./eink/types";
import ThemeSolari from "./eink/ThemeSolari";
import ThemeSwiss from "./eink/ThemeSwiss";
import ThemeMission from "./eink/ThemeMission";

const API_BASE = import.meta.env.VITE_EINK_API_URL ?? "http://localhost:3001";

const THEMES = ["solari", "swiss", "mission"] as const;
type Theme = (typeof THEMES)[number];

function ThemePicker({ current }: { current: Theme }) {
  return (
    <div style={{
      position: "fixed",
      bottom: 8,
      right: 8,
      display: "flex",
      gap: 4,
      zIndex: 999,
      opacity: 0.4,
    }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.opacity = "1")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.opacity = "0.4")}
    >
      {THEMES.map((t) => (
        <a
          key={t}
          href={`/eink?theme=${t}`}
          style={{
            fontSize: 9,
            fontFamily: "monospace",
            letterSpacing: "0.1em",
            padding: "2px 6px",
            border: `1px solid ${current === t ? "#888" : "#444"}`,
            color: current === t ? "#fff" : "#666",
            background: current === t ? "#333" : "transparent",
            textDecoration: "none",
            textTransform: "uppercase",
          }}
        >
          {t}
        </a>
      ))}
    </div>
  );
}

export default function EinkDashboard() {
  const [params] = useSearchParams();
  const theme = (params.get("theme") ?? "swiss") as Theme;
  const { data, now } = useDashboardData(API_BASE);

  const props = { data, now };

  return (
    <>
      {theme === "solari"  && <ThemeSolari  {...props} />}
      {theme === "swiss"   && <ThemeSwiss   {...props} />}
      {theme === "mission" && <ThemeMission {...props} />}
      {!THEMES.includes(theme) && <ThemeSwiss {...props} />}
      <ThemePicker current={THEMES.includes(theme) ? theme : "swiss"} />
    </>
  );
}
