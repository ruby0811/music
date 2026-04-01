"use client";

import MusicCard from "@/components/MusicCard";
import { Sparkles, TrendingUp, Music2, X, Search, Play } from "lucide-react";
import { useState } from "react";
import { createPost, toggleFollow, searchYoutube } from "@/app/actions";
import Link from "next/link";

const GENRES = ["K-Pop", "재즈", "로파이", "인디 록", "R&B", "클래식", "힙합", "시티팝"];

export default function ClientFeed({ 
  initialPosts, 
  userCount, 
  topCurators,
  myFollowing 
}: { 
  initialPosts: any[]; 
  userCount: number;
  topCurators: any[];
  myFollowing: any[];
}) {
  const [activeTab, setActiveTab] = useState("추천(For You)");
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Modal Form State
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [reason, setReason] = useState("");
  const [tags, setTags] = useState("");
  
  // YouTube Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);

  const resetForm = () => {
    setTitle(""); setArtist(""); setReason(""); setTags("");
    setSearchQuery(""); setSearchResults([]); setSelectedVideo(null);
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", selectedVideo ? selectedVideo.title : title);
      formData.append("artist", selectedVideo ? selectedVideo.artist : artist);
      formData.append("reason", reason);
      formData.append("tags", tags);
      
      if (selectedVideo) {
        formData.append("youtubeId", selectedVideo.id);
        formData.append("coverUrl", selectedVideo.thumbnail);
      }
      
      await createPost(formData);
      setIsModalOpen(false);
      resetForm();
    } catch (error: any) {
      alert(error.message || "업로드 실패. 로그인되어 있는지 확인하세요.");
    } finally {
      setLoading(false);
    }
  };

  const executeSearch = async () => {
    if(!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchResults([]);
    try {
      const results = await searchYoutube(searchQuery);
      setSearchResults(results);
    } catch(err: any) {
      alert(err.message || "검색 중 오류가 발생했습니다.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleFollow = async (id: string, name: string) => {
    try {
      await toggleFollow(id);
      alert(`${name}님을 팔로우했습니다!`);
    } catch (e: any) {
      alert(e.message || "오류가 발생했습니다.");
    }
  };

  const filteredPosts = initialPosts.filter(post => {
    if (activeTab === "팔로잉" && !post.isFromFollowedUser) return false;
    if (activeGenre && !post.tags.includes(activeGenre)) return false;
    return true;
  });

  return (
    <>
      <section className="py-16 md:py-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium text-primary mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4" />
          <span>당신의 다음 인생곡을 발견하세요</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/60 leading-tight">
          취향을 큐레이션하고, <br className="hidden md:block" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-pink-500">
            바이브를 공유하세요.
          </span>
        </h1>
        <p className="text-lg md:text-xl text-foreground/70 max-w-2xl mb-10 leading-relaxed">
          MusicHub는 사용자분들이 직접 엄선한 음악을 발견하고, 감상평을 나누며 소통하는 특별한 공간입니다.
        </p>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => document.getElementById("trending-feed")?.scrollIntoView({ behavior: "smooth" })}
            className="px-8 py-4 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            탐색 시작하기
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-8 py-4 rounded-full glass hover:bg-black/5 dark:hover:bg-white/5 font-semibold active:scale-95 transition-all flex items-center gap-2"
          >
            <Play className="w-5 h-5 fill-red-500 text-red-500" />
            YouTube 음악 포스팅
          </button>
        </div>
      </section>

      <div id="trending-feed" className="grid grid-cols-1 lg:grid-cols-4 gap-8 mt-8">
        <div className="lg:col-span-3">
          
          {/* Tabs */}
          <div className="flex items-center gap-4 mb-8 pb-4 border-b border-border/50">
            {["추천(For You)", "팔로잉"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-lg font-bold pb-4 -mb-[17px] border-b-2 transition-colors ${
                  activeTab === tab 
                    ? "text-primary border-primary" 
                    : "text-foreground/50 border-transparent hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-6">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((data) => (
                <MusicCard key={data.id} {...data} />
              ))
            ) : (
              <div className="text-center py-20 glass rounded-2xl border border-border/50">
                <Music2 className="w-12 h-12 text-foreground/20 mx-auto mb-4" />
                <p className="text-foreground/60 text-lg font-medium mb-2">아직 등록된 음악이 없거나 해당 장르의 곡이 없습니다.</p>
                <p className="text-foreground/40 text-sm">상단의 버튼을 통해 첫 곡을 소개해 보세요!</p>
              </div>
            )}
          </div>
        </div>

        <div className="hidden lg:block space-y-8">
          <div className="glass rounded-2xl p-6 sticky top-28">
            <h3 className="font-bold mb-4 flex justify-between items-center">
              인기 장르
              {activeGenre && (
                <button onClick={() => setActiveGenre(null)} className="text-xs text-primary font-medium hover:underline">
                  초기화
                </button>
              )}
            </h3>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((genre) => (
                <button 
                  key={genre} 
                  onClick={() => setActiveGenre(activeGenre === genre ? null : genre)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    activeGenre === genre 
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary/50 hover:bg-primary/10 hover:text-primary border-border/50 hover:border-primary/30"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
            
            <div className="mt-8">
              <h3 className="font-bold mb-4">탑 큐레이터</h3>
              {topCurators.length > 0 ? topCurators.map((curator) => (
                <div key={curator.id} className="flex items-center gap-3 mb-4">
                  <Link href={`/user/${curator.id}`} className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/80 to-accent/80 p-[2px] hover:scale-105 transition-transform">
                    <div className="w-full h-full rounded-full overflow-hidden">
                       <img src={curator.image} alt={curator.name} className="w-full h-full object-cover" />
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/user/${curator.id}`}>
                      <h4 className="font-semibold text-sm truncate hover:text-primary transition-colors cursor-pointer">{curator.name}</h4>
                    </Link>
                    <p className="text-xs text-foreground/60 truncate">팔로워 {curator.followersCount}명</p>
                  </div>
                  <button onClick={() => handleFollow(curator.id, curator.name)} className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full hover:bg-primary hover:text-primary-foreground">
                    팔로우
                  </button>
                </div>
              )) : <p className="text-xs text-foreground/50">가입한 큐레이터가 없습니다.</p>}
            </div>

            <div className="mt-8 pt-6 border-t border-border/50">
              <h3 className="font-bold mb-4 text-accent">내가 팔로우 중인 계정</h3>
              {myFollowing && myFollowing.length > 0 ? myFollowing.map((user) => (
                <div key={user.id} className="flex items-center gap-3 mb-4">
                  <Link href={`/user/${user.id}`} className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-border/50 hover:border-primary transition-colors">
                     <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/user/${user.id}`}>
                      <h4 className="font-semibold text-sm truncate hover:text-primary transition-colors cursor-pointer">{user.name}</h4>
                    </Link>
                  </div>
                  <button onClick={() => handleFollow(user.id, user.name)} className="text-xs font-semibold text-foreground/50 border border-border/50 px-3 py-1 rounded-full hover:bg-red-500 hover:text-white hover:border-red-500 transition-all active:scale-95">
                    언팔로우
                  </button>
                </div>
              )) : (
                <p className="text-xs text-foreground/50">아직 팔로우한 사용자가 없습니다.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
          <div className="bg-background rounded-3xl w-full max-w-lg shadow-2xl border border-border/50 relative my-8">
            <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="absolute top-4 right-4 p-2 rounded-full hover:bg-secondary z-10">
              <X className="w-5 h-5" />
            </button>
            <div className="p-6 border-b border-border/50">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Play className="w-6 h-6 fill-red-500 text-red-500" />
                음악 검색하여 포스팅
              </h2>
            </div>
            
            <form onSubmit={handlePostSubmit} className="p-6 space-y-5">
              
              {!selectedVideo ? (
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground/80">YouTube 검색</label>
                  <div className="flex gap-2">
                    <input 
                      value={searchQuery} onChange={e => setSearchQuery(e.target.value)} 
                      onKeyDown={e => { if(e.key === 'Enter') { e.preventDefault(); executeSearch(); } }}
                      className="flex-1 bg-secondary/50 border border-border/50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50" 
                      placeholder="곡명 또는 아티스트 입력 후 Enter" 
                    />
                    <button type="button" onClick={executeSearch} disabled={isSearching} className="px-5 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-colors shadow-sm disabled:opacity-50">
                      검색
                    </button>
                  </div>
                  
                  {isSearching ? (
                    <div className="text-center py-4 text-sm text-foreground/60 animate-pulse">검색 중...</div>
                  ) : searchResults.length > 0 ? (
                    <div className="mt-3 max-h-60 overflow-y-auto space-y-2 border border-border/50 rounded-xl p-2 bg-secondary/20">
                      {searchResults.map((video, index) => (
                        <div key={`${video.id || ''}-${index}`} onClick={() => setSelectedVideo(video)} className="flex items-center gap-3 p-2 hover:bg-secondary/80 rounded-lg cursor-pointer transition-colors group">
                          <img src={video.thumbnail} className="w-16 h-12 object-cover rounded-md border border-border/50" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{video.title}</p>
                            <p className="text-xs text-foreground/60 truncate">{video.artist}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : searchQuery && !isSearching ? (
                    <div className="text-center py-4 text-sm text-foreground/60">결과가 없습니다.</div>
                  ) : null}
                  
                  <div className="mt-4 pt-4 border-t border-border/50">
                    <p className="text-xs text-foreground/50 mb-3 text-center">또는 직접 입력하기</p>
                    <div className="space-y-3">
                      <input value={title} onChange={e => setTitle(e.target.value)} type="text" className="w-full bg-secondary/50 border border-border/50 rounded-xl px-4 py-2.5 text-sm" placeholder="곡 제목" />
                      <input value={artist} onChange={e => setArtist(e.target.value)} type="text" className="w-full bg-secondary/50 border border-border/50 rounded-xl px-4 py-2.5 text-sm" placeholder="아티스트" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-primary/5 border border-primary/30 rounded-2xl p-4 flex gap-4 items-center">
                  <img src={selectedVideo.thumbnail} className="w-24 h-16 object-cover rounded-lg shadow-sm" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-red-500 mb-1 block">선택된 영상</span>
                    <p className="text-sm font-bold line-clamp-2 leading-tight">{selectedVideo.title}</p>
                    <p className="text-xs text-foreground/60 truncate mt-1">{selectedVideo.artist}</p>
                  </div>
                  <button type="button" onClick={() => setSelectedVideo(null)} className="p-2 text-foreground/50 hover:text-red-500 bg-background rounded-full transition-colors shrink-0 shadow-sm border border-border/50">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5 text-foreground/80">이 음악을 추천하는 이유는 무엇인가요?</label>
                <textarea required value={reason} onChange={e => setReason(e.target.value)} rows={3} className="w-full bg-secondary/50 border border-border/50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" placeholder="감상평이나 추천 이유를 자유롭게 적어주세요." />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1.5 text-foreground/80">태그 (쉼표로 구분)</label>
                <input value={tags} onChange={e => setTags(e.target.value)} type="text" className="w-full bg-secondary/50 border border-border/50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50" placeholder="예: K-Pop, 드라이브, 신나는" />
              </div>
              
              <button disabled={loading || (!selectedVideo && !title)} type="submit" className="w-full py-4 mt-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/25 transition-all active:scale-[0.98] disabled:opacity-70 text-lg flex items-center justify-center gap-2">
                {loading ? "업로드 중..." : "피드에 공유하기"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
