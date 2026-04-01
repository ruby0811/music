import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import MusicCard from "@/components/MusicCard";
import { notFound, redirect } from "next/navigation";
import FollowButton from "@/components/FollowButton";

export const dynamic = 'force-dynamic';

export default async function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const { id: targetUserId } = await params;

  // If the user clicks their own profile, simply redirect to /profile
  if (session?.user?.id === targetUserId) {
    redirect("/profile");
  }

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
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
      followers: true,
      _count: { select: { followers: true, following: true, posts: true } }
    }
  });

  if (!user) {
    return notFound();
  }

  const currentSessionUserId = session?.user?.id;
  const isFollowing = currentSessionUserId 
    ? user.followers.some(f => f.followerId === currentSessionUserId) 
    : false;

  const formattedPosts = user.posts.map(post => ({
    id: post.id,
    userId: post.userId,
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
    isLiked: currentSessionUserId ? post.likes.some(like => like.userId === currentSessionUserId) : false,
    isOwner: false // Never allow deleting from someone else's profile
  }));

  return (
    <main className="flex-1 w-full flex flex-col items-center">
      <Navbar />
      <div className="container mx-auto px-4 lg:px-8 max-w-4xl pb-24 animate-fade-in">
        
        {/* Profile Card */}
        <div className="glass rounded-3xl p-8 mb-12 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden ring-1 ring-border/50 shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-accent/20 to-primary/20 opacity-70"></div>
          
          <div className="relative z-10 w-32 h-32 rounded-full overflow-hidden border-4 border-background/80 shadow-xl bg-background shrink-0">
            <img src={user.image || `https://i.pravatar.cc/150?u=${user.id}`} alt="profile" className="w-full h-full object-cover" />
          </div>
          
          <div className="relative z-10 flex-1 text-center md:text-left mt-4 md:mt-0 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-extrabold mb-1 tracking-tight">{user.name}</h1>
              <p className="text-foreground/50 mb-6 text-sm flex items-center justify-center md:justify-start gap-1">
                <span>음악 큐레이터</span>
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
            
            {session?.user && (
              <div className="shrink-0">
                <FollowButton targetId={user.id} initialFollowing={isFollowing} />
              </div>
            )}
          </div>
        </div>

        {/* User Posts Section */}
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-accent rounded-full inline-block"></span>
          {user.name}님이 올린 음악
        </h2>
        
        <div className="flex flex-col gap-6">
          {formattedPosts.length > 0 ? (
            formattedPosts.map(post => <MusicCard key={post.id} {...post} />)
          ) : (
            <div className="text-center py-20 bg-secondary/30 rounded-3xl border border-border/50 shadow-inner">
              <p className="text-foreground/50 text-lg mb-2">아직 등록한 음악이 없습니다.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
