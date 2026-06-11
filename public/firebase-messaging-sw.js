importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyDRvCCBqs5j7Ibb8fG5iAPL2BU6ndCfmaA",
  authDomain: "laravel-backend-a638e.firebaseapp.com",
  projectId: "laravel-backend-a638e",
  storageBucket: "laravel-backend-a638e.firebasestorage.app",
  messagingSenderId: "807293646973",
  appId: "1:807293646973:web:11fae5188ea04335569914",
  measurementId: "G-5F5NLV8JXX"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.image || '/firebase-logo.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
