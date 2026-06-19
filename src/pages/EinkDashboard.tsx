/**
 * E-ink dashboard — view + theme router.
 *
 * URL params:
 *   ?view=dashboard   (default) — calendar + messages + briefing
 *   ?view=pomodoro              — full-screen Pomodoro timer
 *   ?view=calendar              — calendar focus (coming soon)
 *   &theme=swiss|solari|mission — visual theme (dashboard views only)
 *
 * Pi script polls /api/view and updates the URL accordingly.
 * The floating overlay lets you switch manually in the browser.
 */

import { useSearchParams } from "react-router-dom";
import { useDashboardData } from "./eink/types";
import ThemeSolari   from "./eink/ThemeSolari";
import ThemeSwiss    from "./eink/ThemeSwiss";
import ThemeMission  from "./eink/ThemeMission";
import ViewPomodoro  from "./eink/ViewPomodoro";

const API_BASE = import.meta.env.VITE_EINK_API_URL ?? "http://localhost:3001";

const THEMES = ["swiss", "solari", "mission"] as const;
const VIEWS  = ["dashboard", "pomodoro", "calendar"] as const;
type Theme = (typeof THEMES)[number];
type View  = (typeof VIEWS)[number];

// ── Overlay: hover to reveal, shows view + theme switchers ────────────────────

function Overlay({ view, theme }: { view: View; theme: Theme }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 8,
        right: 8,
        zIndex: 999,
        opacity: 0.25,
        transition: "opacity 0.2s",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 4,
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.opacity = "1")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.opacity = "0.25")}
    >
      {/* Views */}
      <div style={{ display: "flex", gap: 3 }}>
        {VIEWS.map((v) => (
          <a key={v} href={`/eink?view=${v}&theme=${theme}`} style={chip(v === view)}>
            {v}
          </a>
        ))}
      </div>
      {/* Themes (only relevant for dashboard view) */}
      {view === "dashboard" && (
        <div style={{ display: "flex", gap: 3 }}>
          {THEMES.map((t) => (
            <a key={t} href={`/eink?view=${view}&theme=${t}`} style={chip(t === theme)}>
              {t}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function chip(active: boolean): React.CSSProperties {
  return {
    fontSize: 9,
    fontFamily: "monospace",
    letterSpacing: "0.1em",
    padding: "2px 6px",
    border: `1px solid ${active ? "#888" : "#444"}`,
    color: active ? "#fff" : "#666",
    background: active ? "#333" : "transparent",
    textDecoration: "none",
    textTransform: "uppercase",
  };
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function EinkDashboard() {
  const [params] = useSearchParams();

  const rawView  = params.get("view")  ?? "dashboard";
  const rawTheme = params.get("theme") ?? "swiss";
  const view  = (VIEWS.includes(rawView   as View)  ? rawView  : "dashboard") as View;
  const theme = (THEMES.includes(rawTheme as Theme) ? rawTheme : "swiss")     as Theme;

  const { data, now } = useDashboardData(API_BASE);
  const props = { data, now };

  return (
    <>
      {view === "pomodoro" && <ViewPomodoro now={now} />}

      {view === "dashboard" && (
        <>
          {theme === "swiss"   && <ThemeSwiss   {...props} />}
          {theme === "solari"  && <ThemeSolari  {...props} />}
          {theme === "mission" && <ThemeMission {...props} />}
        </>
      )}

      {view === "calendar" && (
        // Placeholder — calendar focus view coming soon
        <ThemeSwiss {...props} />
      )}

      <Overlay view={view} theme={theme} />
    </>
  );
}
