import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import "../styles/auth.css";
import { ApiError, api } from "../lib/api";

export function meta() {
  return [{ title: "Đăng ký - Pinspire" }];
}

const INTERESTS = [
  { tag: "Nội thất",   ic: "🛋️" },
  { tag: "Ẩm thực",    ic: "🍜" },
  { tag: "Du lịch",    ic: "✈️" },
  { tag: "Nhiếp ảnh",  ic: "📷" },
  { tag: "Thời trang", ic: "👗" },
  { tag: "Kiến trúc",  ic: "🏛️" },
  { tag: "Nghệ thuật", ic: "🎨" },
  { tag: "Workspace",  ic: "💻" },
  { tag: "Thủ công",   ic: "🧵" },
];

function scorePassword(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

const STRENGTH_LABELS = [
  "Sử dụng tối thiểu 8 ký tự, có chữ hoa, số và ký tự đặc biệt.",
  "Yếu - thêm chữ hoa và số.",
  "Trung bình - thêm ký tự đặc biệt.",
  "Khá - gần đạt mức mạnh.",
  "Mạnh - mật khẩu an toàn ✨",
];

export default function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const strength = scorePassword(password);
  const step1Valid =
    firstName.trim() && lastName.trim() && validEmail && password.length >= 6 && terms;
  const step2Valid = selected.size >= 3;

  useEffect(() => {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));

    const btns = document.querySelectorAll<HTMLButtonElement>(".btn-accent");
    const handlers: Array<[HTMLButtonElement, (e: MouseEvent) => void, () => void]> = [];
    btns.forEach(btn => {
      const onMove = (e: MouseEvent) => {
        if (btn.disabled) return;
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12 - 2}px)`;
      };
      const onLeave = () => { btn.style.transform = ""; };
      btn.addEventListener("mousemove", onMove);
      btn.addEventListener("mouseleave", onLeave);
      handlers.push([btn, onMove, onLeave]);
    });
    return () => handlers.forEach(([btn, m, l]) => {
      btn.removeEventListener("mousemove", m);
      btn.removeEventListener("mouseleave", l);
    });
  }, [step]);

  const toggleInterest = (tag: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const goStep = (n: number) => {
    setStep(n);
    setTimeout(() => {
      document.querySelector(".auth-card")?.scrollIntoView?.({ block: "start", behavior: "smooth" });
    }, 50);
  };

  const onFinish = async () => {
    setError("");
    setSubmitting(true);
    try {
      await api.post("/auth/register", {
        email,
        password,
        fullName: `${firstName} ${lastName}`.trim(),
        age: 0,
        gender: "",
        address: "",
      });
      goStep(3);
      setTimeout(confetti, 200);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? Array.isArray(err.payload?.message)
            ? err.payload.message.join(", ")
            : err.payload?.message || "Đăng ký thất bại"
          : "Không kết nối được máy chủ";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="aside-collage" aria-hidden="true">
          <div className="tile t1"><img src="https://picsum.photos/seed/m2g1018/300/400" alt="" /></div>
          <div className="tile t2"><img src="https://picsum.photos/seed/m2g1062/300/400" alt="" /></div>
          <div className="tile t3"><img src="https://picsum.photos/seed/m2g1080/300/400" alt="" /></div>
        </div>

        <div className="aside-inner">
          <Link className="aside-brand no-underline" to="/">
            <div className="brand-logo">P</div>
            <span>Pin<em>spire</em></span>
          </Link>

          <blockquote className="aside-quote reveal">
            Bắt đầu hành trình <span className="italic">cảm hứng</span> của bạn - miễn phí, không giới hạn.
          </blockquote>

          <div className="aside-cite reveal" style={{ transitionDelay: ".15s" }}>
            <div className="av" style={{ background: "linear-gradient(135deg, #a5d6ad, #3d8a52)" }}>PT</div>
            <div>
              <div className="name">Hơn 850K+ người dùng</div>
              <div>đang sáng tạo cùng Pinspire</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-top">
            <Link className="tiny" to="/">← Về trang chủ</Link>
            <Link className="tiny" to="/login">
              Đã có tài khoản? <span className="text-accent-deep">Đăng nhập</span>
            </Link>
          </div>

          <div className="stepper" aria-hidden="true">
            <div className={`step-dot ${step === 1 ? "active" : ""} ${step > 1 ? "done" : ""}`}></div>
            <div className={`step-dot ${step === 2 ? "active" : ""} ${step > 2 ? "done" : ""}`}></div>
            <div className={`step-dot ${step === 3 ? "active" : ""}`}></div>
          </div>

          {step === 1 && (
            <section className="step-pane show">
              <h1>Tạo tài khoản <span className="italic gradient-text">mới</span>.</h1>
              <p className="lead">Bước 1 / 3 · Thông tin cơ bản</p>

              <div className="row-2">
                <div className="field">
                  <input type="text" id="firstName" placeholder=" " autoComplete="given-name" required
                    value={firstName} onChange={e => setFirstName(e.target.value)} />
                  <label htmlFor="firstName">Họ</label>
                </div>
                <div className="field">
                  <input type="text" id="lastName" placeholder=" " autoComplete="family-name" required
                    value={lastName} onChange={e => setLastName(e.target.value)} />
                  <label htmlFor="lastName">Tên</label>
                </div>
              </div>

              <div className="field">
                <input type="email" id="email" placeholder=" " autoComplete="email" required
                  value={email} onChange={e => setEmail(e.target.value)} />
                <label htmlFor="email">Email</label>
              </div>

              <div className="field">
                <input
                  type={showPwd ? "text" : "password"}
                  id="password"
                  placeholder=" "
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <label htmlFor="password">Mật khẩu</label>
                <button type="button" className="toggle-eye" onClick={() => setShowPwd(s => !s)} aria-label="Hiện mật khẩu">
                  {showPwd ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" y1="2" x2="22" y2="22" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <div className={`strength s${strength}`}><span></span><span></span><span></span><span></span></div>
              <div className="strength-text">{STRENGTH_LABELS[strength]}</div>

              <label className="checkbox mb-5.5">
                <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
                <span className="text-[13.5px] leading-[1.4]">
                  Tôi đồng ý với <a href="#" className="text-accent-deep font-bold">Điều khoản</a> và <a href="#" className="text-accent-deep font-bold">Chính sách bảo mật</a>.
                </span>
              </label>

              <button
                className="btn btn-accent btn-submit"
                disabled={!step1Valid}
                onClick={() => goStep(2)}
              >
                <span>Tiếp tục</span>
                <Arrow />
              </button>

              <div className="divider">Hoặc</div>
              <div className="oauth">
                <button type="button"><GoogleIcon /> Google</button>
                <button type="button"><AppleIcon /> Apple</button>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="step-pane show">
              <h1>Bạn thích <span className="italic gradient-text">điều gì</span>?</h1>
              <p className="lead">Bước 2 / 3 · Chọn ít nhất 3 chủ đề để cá nhân hóa nguồn cấp.</p>

              <div className="interest-grid">
                {INTERESTS.map(({ tag, ic }) => (
                  <button
                    key={tag}
                    type="button"
                    className={`interest-chip ${selected.has(tag) ? "on" : ""}`}
                    onClick={() => toggleInterest(tag)}
                  >
                    <span className="ic">{ic}</span>
                    {tag}
                  </button>
                ))}
              </div>

              <div className="strength-text mb-5">
                Đã chọn {selected.size} / tối thiểu 3.
              </div>

              {error && (
                <div className="text-accent-deep text-sm font-semibold mb-3">{error}</div>
              )}

              <div className="nav-row">
                <button className="btn btn-ghost" onClick={() => goStep(1)} disabled={submitting}>Quay lại</button>
                <button className="btn btn-accent" disabled={!step2Valid || submitting} onClick={onFinish}>
                  <span>{submitting ? "Đang tạo tài khoản…" : "Hoàn tất"}</span>
                  <Arrow />
                </button>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="step-pane show">
              <div className="done-card">
                <div className="done-icon">
                  <svg viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="12,26 22,36 38,16"/>
                  </svg>
                </div>
                <h1 className="mb-2.5">
                  Chào mừng đến <span className="italic gradient-text">Pinspire</span>!
                </h1>
                <p className="lead mb-7">
                  Tài khoản của bạn đã sẵn sàng. Bắt đầu khám phá hàng nghìn cảm hứng đang chờ.
                </p>
                <div className="nav-row max-w-85 mx-auto">
                  <Link className="btn btn-accent no-underline" to="/app">
                    Bắt đầu khám phá
                    <Arrow />
                  </Link>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function confetti() {
  const colors = ["#ff4f9a", "#b815a0", "#6f1bb8", "#3a5dba", "#ffc48a", "#10b981"];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement("div");
    c.style.cssText = `
      position: fixed;
      left: 50%; top: 30%;
      width: 10px; height: 14px;
      background: ${colors[i % colors.length]};
      border-radius: 2px;
      pointer-events: none;
      z-index: 1000;
      transform: translate(-50%, -50%);
    `;
    document.body.appendChild(c);
    const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.4;
    const vel = 280 + Math.random() * 280;
    const tx = Math.cos(angle) * vel;
    const ty = Math.sin(angle) * vel - 80;
    const rot = (Math.random() - 0.5) * 720;
    c.animate(
      [
        { transform: `translate(-50%, -50%) translate(0, 0) rotate(0deg)`, opacity: 1 },
        { transform: `translate(-50%, -50%) translate(${tx}px, ${ty + 400}px) rotate(${rot}deg)`, opacity: 0 }
      ],
      { duration: 1400 + Math.random() * 400, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" }
    );
    setTimeout(() => c.remove(), 2000);
  }
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 5l7 7-7 7"/>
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
