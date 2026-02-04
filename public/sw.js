// This file runs even when our site is closed.

self.addEventListener("push", function (event) {
    if (!event.data) return;

    const data = event.data.json();

    const options = {
        body: data.body,
        icon: "vite.svg",
        badge: "vite.svg",
        vibrate: [200, 100, 200],
        data: {
            url: data.url,
        },
        actions: [
            {
                action: "open",
                title: "Open Chat"
            }
        ]
    };

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then((clientsArr) => {
            // Send notification only if chat is not already open
            console.log("Clients: ", clientsArr);
            const isChatOpen = clientsArr.some(client => client.url.includes(data.url) && client.focused);

            if (isChatOpen) return;

            return self.registration.showNotification(data.title, options);
        })
    )
});

self.addEventListener("notificationclick", function (event) {
    event.notification.close();
    const url = event.notification.data.url;

    event.waitUntil(
        clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientsArr) => {
            for (const client of clientsArr) {
                if (client.url.includes(url) && "focus" in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) return clients.openWindow(url);
        })
    );
});