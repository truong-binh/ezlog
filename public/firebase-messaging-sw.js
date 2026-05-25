// Scripts for firebase and firebase messaging
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing the generated config
var firebaseConfig = {
  apiKey: 'AIzaSyD8Dd84kfzKIozd463qoikwIqa39lIOKQc',
  authDomain: 'logsmaster-notification.firebaseapp.com',
  projectId: 'logsmaster-notification',
  storageBucket: 'logsmaster-notification.appspot.com',
  messagingSenderId: '440813640093',
  appId: '1:440813640093:web:e3635bba6ed0a4469c3774',
  measurementId: 'G-PC5ZHGDV3C'
};

firebase.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log('Received background message ', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
