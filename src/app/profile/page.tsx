import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import MusicCard from "@/components/MusicCard";
import ProfileImageEditor from "@/components/ProfileImageEditor";

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      posts: {
        orderBy: { createdAt: "desc" },
        include: {
          user: true,
          likes: true,
          comments: {
            include: { user: true },
            orderBy: { createdAt: "asc" }
          },
          _count: { select: { likes: true, comments: true } }
        }
      },
      _count: { select: { followers: true, following: true, posts: true } }
    }
  });

  if (!user) {
    return <div>User not found</div>;
  }

  const formattedPosts = user.posts.map(post => ({
    id: post.id,
    userId: user.id,
    title: post.title,
    artist: post.artist,
    coverUrl: post.coverUrl,
    youtubeId: post.youtubeId,
    username: post.user.name || "익명",
    userAvatar: post.user.image || `https://i.pravatar.cc/150?u=${post.user.id}`,
    recommendationReason: post.recommendationReason,
    likes: post._count.likes,
    comments: post._count.comments,
    commentsData: post.comments.map(c => ({
      id: c.id,
      text: c.text,
      userName: c.user.name || "익명",
      userAvatar: c.user.image || `https://i.pravatar.cc/150?u=${c.user.id}`,
      createdAt: c.createdAt
    })),
    tags: post.tags.split(",").filter(Boolean),
    isLiked: post.likes.some(like => like.userId === user.id),
    isOwner: true
  }));

  return (
    <main className="flex-1 w-full flex flex-col items-center">
      <Navbar />
      <div className="container mx-auto px-4 lg:px-8 max-w-4xl pb-24 animate-fade-in">
        
        {/* Profile Card */}
        <div className="glass rounded-3xl p-8 mb-12 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden ring-1 ring-border/50 shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-primary/30 to-accent/30 opacity-70"></div>
          
          <ProfileImageEditor currentImage={user.image || `https://i.pravatar.cc/150?u=${user.id}`} />
          
          <div className="relative z-10 flex-1 text-center md:text-left mt-4 md:mt-0">
            <h1 className="text-3xl font-extrabold mb-1 tracking-tight">{user.name}</h1>
            <p className="text-foreground/50 mb-6 text-sm flex items-center justify-center md:justify-start gap-1">
              <span>{user.email}</span>
              <span>•</span>
              <span>가입일: {new Date(user.createdAt).toLocaleDateString()}</span>
            </p>
            
            <div className="flex justify-center md:justify-start gap-10">
              <div className="text-center group">
                <p className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent group-hover:scale-110 transition-transform">{user._count.posts}</p>
                <p className="text-xs text-foreground/50 font-medium tracking-wide">게시글</p>
              </div>
              <div className="text-center group">
                <p className="text-3xl font-black text-foreground/80 group-hover:scale-110 transition-transform">{user._count.followers}</p>
                <p className="text-xs text-foreground/50 font-medium tracking-wide">팔로워</p>
              </div>
              <div className="text-center group">
                <p className="text-3xl font-black text-foreground/80 group-hover:scale-110 transition-transform">{user._count.following}</p>
                <p className="text-xs text-foreground/50 font-medium tracking-wide">팔로잉</p>
              </div>
            </div>
          </div>
        </div>

        {/* User Posts Section */}
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-primary rounded-full inline-block"></span>
          내가 올린 음악
        </h2>
        
        <div className="flex flex-col gap-6">
          {formattedPosts.length > 0 ? (
            formattedPosts.map(post => <MusicCard key={post.id} {...post} />)
          ) : (
            <div className="text-center py-20 bg-secondary/30 rounded-3xl border border-border/50 shadow-inner">
              <p className="text-foreground/50 text-lg mb-2">아직 등록한 음악이 없습니다.</p>
              <p className="text-foreground/40 text-sm">홈 화면에서 첫 곡을 공유해 보세요!</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
