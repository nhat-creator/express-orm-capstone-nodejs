import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Masonry } from "masonic";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  X,
  Folder,
  ChevronDown,
  Share2,
  Download,
  MoreHorizontal,
  Loader2,
  Bookmark,
  Send,
} from "lucide-react";

import "../styles/app.css";
import { ApiError, api, type ImageDto, type CommentDto, type Me } from "../lib/api";
import { avatarFor } from "../data/pins";
import { FollowButton } from "../components/follow-button";

export function meta() {
  return [{ title: "Bảng của tôi - Pinspire" }];
}

export default function BoardPage() {
  const navigate = useNavigate();
  const [openImage, setOpenImage] = useState<ImageDto | null>(null);
  const [toast, setToast] = useState("");

  const { isError: authFailed } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<Me>("/auth/get-info"),
  });

  useEffect(() => {
    if (authFailed) navigate("/login");
  }, [authFailed, navigate]);

  const { data: images = [], isLoading } = useQuery({
    queryKey: ["saved-images"],
    queryFn: () => api.get<ImageDto[]>("/saved-image"),
    select: data => (Array.isArray(data) ? data : []),
  });

  return (
    <>
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center gap-3">
          <Bookmark size={28} className="text-accent" fill="currentColor" />
          <div>
            <h1 className="text-2xl font-bold text-ink m-0">Bảng của tôi</h1>
            <p className="text-ink-muted text-sm m-0">{images.length} ảnh đã lưu</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20 text-ink-muted">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-24 px-6 text-ink-muted">
          <Bookmark size={52} className="mx-auto mb-4 text-ink-muted" />
          <div className="text-lg font-semibold text-ink">Chưa có ảnh nào được lưu</div>
          <div className="mt-1 text-sm">Nhấn "Lưu" trên bất kỳ ảnh nào để thêm vào bảng.</div>
          <Link to="/app" className="nav-btn primary inline-flex mt-6 no-underline">
            Khám phá ảnh
          </Link>
        </div>
      ) : (
        <div className="px-6 pb-20">
          <Masonry<ImageDto>
            key={images.length}
            items={images}
            columnGutter={18}
            columnWidth={240}
            overscanBy={5}
            render={({ data, width }) => (
              <BoardPinCard pin={data} width={width} onOpen={setOpenImage} />
            )}
          />
        </div>
      )}

      {openImage && (
        <PinDetail
          image={openImage}
          onClose={() => setOpenImage(null)}
          onNotify={setToast}
        />
      )}
      {toast && <Toast msg={toast} onDone={() => setToast("")} />}
    </>
  );
}

function BoardPinCard({
  pin,
  width,
  onOpen,
}: {
  pin: ImageDto;
  width: number;
  onOpen: (p: ImageDto) => void;
}) {
  const queryClient = useQueryClient();

  const { mutate: unsave } = useMutation({
    mutationFn: () => api.post("/saved-image", { imageId: pin.id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-images"] }),
  });

  return (
    <div className="pin" onClick={() => onOpen(pin)} style={{ width }}>
      <img src={pin.url} alt={pin.imageName} loading="lazy" />
      <div className="pin-overlay" />
      <div className="pin-actions">
        <button className="pin-board-pill" onClick={e => e.stopPropagation()} title="Chọn bảng">
          <Folder size={14} />
          Bảng của tôi
          <ChevronDown size={14} />
        </button>
        <button
          className="save-btn saved"
          onClick={e => { e.stopPropagation(); unsave(); }}
          title="Bỏ lưu"
        >
          Đã lưu
        </button>
      </div>
      <div className="pin-foot">
        <div />
        <div className="flex gap-1.5">
          <button className="icon-btn-circle" onClick={e => e.stopPropagation()} title="Chia sẻ">
            <Share2 size={16} />
          </button>
          <button className="icon-btn-circle" onClick={e => e.stopPropagation()} title="Tải xuống">
            <Download size={16} />
          </button>
          <button className="icon-btn-circle" onClick={e => e.stopPropagation()} title="Tùy chọn">
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

function PinDetail({
  image,
  onClose,
  onNotify,
}: {
  image: ImageDto;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");

  const author = image.Users?.fullName || image.Users?.email || "Người dùng";
  const av = avatarFor(author);

  const { data: comments = [] } = useQuery({
    queryKey: ["comments", image.id],
    queryFn: () => api.get<CommentDto[]>(`/comments?imageId=${image.id}`),
    select: data => (Array.isArray(data) ? data : []),
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { mutate: postComment, isPending: posting } = useMutation({
    mutationFn: (content: string) =>
      api.post<CommentDto>("/comments", { imageId: image.id, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", image.id] });
      setDraft("");
    },
    onError: err => {
      onNotify(err instanceof ApiError ? err.message : "Gửi bình luận thất bại");
    },
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || posting) return;
    postComment(content);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>
        <div className="pin-detail">
          <div className="pin-detail-img">
            <img src={image.url} alt={image.imageName} />
          </div>
          <div className="pin-detail-side">
            <div className="row">
              <div className="flex gap-1">
                <button className="icon-btn-circle" title="Chia sẻ"><Share2 size={18} /></button>
                <button className="icon-btn-circle" title="Tải xuống"><Download size={18} /></button>
                <button className="icon-btn-circle" title="Tùy chọn"><MoreHorizontal size={18} /></button>
              </div>
            </div>
            <div>
              <h2>{image.imageName}</h2>
              <div className="text-ink-muted text-[13px] mt-2">{comments.length} bình luận</div>
            </div>
            {image.description && <p>{image.description}</p>}
            <div className="author-card">
              <div
                className="av grid place-items-center text-white font-bold text-base"
                style={{ background: av.gradient }}
              >
                {av.initials}
              </div>
              <div className="info">
                <div className="n">{author}</div>
                <div className="f">{image.Users?.email}</div>
              </div>
              <FollowButton followingId={image.userId} />
            </div>
            <div className="comments">
              <h4>Bình luận · {comments.length}</h4>
              {comments.map(c => {
                const name = c.Users?.fullName || c.Users?.email || "Người dùng";
                const a = avatarFor(name);
                return (
                  <div className="comment" key={c.id}>
                    <div
                      className="av grid place-items-center text-white font-bold text-xs"
                      style={{ background: a.gradient }}
                    >
                      {a.initials}
                    </div>
                    <div className="body">
                      <strong>{name}</strong>
                      {c.content}
                      <div className="t">
                        {c.createdAt ? new Date(c.createdAt).toLocaleString("vi-VN") : ""}
                      </div>
                    </div>
                  </div>
                );
              })}
              {comments.length === 0 && (
                <div className="text-ink-muted text-sm">Chưa có bình luận nào.</div>
              )}
            </div>
            <form className="comment-input" onSubmit={onSubmit}>
              <input
                placeholder="Thêm bình luận…"
                value={draft}
                onChange={e => setDraft(e.target.value)}
                disabled={posting}
              />
              <button type="submit" aria-label="Gửi" disabled={posting || !draft.trim()}>
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [msg, onDone]);
  return (
    <div className="toast">
      <span className="dot" />
      {msg}
    </div>
  );
}