import { Link } from "react-router";
import { useEffect, useRef } from "react";

export function meta() {
  return [{ title: "404 — Trang không tồn tại | Pinspire" }];
}

export default function NotFound() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => wrapRef.current?.classList.add("in"));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <style>{`
        @keyframes nf-float {
          0%,100% { transform: translateY(0) rotate(-1.5deg); }
          50%      { transform: translateY(-22px) rotate(1.5deg); }
        }
        @keyframes nf-orbit {
          to { transform: translate(-50%,-50%) rotate(360deg); }
        }
        @keyframes nf-ping {
          0%       { transform: scale(1); opacity: .7; }
          80%,100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes nf-dash {
          to { stroke-dashoffset: -60; }
        }

        .nf-wrap {
          opacity: 0;
          transform: translateY(44px) scale(.97);
          transition: opacity .95s cubic-bezier(.16,1,.3,1), transform .95s cubic-bezier(.16,1,.3,1);
        }
        .nf-wrap.in { opacity: 1; transform: translateY(0) scale(1); }

        .nf-404 {
          animation: nf-float 5.5s ease-in-out infinite;
          transform-origin: center bottom;
        }
        .nf-ring {
          position: absolute; top: 50%; left: 50%;
          border-radius: 50%; border: 1.5px solid;
          animation: nf-orbit 25s linear infinite;
        }
        .nf-dot {
          position: absolute; border-radius: 50%;
          animation: nf-ping 2.8s ease-out infinite;
        }
        .nf-dash-circle {
          animation: nf-dash 3s linear infinite;
        }
      `}</style>

      <main
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        {/* Decorative orbit rings */}
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
          <div
            className="nf-ring"
            style={{ width: 640, height: 640, borderColor: "rgba(225,29,116,.1)" }}
          />
          <div
            className="nf-ring"
            style={{
              width: 420, height: 420,
              borderColor: "rgba(111,27,184,.1)",
              animationDirection: "reverse",
              animationDuration: "18s",
            }}
          />
          <div
            className="nf-ring"
            style={{
              width: 820, height: 820,
              borderColor: "rgba(58,93,186,.06)",
              animationDuration: "35s",
            }}
          />
          {/* Ping dots */}
          <div className="nf-dot" style={{ width: 10, height: 10, background: "var(--accent-soft)", top: "22%", left: "14%", animationDelay: "0s" }} />
          <div className="nf-dot" style={{ width: 7, height: 7, background: "var(--accent-violet)", bottom: "28%", right: "16%", animationDelay: "1.1s" }} />
          <div className="nf-dot" style={{ width: 8, height: 8, background: "var(--accent-blue)", top: "65%", left: "22%", animationDelay: "0.55s" }} />
          <div className="nf-dot" style={{ width: 6, height: 6, background: "var(--accent)", top: "35%", right: "24%", animationDelay: "1.7s" }} />
        </div>

        <div ref={wrapRef} className="nf-wrap" style={{ textAlign: "center", maxWidth: 500, width: "100%" }}>

          {/* Floating 404 */}
          <div className="nf-404" style={{ marginBottom: 4 }}>
            <span
              className="gradient-text"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(108px, 20vw, 188px)",
                fontWeight: 700,
                lineHeight: 1,
                letterSpacing: "-6px",
                display: "block",
                userSelect: "none",
              }}
            >
              404
            </span>
          </div>

          {/* Glass card */}
          <div
            className="glass"
            style={{
              borderRadius: "var(--r-lg)",
              padding: "clamp(28px, 5vw, 44px) clamp(24px, 6vw, 52px)",
              marginTop: -6,
            }}
          >
            {/* Broken pin SVG */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
              <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle
                  cx="28" cy="28" r="24"
                  stroke="var(--accent)"
                  strokeWidth="1.8"
                  strokeDasharray="8 5"
                  className="nf-dash-circle"
                  fill="rgba(225,29,116,.06)"
                />
                <path
                  d="M28 16c-4.418 0-8 3.582-8 8 0 5.25 8 14 8 14s8-8.75 8-14c0-4.418-3.582-8-8-8Z"
                  fill="var(--accent)"
                  fillOpacity=".18"
                  stroke="var(--accent)"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <circle cx="28" cy="24" r="2.8" fill="var(--accent)" />
                <line x1="28" y1="38" x2="28" y2="43" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
                <line x1="24" y1="43" x2="32" y2="43" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
                {/* crack lines */}
                <path d="M26 20 l2 3 l-1.5 2" stroke="var(--accent-soft)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>

            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(22px, 4vw, 28px)",
                fontWeight: 600,
                color: "var(--ink)",
                margin: "0 0 10px",
                letterSpacing: "-.3px",
              }}
            >
              Trang không tồn tại
            </h1>

            <p
              style={{
                color: "var(--ink-soft)",
                fontSize: 15,
                lineHeight: 1.65,
                margin: "0 0 28px",
              }}
            >
              Ghim này đã bị gỡ xuống hoặc đường dẫn không đúng.
              <br />
              Hãy quay về trang chủ để tiếp tục khám phá.
            </p>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/" className="btn btn-accent btn-lg">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12L12 3l9 9" /><path d="M9 21V12h6v9" />
                </svg>
                Về trang chủ
              </Link>
              <button
                onClick={() => window.history.back()}
                className="btn btn-ghost btn-lg"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" /><path d="M12 5l-7 7 7 7" />
                </svg>
                Quay lại
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
