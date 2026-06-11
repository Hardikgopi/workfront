import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyDRvCCBqs5j7Ibb8fG5iAPL2BU6ndCfmaA",
  authDomain: "laravel-backend-a638e.firebaseapp.com",
  projectId: "laravel-backend-a638e",
  storageBucket: "laravel-backend-a638e.firebasestorage.app",
  messagingSenderId: "807293646973",
  appId: "1:807293646973:web:11fae5188ea04335569914",
  measurementId: "G-5F5NLV8JXX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestForToken = async () => {
  try {
    const currentToken = await getToken(messaging, {
      vapidKey: "BOyNhn4DWNZoMAKMdkTcIM8yXRlGEDnBwLy9gMowV1tPpyNm-CV9EzKzbNDEwGwZnpL913ICRqC9-zeRY6InewI",
    });
    if (currentToken) {
      console.log("FCM Token:", currentToken);
      // You can send this token to your server here
      return currentToken;
    } else {
      console.log("No registration token available. Request permission to generate one.");
    }
  } catch (err) {
    console.log("An error occurred while retrieving token. ", err);
  }
};

export const onMessageListener = (callback) =>
  onMessage(messaging, (payload) => {
    console.log("Foreground message received:", payload);
    callback(payload);
  });

export { messaging };
