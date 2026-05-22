import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Masonry } from "masonic";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  X,
  Share2,
  Download,
  Loader2,
  Trash2,
  Send,
  ImageOff,
  Images,
} from "lucide-react";

import "../styles/app.css";
import { ApiError, api, type ImageDto, type CommentDto, type Me } from "../lib/api";
import { avatarFor } from "../data/pins";
import { ConfirmModal } from "../components/confirm-modal";

export function meta() {
  return [{ title: "Quản lý ảnh - Pinspire" }];
}

export default function MyImagesPage() {
  const navigate = useNavigate();
  const [openImage, setOpenImage] = useState<ImageDto | null>(null);
  const [toast, setToast] = useState("");

  const { data: me, isError: authFailed } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<Me>("/auth/get-info"),
    retry: false,
  });

  useEffect(() => {
    if (authFailed) navigate("/login");
  }, [authFailed, navigate]);

  const { data: myImages = [], isLoading } = useQuery({
    queryKey: ["my-images", me?.id],
    queryFn: () => api.get<ImageDto[]>(`/images?userId=${me!.id}`),
    enabled: !!me?.id,
    select: data => (Array.isArray(data) ? data : []),
  });

  const { data: savedImages = [] } = useQuery({
    queryKey: ["saved-images"],
    queryFn: () => api.get<ImageDto[]>("/saved-image"),
    select: data => (Array.isArray(data) ? data : []),
  });

  const savedIds = useMemo(() => new Set(savedImages.map(img => img.id)), [savedImages]);

  const renderCard = useCallback(
    ({ data, width }: { data: ImageDto; width: number }) => (
      <MyImageCard
        pin={data}
        width={width}
        isSaved={savedIds.has(data.id)}
        onOpen={setOpenImage}
        onNotify={setToast}
      />
    ),
    [savedIds, setOpenImage, setToast],
  );

  return (
    <>
      {isLoading ? (
        <div className="flex justify-center py-20 text-ink-muted">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : myImages.length === 0 ? (
        <div className="text-center py-24 px-6 text-ink-muted">
          <ImageOff size={52} className="mx-auto mb-4 text-ink-muted" />
          <div className="text-lg font-semibold text-ink">Bạn chưa tạo ảnh nào</div>
          <div className="mt-1 text-sm">Hãy đăng ảnh đầu tiên của bạn để bắt đầu.</div>
          <Link to="/app" className="nav-btn primary inline-flex mt-6 no-underline">
            Đăng ảnh ngay
          </Link>
        </div>
      ) : (
        <div className="px-6 pb-20">
          <div className="flex items-center gap-3 pt-6 pb-3">
            <Images size={28} className="text-accent" />
            <div>
              <h1 className="text-2xl font-bold text-ink m-0">Ảnh của tôi</h1>
              <p className="text-ink-muted text-sm m-0">{myImages.length} ảnh đã tạo</p>
            </div>
          </div>
          <Masonry<ImageDto>
            key={myImages.length}
            items={myImages}
            columnGutter={18}
            columnWidth={240}
            overscanBy={5}
            render={renderCard}
          />
        </div>
      )}

      {openImage && (
        <PinDetail
          image={openImage}
          isSaved={savedIds.has(openImage.id)}
          onClose={() => setOpenImage(null)}
          onNotify={setToast}
        />
      )}
      {toast && <Toast msg={toast} onDone={() => setToast("")} />}
    </>
  );
}

function MyImageCard({
  pin,
  width,
  isSaved,
  onOpen,
  onNotify,
}: {
  pin: ImageDto;
  width: number;
  isSaved: boolean;
  onOpen: (p: ImageDto) => void;
  onNotify: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { mutate: toggleSave, isPending: saving } = useMutation({
    mutationFn: () => api.post("/saved-image", { imageId: pin.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-images"] });
      onNotify(isSaved ? "Đã bỏ lưu ảnh" : "Đã lưu ảnh");
    },
    onError: () => onNotify("Thao tác thất bại"),
  });

  const { mutate: deleteImage, isPending: deleting } = useMutation({
    mutationFn: () => api.delete(`/images/${pin.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-images"] });
      queryClient.invalidateQueries({ queryKey: ["saved-images"] });
      onNotify("Đã xóa ảnh");
    },
    onError: err => onNotify(err instanceof ApiError ? err.message : "Xóa ảnh thất bại"),
  });

  return (
    <>
      <div className="pin" onClick={() => onOpen(pin)} style={{ width }}>
        <img src={pin.url} alt={pin.imageName} loading="lazy" />
        <div className="pin-overlay" />
        <div className="pin-actions">
          <button
            className={`save-btn ${isSaved ? "saved" : ""}`}
            onClick={e => { e.stopPropagation(); if (!saving) toggleSave(); }}
            title={isSaved ? "Bỏ lưu" : "Lưu"}
            disabled={saving}
          >
            {isSaved ? "Đã lưu" : "Lưu"}
          </button>
          <button
            className="pin-delete-btn"
            onClick={e => { e.stopPropagation(); setConfirmDelete(true); }}
            title="Xóa ảnh"
            disabled={deleting}
          >
            <Trash2 size={14} />
          </button>
        </div>
        <div className="pin-foot">
          <div className="pin-title">{pin.title || "Ảnh chưa đặt tên"}</div>
          <div className="flex gap-1.5">
            <button className="icon-btn-circle" onClick={e => e.stopPropagation()} title="Chia sẻ">
              <Share2 size={16} />
            </button>
            <button className="icon-btn-circle" onClick={e => e.stopPropagation()} title="Tải xuống">
              <Download size={16} />
            </button>
          </div>
        </div>
      </div>

      {confirmDelete && (
        <ConfirmModal
          title="Xóa ảnh"
          message="Bạn có đồng ý xóa ảnh này không? Hành động này không thể hoàn tác."
          confirmLabel="Xóa"
          danger
          onConfirm={() => { setConfirmDelete(false); deleteImage(); }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  );
}

function PinDetail({
  image,
  isSaved,
  onClose,
  onNotify,
}: {
  image: ImageDto;
  isSaved: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const author = image.Users?.fullName || image.Users?.email || "Người dùng";
  const av = avatarFor(author);

  const { data: comments = [] } = useQuery({
    queryKey: ["comments", image.id],
    queryFn: () => api.get<CommentDto[]>(`/comments?imageId=${image.id}`),
    select: data => (Array.isArray(data) ? data : []),
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirmDelete) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, confirmDelete]);

  const { mutate: toggleSave, isPending: saving } = useMutation({
    mutationFn: () => api.post("/saved-image", { imageId: image.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-images"] });
      onNotify(isSaved ? "Đã bỏ lưu ảnh" : "Đã lưu ảnh");
    },
  });

  const { mutate: deleteImage } = useMutation({
    mutationFn: () => api.delete(`/images/${image.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-images"] });
      queryClient.invalidateQueries({ queryKey: ["saved-images"] });
      onNotify("Đã xóa ảnh");
      onClose();
    },
    onError: err => onNotify(err instanceof ApiError ? err.message : "Xóa ảnh thất bại"),
  });

  const { mutate: postComment, isPending: posting } = useMutation({
    mutationFn: (content: string) =>
      api.post<CommentDto>("/comments", { imageId: image.id, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", image.id] });
      setDraft("");
    },
    onError: err => onNotify(err instanceof ApiError ? err.message : "Gửi bình luận thất bại"),
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || posting) return;
    postComment(content);
  };

  return (
    <>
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
                  <button
                    className="icon-btn-circle text-red-500"
                    title="Xóa ảnh"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <button
                  className={`save-btn ${isSaved ? "saved" : ""}`}
                  onClick={() => { if (!saving) toggleSave(); }}
                  disabled={saving}
                >
                  {isSaved ? "Đã lưu" : "Lưu"}
                </button>
              </div>
              <div>
                <h2>{image.title || "Ảnh chưa đặt tên"}</h2>
                <div className="text-ink-muted text-[13px] mt-2">{comments.length} bình luận</div>
              </div>
              <p className={image.description ? "" : "text-ink-muted italic text-sm"}>
                {image.description || "Không có mô tả"}
              </p>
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

      {confirmDelete && (
        <ConfirmModal
          title="Xóa ảnh"
          message="Bạn có đồng ý xóa ảnh này không? Hành động này không thể hoàn tác."
          confirmLabel="Xóa"
          danger
          onConfirm={() => { setConfirmDelete(false); deleteImage(); }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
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