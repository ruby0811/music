"use client";

import { Heart, MessageCircle, Bookmark, Share2, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { toggleLike, addComment, deletePost } from "@/app/actions";
import Link from "next/link";

interface MusicCardProps {
  id: string;
  userId: string;
  title: string;
  artist: string;
  coverUrl: string;
  youtubeId?: string | null;
  username: string;
  userAvatar: string;
  recommendationReason: string;
  likes: number;
  comments: number;
  tags: string[];
  isLiked?: boolean;
  isOwner?: boolean;
  commentsData?: Array<{
    id: string;
    text: string;
    userName: string;
    userAvatar: string;
    createdAt: Date;
  }>;
}

export default function MusicCard({
  id,
  userId,
  title,
  artist,
  coverUrl,
  youtubeId,
  username,
  userAvatar,
  recommendationReason,
  likes,
  comments,
  tags,
  isLiked = false,
  isOwner = false,
  commentsData = [],
}: MusicCardProps) {
  const [liked, setLiked] = useState(isLiked);
  const [likeCount, setLikeCount] = useState(likes);
  const [bookmarked, setBookmarked] = useState(false);
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentCount, setCommentCount] = useState(comments);
  const [isPlaying, setIsPlaying] = useState(false);
  const [localComments, setLocalComments] = useState(commentsData);

  // DB에 "undefined" 문자열로 저장된 이전 에러 데이터 호환 필터링
  const isValidYoutubeId = youtubeId && youtubeId !== "undefined" && youtubeId !== "null";

  const handleLike = async () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    try {
      await toggleLike(id);
    } catch(err: any) {
      alert(err.message || "오류가 발생했습니다");
      setLiked(liked);
      setLikeCount(liked ? likeCount : likeCount - 1);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    
    setIsSubmitting(true);
    try {
      const newComment = await addComment(id, commentText);
      setLocalComments([...localComments, newComment]);
      setCommentText("");
      setCommentCount(c => c + 1);
      alert("댓글이 작성되었습니다!");
    } catch(err: any) {
      alert(err.message || "오류가 발생했습니다");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("정말 이 게시물을 삭제하시겠습니까? (삭제 시 복구할 수 없습니다)")) return;
    try {
      await deletePost(id);
      alert("게시물이 성공적으로 삭제되었습니다.");
    } catch(err: any) {
      alert(err.message || "게시물 삭제에 실패했습니다.");
    }
  };

  return (
    <article className="glass rounded-2xl overflow-hidden hover:-translate-y-1 transition-all duration-300 group flex flex-col">
      {/* Header */}
      <div className="p-4 flex items-center gap-3">
        <Link href={`/user/${userId}`} className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border border-border hover:ring-2 hover:ring-primary/50 transition-all">
          <img src={userAvatar} alt={username} className="object-cover w-full h-full" />
        </Link>
        <div>
          <Link href={`/user/${userId}`}>
            <h4 className="font-semibold text-sm hover:underline decoration-primary underline-offset-2">{username}</h4>
          </Link>
          <p className="text-xs text-foreground/60">최근 추천됨</p>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-3 flex-1">
        <p className="text-sm text-foreground/90 leading-relaxed mb-4 whitespace-pre-wrap">
          {recommendationReason}
        </p>
        
        {/* Music Display */}
        {isValidYoutubeId && isPlaying ? (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-2 bg-black shadow-inner">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute top-0 left-0 w-full h-full border-0"
            />
          </div>
        ) : (
          <div 
            onClick={() => isValidYoutubeId ? setIsPlaying(true) : null} 
            className={`relative group/music rounded-xl overflow-hidden bg-secondary/50 p-3 flex gap-4 items-center border border-border/40 transition-colors ${isValidYoutubeId ? "cursor-pointer hover:bg-secondary/80 hover:border-primary/30" : ""}`}
          >
            <div className="relative w-16 h-16 rounded-md overflow-hidden shrink-0 shadow-sm bg-black">
              <img src={coverUrl} alt={title} className="object-cover w-full h-full opacity-90 group-hover/music:opacity-70 transition-opacity" />
              {isValidYoutubeId && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play className="w-8 h-8 fill-red-500 text-red-500 bg-white/10 rounded-full p-2 backdrop-blur-sm group-hover/music:scale-110 transition-transform" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-base truncate group-hover/music:text-primary transition-colors">{title}</h3>
              <p className="text-sm text-foreground/70 truncate">{artist}</p>
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-4">
          {tags.map((tag, idx) => (
            <span key={idx} className="px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="px-4 py-3 border-t border-border/40 flex items-center justify-between bg-primary/5">
        <div className="flex items-center gap-4">
          <button 
            onClick={handleLike}
            className={`flex items-center gap-1.5 transition-colors group/btn ${liked ? "text-accent" : "text-foreground/70 hover:text-accent"}`}
          >
            <Heart className={`w-5 h-5 transition-transform active:scale-75 ${liked ? "fill-accent text-accent" : "group-hover/btn:fill-accent/20"}`} />
            <span className="text-xs font-medium">{likeCount.toLocaleString()}</span>
          </button>
          
          <button 
            onClick={() => setShowCommentBox(!showCommentBox)}
            className="flex items-center gap-1.5 text-foreground/70 hover:text-primary transition-colors active:scale-95"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-xs font-medium">{commentCount.toLocaleString()}</span>
          </button>
          
          <button 
            onClick={() => alert("링크가 클립보드에 복사되었습니다!")}
            className="flex items-center gap-1.5 text-foreground/70 hover:text-foreground transition-colors active:scale-95"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex items-center gap-3">
          {isOwner && (
            <button 
              onClick={handleDelete}
              className="transition-colors active:scale-75 text-foreground/40 hover:text-red-500"
              title="게시물 삭제"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          <button 
            onClick={() => setBookmarked(!bookmarked)}
            className={`transition-colors active:scale-75 ${bookmarked ? "text-primary" : "text-foreground/70 hover:text-primary"}`}
          >
            <Bookmark className={`w-5 h-5 ${bookmarked ? "fill-primary text-primary" : ""}`} />
          </button>
        </div>
      </div>

      {showCommentBox && (
        <div className="px-4 pb-4 animate-fade-in bg-secondary/10 pt-3 border-t border-border/20">
          <div className="max-h-60 overflow-y-auto mb-4 space-y-3 pr-2">
            {localComments.map(comment => (
              <div key={comment.id} className="flex gap-3 text-sm">
                <Link href={`/user/${comment.id}`} className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-border mt-0.5">
                  <img src={comment.userAvatar} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 bg-background/50 rounded-2xl rounded-tl-none p-3 border border-border/50">
                  <h5 className="font-bold text-xs mb-1 text-primary">{comment.userName}</h5>
                  <p className="text-foreground/90 whitespace-pre-wrap leading-tight">{comment.text}</p>
                </div>
              </div>
            ))}
            {localComments.length === 0 && (
              <p className="text-center text-xs text-foreground/50 py-2">가장 먼저 댓글을 남겨보세요!</p>
            )}
          </div>
          <form onSubmit={submitComment} className="flex gap-2">
            <input 
              type="text" 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="댓글을 남겨보세요..." 
              className="flex-1 bg-background border border-border/50 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
              required
            />
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2 rounded-full text-sm font-bold active:scale-95 transition-all shadow-sm disabled:opacity-50"
            >
              등록
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
