// Scripts for firebase and firebase messaging
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in the messagingSenderId.
const firebaseConfig = {
  "projectId": "studio-5064991756-5f918",
  "appId": "1:618593044289:web:1507f8e9b0e2da7e7bc3c0",
  "storageBucket": "studio-5064991756-5f918.firebasestorage.app",
  "apiKey": "AIzaSyAM_tsIupoaiXtuWsOitEUDibNUDxy91is",
  "authDomain": "studio-5064991756-5f918.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "618593044289"
};

firebase.initializeApp(firebaseConfig);


// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  console.log('Received background message ', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
  };

  self.registration.showNotification(notificationTitle,
    notificationOptions);
});
