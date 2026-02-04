import { useEffect } from "react";
import { registerServiceWorker, subscribeToPush } from "../services/pushNotificationService";

export const usePushNotifications = (userId: number | null) => {
    useEffect(() => {
        console.log("usePushNotifications handler!!!");
        if (!userId) return;

        const initPush = async () => {
            try {
                const permission = await Notification.requestPermission();
                if (permission !== "granted") return;

                await registerServiceWorker();
                await subscribeToPush(userId);

                console.log("Push notifications enabled.");
            } catch (error) {
                console.error("Push setup failed.", error);
            }
        };

        initPush();
    }, [userId]);
};