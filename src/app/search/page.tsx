import Navbar from "@/components/Navbar";
import MusicCard from "@/components/MusicCard";
import { getFeedPosts } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const posts = await getFeedPosts(q);

  return (
    <main className="flex-1 w-full flex flex-col items-center">
      <Navbar />
      <div className="container mx-auto px-4 lg:px-8 max-w-4xl pb-24 animate-fade-in">
        
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <span className="w-1.5 h-6 bg-primary rounded-full inline-block"></span>
          <span className="text-primary tracking-tight">"{q}"</span> 검색 결과 ({posts.length}건)
        </h2>
        
        <div className="flex flex-col gap-6">
          {posts.length > 0 ? (
            posts.map(post => <MusicCard key={post.id} {...post} />)
          ) : (
            <div className="text-center py-20 bg-secondary/20 rounded-3xl border border-border/50 shadow-inner flex flex-col items-center">
              <p className="text-foreground/60 text-xl font-bold mb-3">검색 결과가 없습니다.</p>
              <p className="text-foreground/40 text-sm">곡명, 장르(K-Pop, 팝 등), 아티스트 이름 등 다른 키워드로 검색해 보세요.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
