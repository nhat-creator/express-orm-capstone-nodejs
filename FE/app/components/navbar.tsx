import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ImageIcon,
  MessageCircle,
  Plus,
  Folder,
  Search,
  X,
  LogOut,
  UserCircle,
  Mail,
  Cake,
  Users,
  MapPin,
  Pencil,
  Images,
} from "lucide-react";

import { api, type Me, type ImageDto } from "../lib/api";
import "../styles/app.css";

export interface NavbarProps {
  search?: string;
  setSearch?: (s: string) => void;
  onUpload?: () => void;
}

export function Navbar({
  search: externalSearch,
  setSearch: externalSetSearch,
  onUpload,
}: NavbarProps) {
  const { pathname } = useLocation();
  const activeNav = pathname.startsWith("/board") ? "board" : "discover";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dropdown, setDropdown] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [internalSearch, setInternalSearch] = useState("");
  const avatarRef = useRef<HTMLDivElement>(null);

  const isControlled = externalSearch !== undefined && externalSetSearch !== undefined;
  const search = isControlled ? externalSearch! : internalSearch;
  const setSearch = isControlled ? externalSetSearch! : setInternalSearch;

  const { data: me, isError: authFailed, isLoading } = useQuery<Me>({
    queryKey: ["me"],
    queryFn: () => api.get<Me>("/auth/get-info"),
    retry: false,
    staleTime: 60_000,
  });

  const { data: savedImages = [] } = useQuery<ImageDto[]>({
    queryKey: ["saved-images"],
    queryFn: () => api.get<ImageDto[]>("/saved-image"),
    enabled: !!me,
    select: data => (Array.isArray(data) ? data : []),
  });

  const { data: myImages = [] } = useQuery<ImageDto[]>({
    queryKey: ["my-images", me?.id],
    queryFn: () => api.get<ImageDto[]>(`/images?userId=${me!.id}`),
    enabled: !!me?.id,
    select: data => (Array.isArray(data) ? data : []),
  });

  const notifCount = savedImages.length + myImages.length;

  const { mutate: logout } = useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSettled: () => {
      queryClient.clear();
      navigate("/login");
    },
  });

  useEffect(() => {
    if (!dropdown) return;
    const handler = (e: MouseEvent) => {
      if (!avatarRef.current?.contains(e.target as Node)) setDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [dropdown]);

  const initials =
    me?.fullName
      ?.split(" ")
      .map(s => s[0])
      .slice(-2)
      .join("")
      .toUpperCase() ||
    me?.email?.[0]?.toUpperCase() ||
    "?";

  /* ── Loading: skeleton nhỏ gọn ── */
  if (isLoading) {
    return (
      <header className="header glass">
        <Link to="/" className="brand no-underline text-inherit">
          <div className="brand-logo">P</div>
          <span>Pin<em>spire</em></span>
        </Link>
      </header>
    );
  }

  /* ── Chưa đăng nhập ── */
  if (authFailed || !me) {
    return (
      <header className="header glass">
        <Link to="/" className="brand no-underline text-inherit">
          <div className="brand-logo">P</div>
          <span>Pin<em>spire</em></span>
        </Link>
        <nav style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: 20, flex: 1 }}>
          <a className="nav-btn no-underline" href="#features">Tính năng</a>
          <a className="nav-btn no-underline" href="#showcase">Khám phá</a>
          <a className="nav-btn no-underline" href="#community">Cộng đồng</a>
          <a className="nav-btn no-underline" href="#pricing">Bảng giá</a>
        </nav>
        <Link className="btn btn-ghost h-10! px-4.5!" to="/login">Đăng nhập</Link>
        <Link className="btn btn-primary h-10! px-4.5!" to="/signup">Đăng ký</Link>
      </header>
    );
  }

  /* ── Đã đăng nhập ── */
  const handleUpload = onUpload ?? (() => navigate("/app"));

  return (
    <>
      <header className="header glass">
        <Link to="/" className="brand no-underline text-inherit">
          <div className="brand-logo">P</div>
          <span>Pin<em>spire</em></span>
        </Link>

        <nav className="flex gap-1">
          <Link
            to="/app"
            className={`nav-btn no-underline ${activeNav === "discover" ? "primary" : ""}`}
          >
            Khám phá
          </Link>
          {activeNav === "board" && (
            <Link to="/board" className="nav-btn primary no-underline">
              Bảng của tôi
            </Link>
          )}
        </nav>

        <div className="search-wrap">
          <Search size={18} className="text-ink-muted" />
          <input
            type="text"
            placeholder="Tìm cảm hứng - tên ảnh, mô tả…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !isControlled && search.trim())
                navigate(`/app?q=${encodeURIComponent(search.trim())}`);
            }}
          />
          {search && (
            <button
              className="nav-btn icon h-8! w-8!"
              onClick={() => setSearch("")}
              aria-label="Xóa"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div style={{ position: "relative", display: "inline-flex" }}>
          <button className="nav-btn icon" aria-label="Thông báo" title="Thông báo">
            <ImageIcon size={20} />
          </button>
          {notifCount > 0 && (
            <span className="notif-badge">{notifCount > 99 ? "99+" : notifCount}</span>
          )}
        </div>

        <div className="avatar-wrap" ref={avatarRef}>
          <div
            className="avatar"
            title={me.email}
            onClick={() => setDropdown(d => !d)}
          >
            {initials}
          </div>
          {dropdown && (
            <div className="avatar-dropdown">
              <button
                onClick={() => {
                  setDropdown(false);
                  setShowProfile(true);
                }}
              >
                <UserCircle size={16} />
                Thông tin tài khoản
              </button>
              <Link
                to="/my-images"
                className="avatar-dropdown-link"
                onClick={() => setDropdown(false)}
              >
                <Images size={16} />
                Quản lý ảnh
              </Link>
              <Link
                to="/board"
                className="avatar-dropdown-link"
                onClick={() => setDropdown(false)}
              >
                <Folder size={16} />
                Ảnh đã lưu
              </Link>
              <div className="dd-divider" />
              <button
                className="dd-logout"
                onClick={() => {
                  setDropdown(false);
                  logout();
                }}
              >
                <LogOut size={16} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </header>

      {showProfile && (
        <ProfileModal me={me} onClose={() => setShowProfile(false)} />
      )}
    </>
  );
}

function ProfileModal({ me, onClose }: { me: Me; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    fullName: me.fullName ?? "",
    age: me.age?.toString() ?? "",
    gender: me.gender ?? "",
    address: me.address ?? "",
  });

  const updateMutation = useMutation({
    mutationFn: (data: Record<string, any>) => api.put<Me>("/auth/update-profile", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setIsEditing(false);
    },
  });

  const initials =
    me.fullName?.split(" ").map(s => s[0]).slice(-2).join("").toUpperCase() ||
    me.email[0].toUpperCase();

  const genderLabel: Record<string, string> = { male: "Nam", female: "Nữ", other: "Khác" };

  const handleToggleEdit = () => {
    if (isEditing) {
      setDraft({
        fullName: me.fullName ?? "",
        age: me.age?.toString() ?? "",
        gender: me.gender ?? "",
        address: me.address ?? "",
      });
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };

  const handleSave = () => {
    const payload: Record<string, any> = {};
    if (draft.fullName.trim()) payload.fullName = draft.fullName.trim();
    if (draft.age) payload.age = Number(draft.age);
    if (draft.gender) payload.gender = draft.gender;
    if (draft.address.trim()) payload.address = draft.address.trim();
    updateMutation.mutate(payload);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="profile-modal" onClick={e => e.stopPropagation()}>
        <div className="profile-banner" />

        <button className="modal-close profile-close" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>

        <div className="profile-av">{initials}</div>

        {/* Name + edit */}
        <div className="profile-name-row">
          {isEditing ? (
            <input
              className="profile-name-input"
              value={draft.fullName}
              onChange={e => setDraft(d => ({ ...d, fullName: e.target.value }))}
              placeholder="Nhập tên"
            />
          ) : (
            <h2 className="profile-name">{me.fullName || "Chưa cập nhật tên"}</h2>
          )}
          <button
            className={`profile-edit-btn${isEditing ? " profile-edit-btn--active" : ""}`}
            title={isEditing ? "Hủy chỉnh sửa" : "Chỉnh sửa"}
            onClick={handleToggleEdit}
          >
            <Pencil size={13} />
          </button>
        </div>

        {/* Fields */}
        <div className="profile-fields">
          {/* Email — always read-only */}
          <div className={`profile-field${me.email ? "" : " pf-empty"}`}>
            <span className="pf-icon"><Mail size={14} /></span>
            <span className="pf-label">Email</span>
            <span className="pf-val">{me.email ?? "Chưa cập nhật"}</span>
          </div>

          {/* Tuổi */}
          <div className={`profile-field${!isEditing && !me.age ? " pf-empty" : ""}`}>
            <span className="pf-icon"><Cake size={14} /></span>
            <span className="pf-label">Tuổi</span>
            {isEditing ? (
              <input
                className="pf-input"
                type="number"
                min={1}
                max={120}
                value={draft.age}
                onChange={e => setDraft(d => ({ ...d, age: e.target.value }))}
                placeholder="Nhập tuổi"
              />
            ) : (
              <span className="pf-val">{me.age ? `${me.age} tuổi` : "Chưa cập nhật"}</span>
            )}
          </div>

          {/* Giới tính */}
          <div className={`profile-field${!isEditing && !me.gender ? " pf-empty" : ""}`}>
            <span className="pf-icon"><Users size={14} /></span>
            <span className="pf-label">Giới tính</span>
            {isEditing ? (
              <select
                className="pf-select"
                value={draft.gender}
                onChange={e => setDraft(d => ({ ...d, gender: e.target.value }))}
              >
                <option value="">-- Chọn --</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            ) : (
              <span className="pf-val">
                {me.gender ? (genderLabel[me.gender] ?? me.gender) : "Chưa cập nhật"}
              </span>
            )}
          </div>

          {/* Địa chỉ */}
          <div className={`profile-field${!isEditing && !me.address ? " pf-empty" : ""}`}>
            <span className="pf-icon"><MapPin size={14} /></span>
            <span className="pf-label">Địa chỉ</span>
            {isEditing ? (
              <input
                className="pf-input"
                value={draft.address}
                onChange={e => setDraft(d => ({ ...d, address: e.target.value }))}
                placeholder="Nhập địa chỉ"
              />
            ) : (
              <span className="pf-val">{me.address || "Chưa cập nhật"}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="profile-actions">
          {isEditing ? (
            <div className="profile-edit-actions">
              <button className="btn btn-ghost" onClick={handleToggleEdit}>
                Hủy
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          ) : (
            <button className="btn btn-primary w-full!" onClick={onClose}>
              Xong
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
