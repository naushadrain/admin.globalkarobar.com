import { Menu, Bell, X } from "lucide-react";
import { useEffect, useState } from "react";
import { TOKEN_NAME } from "../constant/constant";
import { decodeToken } from "../utils/validateToken";
import {
    requestNotificationPermission,
    listenToForegroundMessages,
    subscribeToNotifications,
    type AppNotification,
    fetchNotifications,
    markAsReadApi,
    markAllAsReadApi,
    deleteNotificationApi,
    deleteAllNotificationsApi
} from "../notification";
import { useQueryClient } from "@tanstack/react-query";
import { ENDPOINT } from "../constant/endpoint";

export default function AdminNavbar({
    isFullWidth,
    setIsFullWidth
}: {
    isFullWidth: boolean;
    setIsFullWidth: React.Dispatch<React.SetStateAction<boolean>>;
}) {
    const user = decodeToken(localStorage.getItem(TOKEN_NAME) || "");
    const title = user?.email || "Admin";
    const queryClient = useQueryClient();
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    const [open, setOpen] = useState(false);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    const greeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 18) return "Good Afternoon";
        return "Good Evening";
    };

    useEffect(() => {
        requestNotificationPermission();
        listenToForegroundMessages();

        // 🔥 Live Firebase
        subscribeToNotifications((n) => {
            setNotifications(prev => {
                if (prev.find(p => p._id === n._id)) return prev;
                return [n, ...prev];
            });
        });

    }, []);

    const handleNotificationClick = async (notificationId: string) => {
        try {
            await markAsReadApi(notificationId);
            await queryClient.invalidateQueries({ queryKey: [ENDPOINT.notification] });
            setNotifications((prev) =>
                prev.map((n) =>
                    n._id === notificationId ? { ...n, isRead: true } : n
                )
            );

        } catch (error) {
            console.error("Failed to mark as read", error);
        }
    };


    const loadNotifications = async (pageNo = 1) => {
        if (loading || !hasMore) return;

        setLoading(true);
        const data = await fetchNotifications();

        setNotifications(prev =>
            pageNo === 1 ? data.notifications : [...prev, ...data.notifications]
        );

        setHasMore(pageNo < data.pagination.pages);
        setLoading(false);
    };

    useEffect(() => {
        requestNotificationPermission();
        listenToForegroundMessages();
        loadNotifications(1);

        subscribeToNotifications((n) => {
            setNotifications(prev => [n, ...prev]);
        });
    }, []);

    const handleMarkAllAsRead = async () => {
        try {
            const unreadIds = notifications
                .filter(n => !n.isRead)
                .map(n => n._id);

            if (unreadIds.length === 0) return;

            // 🔥 Call API
            await markAllAsReadApi(unreadIds);

            // 🔥 Update UI instantly
            setNotifications(prev =>
                prev.map(n => ({ ...n, isRead: true }))
            );

            // 🔥 Sync react-query cache (if used elsewhere)
            await queryClient.invalidateQueries({ queryKey: [ENDPOINT.notification] });

        } catch (err) {
            console.error("Failed to mark all as read", err);
        }
    };

    const handleDeleteNotification = async (id: string) => {
        try {
            await deleteNotificationApi(id);

            // Remove from UI
            setNotifications(prev => prev.filter(n => n._id !== id));

            await queryClient.invalidateQueries({ queryKey: [ENDPOINT.notification] });

        } catch (err) {
            console.error("Failed to delete notification", err);
        }
    };

    const handleDeleteAllNotifications = async () => {
        try {
            const ids = notifications.map(n => n._id);
            if (ids.length === 0) return;

            await deleteAllNotificationsApi(ids);

            // Clear UI
            setNotifications([]);

            await queryClient.invalidateQueries({ queryKey: [ENDPOINT.notification] });

        } catch (err) {
            console.error("Failed to delete all notifications", err);
        }
    };


    return (
        <>
            <nav className="bg-white py-6 px-6 shadow-md flex justify-between items-center">
                <div className="flex gap-4 items-center">
                    <button onClick={() => setIsFullWidth(!isFullWidth)}>
                        <Menu className="w-6 h-6 text-gray-600" />
                    </button>

                    <h1 className="text-[16px] font-semibold text-gray-700">
                        {title}
                        <span className="text-gray-500 ml-2">{greeting()}</span>
                    </h1>
                </div>

                {/* 🔔 Notification Bell */}
                <div className="flex gap-4 items-center">
                    <div className="relative cursor-pointer" onClick={() => setOpen(true)}>
                        <Bell className="w-6 h-6 text-gray-600" />

                        {unreadCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                {unreadCount}
                            </span>
                        )}
                    </div>

                    <div>
                        <h2 className="text-sm text-gray-600">{user?.role}</h2>
                    </div>
                </div>
            </nav>

            {/* 🔥 Modal */}
            {open && (
                <div className="fixed inset-0 bg-black/30 z-50 flex justify-end">
                    <div className="bg-white w-[400px] h-full shadow-xl p-4 flex flex-col">
                        <div className="flex justify-between items-center border-b border-gray-300 pb-3">
                            <h2 className="font-semibold text-lg">Notifications</h2>
                            <div className="flex gap-3">
                                <button
                                    className="cursor-pointer text-orange-600 disabled:text-orange-300"
                                    disabled={unreadCount === 0}
                                    onClick={handleMarkAllAsRead}
                                >
                                    Mark all as read
                                </button>

                                <button
                                    className="cursor-pointer text-red-600"
                                    onClick={handleDeleteAllNotifications}
                                >
                                    Clear all
                                </button>

                                <button className="cursor-pointer" onClick={() => setOpen(false)}>
                                    <X />
                                </button>
                            </div>

                        </div>

                        <div
                            className="flex-1 overflow-y-auto mt-4 space-y-3"
                            onScroll={(e) => {
                                const el = e.currentTarget;
                                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) {
                                    if (hasMore && !loading) {
                                        setPage(p => {
                                            const next = p + 1;
                                            loadNotifications(next);
                                            return next;
                                        });
                                    }
                                }
                            }}
                        >


                            {notifications.map((n:any) => (
                                <div
                                    key={n._id}
                                    className={`p-3 rounded-lg border border-gray-300 transition
    ${n.isRead ? "bg-gray-50" : "bg-orange-50 border-orange-200"}`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div
                                            onClick={() => handleNotificationClick(n._id)}
                                            className="flex-1 cursor-pointer"
                                        >
                                            <p className="font-semibold">{n.title}</p>
                                            <p className="text-sm text-gray-600">{n.body}</p>
                                               <p className="text-xs text-gray-400 mt-1">{new Date(n.updatedAt).toLocaleString()}</p>
                                        </div>

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteNotification(n._id);
                                            }}
                                            className="cursor-pointer text-red-500 text-xs hover:text-red-700 ml-2"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </div>
                            ))}


                            {loading && (
                                <p className="text-center text-sm text-gray-400 py-3">
                                    Loading more…
                                </p>
                            )}

                            {!hasMore && (
                                <p className="text-center text-xs text-gray-400 py-3">
                                    No more notifications
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
