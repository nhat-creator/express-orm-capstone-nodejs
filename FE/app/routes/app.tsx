import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Masonry } from "masonic";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  X,
  Plus,
  Folder,
  ChevronDown,
  Share2,
  Download,
  MoreHorizontal,
  SearchX,
  ImageUp,
  Send,
  Check,
  Loader2,
} from "lucide-react";

import "../styles/app.css";
import { ApiError, api, type ImageDto, type CommentDto, type Me } from "../lib/api";
import { avatarFor } from "../data/pins";
import { FollowButton } from "../components/follow-button";

export function meta() {
  return [{ title: "Pinspire - Bảng cảm hứng của bạn" }];
}


export default function PinspireApp() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const [showUpload, setShowUpload] = useState(false);
  const [toast, setToast] = useState("");

  const { isError: authFailed } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<Me>("/auth/get-info"),
  });

  useEffect(() => {
    if (authFailed) navigate("/login");
  }, [authFailed, navigate]);

  const {
    data: images = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["images", q],
    queryFn: () => {
      const path = q ? `/images?name=${encodeURIComponent(q)}` : "/images";
      return api.get<ImageDto[]>(path);
    },
    select: data => (Array.isArray(data) ? data : []),
  });

  const errorMsg = error instanceof ApiError ? error.message : error ? "Không tải được danh sách ảnh" : "";

  return (
    <>
      <PinGrid images={images} isLoading={isLoading} errorMsg={errorMsg} onNotify={setToast} />

      <button className="fab" onClick={() => setShowUpload(true)} title="Tạo Pin mới">
        <Plus size={28} />
      </button>
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onUploaded={() => {
            queryClient.invalidateQueries({ queryKey: ["images"] });
            setShowUpload(false);
            setToast("Pin đã được tạo 🎉");
          }}
        />
      )}
      {toast && <Toast msg={toast} onDone={() => setToast("")} />}
    </>
  );
}



// MasonryList is memoized - won't re-render when openImage changes in PinGrid
const MasonryList = memo(function MasonryList({
  images,
  onOpen,
}: {
  images: ImageDto[];
  onOpen: (p: ImageDto) => void;
}) {
  const renderPin = useCallback(
    ({ data, width }: { data: ImageDto; width: number }) => (
      <PinCard pin={data} width={width} onOpen={onOpen} />
    ),
    [onOpen],
  );
  return (
    <div className="px-6 pb-20">
      <Masonry<ImageDto>
        key={images.length}
        items={images}
        columnGutter={18}
        columnWidth={240}
        overscanBy={5}
        render={renderPin}
      />
    </div>
  );
});

function PinGrid({
  images,
  isLoading,
  errorMsg,
  onNotify,
}: {
  images: ImageDto[];
  isLoading: boolean;
  errorMsg: string;
  onNotify: (msg: string) => void;
}) {
  const [openImage, setOpenImage] = useState<ImageDto | null>(null);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20 text-ink-muted">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }
  if (errorMsg) {
    return <div className="text-center py-20 px-6 text-accent-deep">{errorMsg}</div>;
  }
  if (images.length === 0) {
    return (
      <div className="text-center py-20 px-6 text-ink-muted">
        <SearchX size={48} className="text-ink-muted mx-auto" />
        <div className="mt-3 text-lg font-semibold text-ink">Không tìm thấy Pin nào</div>
        <div className="mt-1 text-sm">Thử từ khóa khác hoặc đổi danh mục.</div>
      </div>
    );
  }

  return (
    <>
      <MasonryList images={images} onOpen={setOpenImage} />
      {openImage && (
        <PinDetail image={openImage} onClose={() => setOpenImage(null)} onNotify={onNotify} />
      )}
    </>
  );
}

function PinCard({
  pin,
  width,
  onOpen,
}: {
  pin: ImageDto;
  width: number;
  onOpen: (p: ImageDto) => void;
}) {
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
        <SaveButton imageId={pin.id} />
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

function SaveButton({ imageId, large = false }: { imageId: number; large?: boolean }) {
  const queryClient = useQueryClient();
  const [optimistic, setOptimistic] = useState<boolean | null>(null);

  const { data: savedFromServer } = useQuery({
    queryKey: ["saved", imageId],
    queryFn: () => api.get<{ isSaved: boolean }>(`/saved-image/check?imageId=${imageId}`),
    select: res => !!res?.isSaved,
  });

  const { mutate: toggle } = useMutation({
    mutationFn: () => api.post<{ saved: boolean }>("/saved-image", { imageId }),
    onSuccess: (res) => {
      queryClient.setQueryData(["saved", imageId], { isSaved: res.saved });
      setOptimistic(null);
      queryClient.invalidateQueries({ queryKey: ["saved-images"] });
    },
    onError: () => setOptimistic(null),
  });

  const saved = optimistic !== null ? optimistic : (savedFromServer ?? null);

  return (
    <button
      className={`save-btn ${saved ? "saved" : ""}`}
      onClick={e => {
        e.stopPropagation();
        setOptimistic(s => !(s ?? savedFromServer ?? false));
        toggle();
      }}
    >
      {saved === null ? "..." : saved ? "Đã lưu" : large ? "Lưu vào bảng" : "Lưu"}
    </button>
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

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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
                <a
                  className="icon-btn-circle"
                  href={image.url}
                  download
                  title="Tải xuống"
                  onClick={e => e.stopPropagation()}
                >
                  <Download size={18} />
                </a>
                <button className="icon-btn-circle" title="Tùy chọn">
                  <MoreHorizontal size={18} />
                </button>
              </div>
              <SaveButton imageId={image.id} large />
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

function UploadModal({
  onClose,
  onUploaded,
}: {
  onClose: () => void;
  onUploaded: () => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleFile = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const { mutate: upload, isPending: uploading, error } = useMutation({
    mutationFn: (form: FormData) =>
      api.post<{ url: string; filename: string; imageName: string }>("/images/upload-local", form),
    onSuccess: () => onUploaded(),
  });

  const submit = () => {
    if (!file || uploading) return;
    const form = new FormData();
    form.append("image", file);
    if (title.trim()) form.append("title", title.trim());
    if (desc.trim()) form.append("description", desc.trim());
    upload(form);
  };

  const errorMsg = error instanceof ApiError ? error.message : error ? "Upload thất bại" : "";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="upload-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>
        <h2>Tạo Pin mới</h2>
        <div className="sub">Đăng ảnh và chia sẻ cảm hứng của bạn với cộng đồng.</div>

        <div className="upload-grid">
          <div
            className={`dropzone ${drag ? "drag" : ""}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => {
              e.preventDefault();
              setDrag(false);
              handleFile(e.dataTransfer.files[0]);
            }}
          >
            {preview ? (
              <>
                <img src={preview} className="preview" alt="preview" />
                <span className="replace">Thay đổi</span>
              </>
            ) : (
              <>
                <ImageUp size={42} />
                <div className="lbl">Kéo & thả ảnh tại đây</div>
                <div className="hint">
                  hoặc nhấn để chọn từ máy tính
                  <br />
                  Khuyến nghị: JPG/PNG, &lt; 20MB
                </div>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => handleFile(e.target.files?.[0])}
            />
          </div>

          <div className="form">
            <div className="field">
              <label>Tiêu đề</label>
              <input
                type="text"
                placeholder="Đặt tiêu đề cho Pin của bạn…"
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={80}
              />
            </div>
            <div className="field">
              <label>Mô tả</label>
              <textarea
                rows={4}
                placeholder="Kể câu chuyện đằng sau bức ảnh…"
                value={desc}
                onChange={e => setDesc(e.target.value)}
                maxLength={400}
              />
            </div>
            {errorMsg && (
              <div className="text-accent-deep text-sm font-semibold">{errorMsg}</div>
            )}
            <div className="upload-actions">
              <button className="btn btn-ghost" onClick={onClose} disabled={uploading}>
                Hủy
              </button>
              <button
                className="btn btn-primary"
                disabled={!file || uploading}
                onClick={submit}
              >
                {uploading ? "Đang tải lên…" : "Đăng Pin"}
              </button>
            </div>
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
      <span className="dot">
        <Check size={12} className="text-white" />
      </span>
      {msg}
    </div>
  );
}
