import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Me } from "../lib/api";

export function FollowButton({ followingId }: { followingId: number }) {
  const queryClient = useQueryClient();
  const [optimistic, setOptimistic] = useState<boolean | null>(null);

  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<Me>("/auth/get-info"),
    staleTime: Infinity,
  });

  const { data: followStatus } = useQuery({
    queryKey: ["follow", followingId],
    queryFn: () =>
      api.get<{ isFollowing: boolean; followingId: number }>(
        `/follows/check/${followingId}`,
      ),
    enabled: !!me && followingId !== me.id,
  });

  const { mutate: toggle, isPending } = useMutation({
    mutationFn: (currentlyFollowing: boolean) =>
      currentlyFollowing
        ? api.delete(`/follows/${followingId}`)
        : api.post(`/follows/${followingId}`),
    onSuccess: (_, currentlyFollowing) => {
      queryClient.setQueryData(["follow", followingId], {
        isFollowing: !currentlyFollowing,
        followingId,
      });
      setOptimistic(null);
    },
    onError: () => setOptimistic(null),
  });

  // Ẩn nút nếu chưa load xong hoặc đang xem ảnh của chính mình
  if (!me || followingId === me.id) return null;

  const isFollowing =
    optimistic !== null ? optimistic : (followStatus?.isFollowing ?? false);

  return (
    <button
      className={`follow-btn ${isFollowing ? "following" : ""}`}
      disabled={isPending}
      onClick={() => {
        const current =
          optimistic !== null ? optimistic : (followStatus?.isFollowing ?? false);
        setOptimistic(!current);
        toggle(current);
      }}
    >
      {isFollowing ? "Đang theo dõi" : "Theo dõi"}
    </button>
  );
}
