import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { api, type Me } from "../lib/api";

import "../styles/landing.css";

export function meta() {
  return [
    { title: "Pinspire - Cảm hứng cho mỗi ngày" },
    { name: "description", content: "Tạo bảng cảm hứng, lưu ảnh đẹp, kết nối cộng đồng sáng tạo." },
  ];
}

export default function Landing() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<Me>("/auth/get-info"),
    retry: false,
  });

  const floatLayerRef = useRef<HTMLDivElement | null>(null);
  const row1Ref = useRef<HTMLDivElement | null>(null);
  const row2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      document.getElementById("heroHeadline")?.classList.add("in");
      document.querySelectorAll(".hero .reveal").forEach(el => el.classList.add("in"));
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          if (e.target.classList.contains("stats")) animateCounters();
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

    document.querySelectorAll(".reveal, .reveal-stagger").forEach(el => io.observe(el));

    function animateCounters() {
      document.querySelectorAll<HTMLElement>(".stat-num").forEach(el => {
        const target = parseInt(el.dataset.count || "0", 10);
        const duration = 1600;
        const start = performance.now();
        function tick(t: number) {
          const p = Math.min(1, (t - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.floor(target * eased);
          el.textContent = val + (target === 98 ? "%" : (target >= 100 ? "K+" : "+"));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }

    const layer = floatLayerRef.current;
    if (!layer) return;
    const pins = layer.querySelectorAll<HTMLElement>(".float-pin");
    let target = { x: 0, y: 0 };
    let current = { x: 0, y: 0 };
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      target.x = (e.clientX - cx) / cx;
      target.y = (e.clientY - cy) / cy;
    };
    window.addEventListener("mousemove", onMove);

    const loop = () => {
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;
      pins.forEach((p, i) => {
        const depth = 12 + (i % 3) * 10;
        (p.style as any).translate = `${-current.x * depth}px ${-current.y * depth}px`;
      });
      rafId = requestAnimationFrame(loop);
    };
    loop();

    const seeds = [1011, 1080, 1043, 1062, 1018, 1025, 1036, 1047, 1059, 1074, 1084, 1015, 1041, 1027, 1057, 1065, 1051, 1037, 1075, 1004, 1078, 1009];
    const heightClasses = ["", "tall", "short"];
    const tile = (seed: number, idx: number) => {
      const h = heightClasses[idx % heightClasses.length];
      return `<div class="m-tile ${h}"><img src="https://picsum.photos/seed/m2g${seed}/440/560" alt="" loading="lazy" /></div>`;
    };
    const fillRow = (rowEl: HTMLDivElement | null, arr: number[]) => {
      if (!rowEl) return;
      const tiles = arr.map(tile).join("");
      rowEl.innerHTML = tiles + tiles;
    };
    fillRow(row1Ref.current, seeds.slice(0, 11));
    fillRow(row2Ref.current, seeds.slice(11));

    const magneticBtns = document.querySelectorAll<HTMLElement>(".btn-accent, .btn-primary");
    const handlers: Array<[HTMLElement, (e: MouseEvent) => void, () => void]> = [];
    magneticBtns.forEach(btn => {
      const onBtnMove = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18 - 2}px)`;
      };
      const onBtnLeave = () => { btn.style.transform = ""; };
      btn.addEventListener("mousemove", onBtnMove);
      btn.addEventListener("mouseleave", onBtnLeave);
      handlers.push([btn, onBtnMove, onBtnLeave]);
    });

    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      io.disconnect();
      handlers.forEach(([btn, m, l]) => {
        btn.removeEventListener("mousemove", m);
        btn.removeEventListener("mouseleave", l);
      });
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="float-layer" ref={floatLayerRef}>
          <div className="float-pin p1"><img src="https://picsum.photos/seed/m2g1011/300/400" alt="" /></div>
          <div className="float-pin p2"><img src="https://picsum.photos/seed/m2g1080/300/400" alt="" /></div>
          <div className="float-pin p3"><img src="https://picsum.photos/seed/m2g1043/300/400" alt="" /></div>
          <div className="float-pin p4"><img src="https://picsum.photos/seed/m2g1062/300/400" alt="" /></div>
          <div className="float-pin p5"><img src="https://picsum.photos/seed/m2g1018/300/400" alt="" /></div>
          <div className="float-pin p6"><img src="https://picsum.photos/seed/m2g1025/300/400" alt="" /></div>
        </div>

        <div className="hero-eyebrow reveal">
          <span className="pulse-dot"></span>
          Phiên bản mới - Bộ sưu tập mùa hè 2026
        </div>

        <h1 className="headline" id="heroHeadline">
          <span className="word">Cảm hứng tinh tế cho mỗi </span>
          <span className="word italic gradient-text">khoảnh khắc đẹp</span>
        </h1>

        <p className="hero-sub reveal" style={{ transitionDelay: ".7s" }}>
          Tạo bảng cảm hứng cá nhân, lưu trữ những bức ảnh yêu thích và kết nối với cộng đồng sáng tạo -
          tất cả trong một không gian thiết kế tinh tế.
        </p>

        <div className="hero-cta reveal" style={{ transitionDelay: ".85s" }}>
          <Link className="btn btn-accent btn-lg" to="/signup">
            Bắt đầu miễn phí
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
          </Link>
          <Link className="btn btn-ghost btn-lg" to="/app">
            Xem ứng dụng
          </Link>
        </div>
      </section>

      <section className="section" id="features">
        <div className="section-head reveal">
          <div className="section-eyebrow">Tính năng</div>
          <h2>Mọi thứ bạn cần để lưu giữ <span className="italic gradient-text">cảm hứng</span ></h2>
          <p className="lead">Từ thu thập ảnh đẹp đến tạo bảng cảm hứng cá nhân - chúng tôi xây dựng từng chi tiết để trải nghiệm thật mượt mà.</p>
        </div>

        <div className="features reveal-stagger">
          {FEATURES.map((f, i) => (
            <article className="feature" key={i}>
              <div className="feature-icon" dangerouslySetInnerHTML={{ __html: f.icon }} />
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase" id="showcase">
        <div className="section-head reveal mb-12 px-6">
          <div className="section-eyebrow">Khám phá</div>
          <h2>Hàng nghìn Pin <span className="italic gradient-text">tuyệt đẹp</span> đang chờ.</h2>
          <p className="lead">Bộ sưu tập đa dạng từ nội thất, ẩm thực, du lịch đến nghệ thuật và nhiếp ảnh.</p>
        </div>

        <div className="relative">
          <div className="marquee-fade-l"></div>
          <div className="marquee-fade-r"></div>
          <div className="marquee marquee-row" ref={row1Ref}></div>
          <div className="marquee marquee-row reverse mt-4.5" ref={row2Ref}></div>
        </div>
      </section>

      <section className="section" id="community">
        <div className="stats reveal">
          <div className="stat">
            <div className="stat-num" data-count="850">0</div>
            <div className="stat-label">Pin được đăng tải</div>
          </div>
          <div className="stat">
            <div className="stat-num" data-count="120">0</div>
            <div className="stat-label">Bộ sưu tập (nghìn)</div>
          </div>
          <div className="stat">
            <div className="stat-num" data-count="65">0</div>
            <div className="stat-label">Quốc gia</div>
          </div>
          <div className="stat">
            <div className="stat-num" data-count="98">0</div>
            <div className="stat-label">Yêu thích (%)</div>
          </div>
        </div>
      </section>

      <section className="section" id="pricing">
        <div className="cta-block reveal">
          {me ? (
            <>
              <h2>Chào mừng trở lại, <span className="italic">{me.fullName || me.email}</span>!</h2>
              <p>Tiếp tục khám phá và lưu những hình ảnh cảm hứng của bạn.</p>
              <div className="flex gap-3 justify-center flex-wrap">
                <Link className="btn btn-accent btn-lg" to="/app">
                  Khám phá ảnh ngay
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                </Link>
                <Link className="btn btn-ghost btn-lg" to="/profile" style={{ background: "rgba(255,255,255,0.12)", borderColor: "rgba(255,255,255,0.25)", color: "white" }}>
                  Trang cá nhân
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2>Sẵn sàng <span className="italic">bắt đầu</span>?</h2>
              <p>Tạo tài khoản miễn phí trong 30 giây. Không cần thẻ tín dụng.</p>
              <div className="flex gap-3 justify-center flex-wrap">
                <Link className="btn btn-accent btn-lg" to="/signup">
                  Tạo tài khoản miễn phí
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                </Link>
                <Link className="btn btn-ghost btn-lg" to="/login" style={{ background: "rgba(255,255,255,0.12)", borderColor: "rgba(255,255,255,0.25)", color: "white" }}>
                  Đã có tài khoản
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Lên đầu trang"
        style={{
          opacity: showTop ? 1 : 0,
          transform: showTop ? "translateY(0) scale(1)" : "translateY(16px) scale(0.85)",
          pointerEvents: showTop ? "auto" : "none",
          transition: "opacity 0.3s ease, transform 0.3s ease",
        }}
        className="fixed bottom-8 right-8 z-50 w-11 h-11 rounded-full bg-accent text-white shadow-lg flex items-center justify-center hover:scale-110"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 15l-6-6-6 6"/>
        </svg>
      </button>
    </>
  );
}

const FEATURES = [
  {
    title: "Đăng ảnh nhanh chóng",
    desc: "Kéo & thả file, chọn danh mục và đăng Pin trong vòng 5 giây. Hỗ trợ JPG/PNG/WebP độ phân giải cao.",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
  },
  {
    title: "Bảng cảm hứng cá nhân",
    desc: "Tổ chức Pin yêu thích vào các bảng theo chủ đề. Sắp xếp, gắn thẻ và chia sẻ với bạn bè.",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  },
  {
    title: "Tìm kiếm thông minh",
    desc: "Tìm Pin theo từ khóa, màu sắc, phong cách hoặc tác giả. Gợi ý cá nhân hóa theo sở thích của bạn.",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
  },
  {
    title: "Cộng đồng sáng tạo",
    desc: "Theo dõi các nghệ sĩ, nhiếp ảnh gia và designer. Bình luận, follow và xây dựng network của riêng bạn.",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  },
  {
    title: "Giao diện kính tinh tế",
    desc: "Hiệu ứng glassmorphism cao cấp với bo tròn mềm mại - đẹp mắt trên mọi thiết bị.",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,
  },
  {
    title: "Masonry layout thông minh",
    desc: "Hiển thị ảnh ở mọi tỉ lệ một cách hài hòa. Tự động responsive từ 2 đến 5 cột.",
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`,
  },
];
