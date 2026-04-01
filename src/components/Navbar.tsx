"use client";

import { Music, Search, User, LogOut } from "lucide-react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import NotificationBell from "./NotificationBell";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full glass border-b border-border/40 mb-8 transition-all">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
            <Music className="w-6 h-6 text-primary" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            MusicHub
          </span>
        </Link>
        
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="장르, 아티스트, 혹은 곡명으로 검색..."
              className="w-full bg-secondary/50 border border-border/50 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-foreground/40"
            />
          </div>
        </form>

        <div className="flex items-center gap-4">
          {session?.user && <NotificationBell />}
          
          {session?.user ? (
            <div className="flex items-center gap-3 ml-2 border-l border-border/50 pl-4">
              <Link href="/profile" className="flex items-center gap-2 group cursor-pointer transition-all hover:bg-secondary/50 p-1.5 pr-3 rounded-full">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-accent p-[2px] transition-transform group-hover:scale-105 shadow-sm">
                  <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
                    {session.user.image ? (
                      <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-primary">{session.user.name?.charAt(0) || "U"}</span>
                    )}
                  </div>
                </div>
                <span className="text-sm font-semibold hidden md:block group-hover:text-primary transition-colors">{session.user.name}</span>
              </Link>
              <button 
                onClick={() => signOut()}
                className="p-2 text-foreground/70 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                title="로그아웃"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link 
              href="/login"
              className="ml-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
