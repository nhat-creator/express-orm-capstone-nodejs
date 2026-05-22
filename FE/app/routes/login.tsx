import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";

import "../styles/auth.css";
import { ApiError, api } from "../lib/api";

export function meta() {
  return [{ title: "Đăng nhập - Pinspire" }];
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const submitRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.querySelectorAll(".reveal, .reveal-stagger").forEach(el => el.classList.add("in"));

    const sub = submitRef.current;
    if (!sub) return;
    const onMove = (e: MouseEvent) => {
      if (sub.disabled) return;
      const r = sub.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      sub.style.transform = `translate(${x * 0.12}px, ${y * 0.12 - 2}px)`;
    };
    const onLeave = () => { sub.style.transform = ""; };
    sub.addEventListener("mousemove", onMove);
    sub.addEventListener("mouseleave", onLeave);
    return () => {
      sub.removeEventListener("mousemove", onMove);
      sub.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      await api.post("/auth/login", { email, password });
      setSuccess(true);
      setTimeout(() => navigate("/app"), 500);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? Array.isArray(err.payload?.message)
            ? err.payload.message.join(", ")
            : err.payload?.message || "Đăng nhập thất bại"
          : "Không kết nối được máy chủ";
      setError(msg);
      setPending(false);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="aside-collage" aria-hidden="true">
          <div className="tile t1"><img src="https://picsum.photos/seed/m2g1011/300/400" alt="" /></div>
          <div className="tile t2"><img src="https://picsum.photos/seed/m2g1043/300/400" alt="" /></div>
          <div className="tile t3"><img src="https://picsum.photos/seed/m2g1025/300/400" alt="" /></div>
        </div>

        <div className="aside-inner">
          <Link className="aside-brand no-underline" to="/">
            <div className="brand-logo">P</div>
            <span>Pin<em>spire</em></span>
          </Link>

          <blockquote className="aside-quote reveal">
            “Mỗi bức ảnh là một <span className="italic">khoảnh khắc</span> - và Pinspire là nơi tôi giữ chúng lại.”
          </blockquote>

          <div className="aside-cite reveal" style={{ transitionDelay: ".15s" }}>
            <div className="av">MN</div>
            <div>
              <div className="name">Mai Nguyễn</div>
              <div>Nhiếp ảnh gia · Đà Lạt</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-top">
            <Link className="tiny" to="/">← Về trang chủ</Link>
            <Link className="tiny" to="/signup">
              Chưa có tài khoản? <span className="text-accent-deep">Đăng ký</span>
            </Link>
          </div>

          <div className="reveal in">
            <h1>Chào mừng <span className="italic gradient-text">trở lại</span>.</h1>
            <p className="lead">Đăng nhập để tiếp tục khám phá cảm hứng của bạn.</p>
          </div>

          <form onSubmit={onSubmit} className="reveal-stagger in" noValidate>
            <div className="field">
              <input
                type="email"
                id="email"
                name="email"
                placeholder=" "
                autoComplete="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <label htmlFor="email">Email</label>
            </div>

            <div className="field">
              <input
                type={showPwd ? "text" : "password"}
                id="password"
                name="password"
                placeholder=" "
                autoComplete="current-password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <label htmlFor="password">Mật khẩu</label>
              <button type="button" className="toggle-eye" onClick={() => setShowPwd(s => !s)} aria-label="Hiện mật khẩu">
                <EyeIcon open={showPwd} />
              </button>
            </div>

            <div className="check-row">
              <label className="checkbox">
                <input type="checkbox" />
                Ghi nhớ đăng nhập
              </label>
              <a className="tiny text-accent-deep" href="#">Quên mật khẩu?</a>
            </div>

            {error && (
              <div className="text-accent-deep text-sm font-semibold mb-3">{error}</div>
            )}

            <button
              ref={submitRef}
              type="submit"
              className="btn btn-accent btn-submit"
              disabled={pending}
              style={pending ? { opacity: 0.85 } : undefined}
            >
              <span className="btn-label">
                {success ? "✓ Thành công - chuyển hướng…" : pending ? "Đang đăng nhập…" : "Đăng nhập"}
              </span>
            </button>

            <div className="divider">Hoặc tiếp tục với</div>

            <div className="oauth">
              <button type="button">
                <GoogleIcon /> Google
              </button>
              <button type="button">
                <AppleIcon /> Apple
              </button>
            </div>

            <div className="swap-line">
              Chưa có tài khoản? <Link to="/signup">Đăng ký miễn phí →</Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
        <line x1="2" y1="2" x2="22" y2="22" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#000">
      <path d="M19 12.5c0-2.6 2.1-3.8 2.2-3.9-1.2-1.7-3-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.4 7.6 1.3 10.1.8 1.2 1.8 2.5 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.3.8c1.4 0 2.2-1.2 3-2.4.9-1.4 1.3-2.8 1.3-2.9-.1-.1-2.6-1-2.6-3.9zM16.5 4.7c.7-.8 1.1-2 1-3.1-.9.1-2.1.6-2.8 1.4-.6.7-1.2 1.9-1.1 3 1 .1 2.1-.5 2.9-1.3z" />
    </svg>
  );
}
