"use client";

import { useState } from "react";
import { Camera, X } from "lucide-react";
import { updateProfileImage } from "@/app/actions";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function ProfileImageEditor({ currentImage }: { currentImage: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const { update } = useSession();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfileImage(url);
      await update({ image: url }); // update NextAuth JWT token internally
      setIsOpen(false);
      setUrl("");
      alert("프로필 이미지가 변경되었습니다.");
      router.refresh();
    } catch (err: any) {
      alert(err.message || "변경 실패");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="relative z-10 w-32 h-32 rounded-full overflow-hidden border-4 border-background/80 shadow-xl bg-background shrink-0 cursor-pointer group"
      >
        <img src={currentImage} alt="profile" className="w-full h-full object-cover group-hover:opacity-40 transition-opacity" />
        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
          <Camera className="w-8 h-8 text-white mb-1" />
          <span className="text-white text-[10px] font-bold">사진 변경</span>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-background rounded-3xl w-full max-w-sm shadow-2xl border border-border/50 relative p-6">
            <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-secondary transition-colors">
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5" />
              프로필 사진 편집
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1.5">새 이미지 URL 주소</label>
                <input 
                  type="url" 
                  value={url} 
                  onChange={e => setUrl(e.target.value)} 
                  placeholder="https://images.unsplash.com/..." 
                  className="w-full bg-secondary/50 border border-border/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" 
                  required
                />
                <p className="text-xs text-foreground/50 mt-2 leading-relaxed">
                  인터넷에 있는 멋진 이미지의 주소(URL)를 복사해서 붙여넣어 주세요. (우클릭 - 이미지 주소 복사)
                </p>
              </div>
              <button disabled={loading} type="submit" className="w-full shadow-lg shadow-primary/20 bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-50">
                {loading ? "변경 내용을 저장하는 중..." : "변경사항 저장"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
