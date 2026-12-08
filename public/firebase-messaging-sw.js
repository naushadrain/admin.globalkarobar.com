importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js");

firebase.initializeApp({
    apiKey: "AIzaSyAIcD7KaZNX0fnkPiBWzVzGnd-mnkctsUU",
    authDomain: "globalkarobar-d213c.firebaseapp.com",
    projectId: "globalkarobar-d213c",
    storageBucket: "globalkarobar-d213c.firebasestorage.app",
    messagingSenderId: "651907353896",
    appId: "1:651907353896:web:726835d5e3cf50016a141d",
    measurementId: "G-CMFGRBJ8HB"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log("Background message", payload);

    self.registration.showNotification(payload.notification.title, {
        body: payload.notification.body,
        icon: "/logo192.png"
    });
});

