import Navbar from "@/components/Navbar";
import ClientFeed from "@/components/ClientFeed";
import { getFeedPosts, getTopCurators, getMyFollowing } from "@/app/actions";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const posts = await getFeedPosts();
  const userCount = await prisma.user.count();
  const topCurators = await getTopCurators();
  const myFollowing = await getMyFollowing();

  return (
    <main className="flex-1 w-full flex flex-col items-center">
      <Navbar />
      <div className="container mx-auto px-4 lg:px-8 max-w-6xl pb-24">
        <ClientFeed 
          initialPosts={posts} 
          userCount={userCount} 
          topCurators={topCurators} 
          myFollowing={myFollowing}
        />
      </div>
    </main>
  );
}
