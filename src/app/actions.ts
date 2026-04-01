"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) throw new Error("로그인이 필요합니다.");
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) throw new Error("사용자를 찾을 수 없습니다.");
  return user;
}

export async function createPost(formData: FormData) {
  const user = await requireAuth();
  
  const title = formData.get("title") as string;
  const artist = formData.get("artist") as string;
  const recommendationReason = formData.get("reason") as string;
  const tags = formData.get("tags") as string;
  const youtubeId = formData.get("youtubeId") as string;
  
  // Default cover for MVP or use YouTube thumbnail if searching wasn't used but youtubeId is passed (for safety)
  const coverUrl = formData.get("coverUrl") as string || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

  if (!title || !artist || !recommendationReason) {
    throw new Error("모든 필드를 입력해주세요.");
  }

  const post = await prisma.post.create({
    data: {
      title,
      artist,
      coverUrl,
      youtubeId: youtubeId || null,
      recommendationReason,
      tags: tags || "추천음악",
      userId: user.id,
    }
  });

  revalidatePath("/");
  return post;
}

export async function getFeedPosts(searchQuery?: string) {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email;
  let currentUser = null;
  
  if (userEmail) {
    currentUser = await prisma.user.findUnique({ 
      where: { email: userEmail },
      include: { following: true }
    });
  }

  const whereClause = searchQuery ? {
    OR: [
      { title: { contains: searchQuery } },
      { artist: { contains: searchQuery } },
      { tags: { contains: searchQuery } },
      { user: { name: { contains: searchQuery } } }
    ]
  } : {};

  const posts = await prisma.post.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
      likes: true,
      comments: {
        include: { user: true },
        orderBy: { createdAt: "asc" }
      },
      _count: {
        select: { likes: true, comments: true }
      }
    }
  });

  return posts.map(post => {
    // Check if the current user liked this post
    const isLiked = currentUser ? post.likes.some(like => like.userId === currentUser.id) : false;
    const isFromFollowedUser = currentUser ? currentUser.following.some(f => f.followingId === post.userId) : false;

    return {
      id: post.id,
      userId: post.userId,
      title: post.title,
      artist: post.artist,
      coverUrl: post.coverUrl,
      youtubeId: post.youtubeId,
      username: post.user.name || "익명 사용자",
      userAvatar: post.user.image || `https://i.pravatar.cc/150?u=${post.user.id}`,
      recommendationReason: post.recommendationReason,
      likes: post._count.likes,
      comments: post._count.comments,
      tags: post.tags.split(",").map(t => t.trim()).filter(Boolean),
      isLiked,
      isFromFollowedUser,
      isOwner: false, // 삭제 버튼은 프로필 페이지에서만 표시하도록 강제
      commentsData: post.comments.map(c => ({
        id: c.id,
        text: c.text,
        userName: c.user.name || "익명",
        userAvatar: c.user.image || `https://i.pravatar.cc/150?u=${c.user.id}`,
        createdAt: c.createdAt
      })),
      createdAt: post.createdAt
    };
  });
}

export async function toggleLike(postId: string) {
  const user = await requireAuth();
  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId: user.id, postId } }
  });
  
  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { userId: user.id, postId } });
    
    // Create Notification
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (post) {
      await prisma.notification.create({
        data: { type: "LIKE", userId: post.userId, actorId: user.id, postId }
      });
    }
  }
  revalidatePath("/");
}

export async function addComment(postId: string, text: string) {
  const user = await requireAuth();
  const comment = await prisma.comment.create({
    data: { text, userId: user.id, postId },
    include: { user: true }
  });

  // Create Notification
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (post) {
    await prisma.notification.create({
      data: { type: "COMMENT", userId: post.userId, actorId: user.id, postId }
    });
  }

  revalidatePath("/");
  return {
    id: comment.id,
    text: comment.text,
    userName: comment.user.name || "익명",
    userAvatar: comment.user.image || `https://i.pravatar.cc/150?u=${comment.user.id}`,
    createdAt: comment.createdAt
  };
}

export async function getTopCurators() {
  const users = await prisma.user.findMany({
    take: 5,
    include: {
      _count: { select: { followers: true, posts: true } }
    },
    orderBy: { followers: { _count: "desc" } }
  });
  
  return users.map(u => ({
    id: u.id,
    name: u.name || "익명 사용자",
    image: u.image || `https://i.pravatar.cc/150?u=${u.id}`,
    followersCount: u._count.followers
  }));
}

export async function toggleFollow(followingId: string) {
  const user = await requireAuth();
  if (user.id === followingId) throw new Error("자신을 팔로우할 수 없습니다.");
  
  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: user.id, followingId } }
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
  } else {
    await prisma.follow.create({ data: { followerId: user.id, followingId } });

    // Create Notification
    await prisma.notification.create({
      data: { type: "FOLLOW", userId: followingId, actorId: user.id }
    });
  }
  revalidatePath("/");
}

export async function searchYoutube(query: string) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YouTube API 설정이 누락되었습니다.");

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=5&q=${encodeURIComponent(query)}&type=video&videoEmbeddable=true&key=${apiKey}`
  );
  
  if (!res.ok) {
    throw new Error("YouTube 검색에 실패했습니다.");
  }
  
  const data = await res.json();
  
  return data.items.map((item: any) => ({
    id: item.id.videoId,
    title: item.snippet.title,
    artist: item.snippet.channelTitle,
    thumbnail: item.snippet.thumbnails.high.url,
  }));
}

export async function getMyFollowing() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return [];
  
  const me = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      following: {
        include: { following: true }
      }
    }
  });

  if (!me) return [];

  return me.following.map(f => ({
    id: f.following.id,
    name: f.following.name || "익명 사용자",
    image: f.following.image || `https://i.pravatar.cc/150?u=${f.following.id}`,
  }));
}

export async function deletePost(postId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) throw new Error("로그인이 필요합니다.");

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) throw new Error("사용자를 찾을 수 없습니다.");

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) throw new Error("게시글이 존재하지 않습니다.");
  if (post.userId !== user.id) throw new Error("자신이 작성한 글만 삭제할 수 있습니다.");

  await prisma.post.delete({ where: { id: postId } });
  revalidatePath("/");
  revalidatePath("/profile");
}

export async function updateProfileImage(newUrl: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) throw new Error("로그인이 필요합니다.");

  if (newUrl && !newUrl.startsWith("http")) {
    throw new Error("유효한 웹 이미지 링크(http...)를 입력해주세요.");
  }

  await prisma.user.update({
    where: { email: session.user.email },
    data: { image: newUrl }
  });

  revalidatePath("/");
  revalidatePath("/profile");
}

export async function getNotifications() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return [];

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return [];

  return await prisma.notification.findMany({
    where: { userId: user.id },
    include: {
      actor: { select: { id: true, name: true, image: true } },
      post: { select: { id: true, title: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 30
  });
}

export async function markNotificationsAsRead() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return;

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return;

  await prisma.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true }
  });
}
