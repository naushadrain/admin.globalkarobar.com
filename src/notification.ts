import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "./firebase";
import { saveFcmToken } from "./services/fcmtoken";
import { FIREBASE_CONFIG, TOKEN_NAME } from "./constant/constant";
import { decodeToken } from "./utils/validateToken";
import apiClient from "./services/request";


export interface AppNotification {
    _id: string;
    title: string;
    body: string;
    date: string;
    isRead: boolean;
    updatedAt?: string;
}

const listeners: ((n: AppNotification) => void)[] = [];

export const subscribeToNotifications = (cb: (n: AppNotification) => void) => {
    listeners.push(cb);
};

export const requestNotificationPermission = async () => {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return;

    await getToken(messaging, {
        vapidKey: FIREBASE_CONFIG.vapidKey
    });
};

export const listenToForegroundMessages = () => {
    onMessage(messaging, (payload) => {
        const notification: AppNotification = {
            _id: payload.data?.id || crypto.randomUUID(),
            title: payload.notification?.title || "New notification",
            body: payload.notification?.body || "",
            date: new Date().toISOString(),
            isRead: false,
            
        };

        listeners.forEach((cb) => cb(notification));
    });
};

export const getAndStoreFcmToken = async () => {
    try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") return;

        const token = await getToken(messaging, {
            vapidKey: FIREBASE_CONFIG.vapidKey
        });
        const user = decodeToken(localStorage.getItem(TOKEN_NAME) || "");
        if (token) {
            console.log("FCM Token:", token);
            await saveFcmToken(token, user?.id || "");
        }
    } catch (err) {
        console.error("FCM error", err);
    }
};

export const fetchNotifications = async () => {
    const res = await apiClient.get("/notification");
    return res?.data?.data || [];
};

export const markAsReadApi = async (notificationId: string) => {
    return apiClient.patch(`/notification/${notificationId}`, {
        isRead: true
    });
};


export const markAllAsReadApi = async (ids: string[]) => {
    return apiClient.patch("/bulkread", {
        ids
    });
};

export const deleteNotificationApi = async (notificationId: string) => {
    return apiClient.delete(`/notification`, {
        data: {
            id: [notificationId]
        }
    });
};

export const deleteAllNotificationsApi = async (notificationIds: string[]) => {
    return apiClient.delete(`/notification`, {
        data: {
            id:notificationIds
        }
    });
};