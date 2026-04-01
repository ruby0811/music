"use client";

import { useState } from "react";
import { toggleFollow } from "@/app/actions";

export default function FollowButton({ 
  targetId, 
  initialFollowing 
}: { 
  targetId: string, 
  initialFollowing: boolean 
}) {
  const [following, setFollowing] = useState(initialFollowing);
  
  const handleFollow = async () => {
    // Optimistic UI update
    setFollowing(!following);
    try {
      await toggleFollow(targetId);
    } catch(err: any) {
      alert(err.message || "오류가 발생했습니다");
      setFollowing(following); // revert on failure
    }
  }

  return (
    <button 
      onClick={handleFollow}
      className={`px-8 py-2.5 rounded-full font-bold transition-all shadow-sm active:scale-95 ${
        following 
          ? "bg-secondary text-foreground hover:bg-red-500 hover:text-white border border-border/50" 
          : "bg-primary text-white hover:bg-primary/90 shadow-primary/20 shadow-lg"
      }`}
    >
      {following ? "언팔로우 하기" : "팔로우 하기"}
    </button>
  );
}
