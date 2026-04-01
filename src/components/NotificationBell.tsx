"use client";

import { Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { getNotifications, markNotificationsAsRead } from "@/app/actions";
import Link from "next/link";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  
  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await getNotifications();
      setNotifications(data || []);
    } catch(e) {
      // ignore
    }
  };

  const handleOpen = async () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0) {
      await markNotificationsAsRead();
      // Optimistically update
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button 
        onClick={handleOpen}
        className="p-2 rounded-full hover:bg-secondary transition-colors relative"
      >
        <Bell className="w-5 h-5 text-foreground/80" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent rounded-full border-2 border-background animate-pulse"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-background border border-border/50 rounded-2xl shadow-2xl overflow-hidden animate-fade-in z-50">
          <div className="p-4 border-b border-border/50 bg-secondary/20">
            <h3 className="font-bold text-sm">알림 ({unreadCount}개 안 읽음)</h3>
          </div>
          <div className="max-h-[24rem] overflow-y-auto w-full">
            {notifications.length > 0 ? (
              notifications.map((notif: any) => (
                <div key={notif.id} className={`p-4 border-b border-border/20 hover:bg-secondary/30 transition-colors ${!notif.read ? "bg-primary/5" : ""}`}>
                  <div className="flex gap-3">
                    <Link href={`/user/${notif.actor.id}`} className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-border">
                      <img src={notif.actor.image || `https://i.pravatar.cc/150?u=${notif.actor.id}`} className="w-full h-full object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <Link href={`/user/${notif.actor.id}`} className="font-bold hover:underline">{notif.actor.name || "익명"}</Link>님이
                        {notif.type === "FOLLOW" && " 회원님을 팔로우했습니다."}
                        {notif.type === "LIKE" && " 회원님의 게시물에 하트를 눌렀습니다."}
                        {notif.type === "COMMENT" && " 회원님의 게시물에 댓글을 남겼습니다."}
                      </p>
                      {notif.post?.title && (
                        <p className="text-xs text-foreground/50 truncate mt-1 break-all">"{notif.post.title}"</p>
                      )}
                      <p className="text-[10px] text-foreground/40 mt-1">
                        {new Date(notif.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-foreground/50 text-sm">
                새로운 알림이 없습니다.
              </div>
            )}
          </div>
        </div>
      )}
      
      {isOpen && (
        <div className="fixed inset-0 z-40 -mt-16" onClick={() => setIsOpen(false)}></div>
      )}
    </div>
  );
}
