// Import the functions you need from the SDKs you need

import Axios from 'axios';
import { getAnalytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage,isSupported } from 'firebase/messaging';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const vapidKey = 'BIfArU7Gu7ojFsEiWW2SswPdr-f3fjyMM25yabsp_7C_jjPRQGpDF3MUNllfHAmcpyYoXt0XN_PmwkTqK0mBNk4';

const firebaseConfig = {
  apiKey: 'AIzaSyD8Dd84kfzKIozd463qoikwIqa39lIOKQc',
  authDomain: 'logsmaster-notification.firebaseapp.com',
  projectId: 'logsmaster-notification',
  storageBucket: 'logsmaster-notification.appspot.com',
  messagingSenderId: '440813640093',
  appId: '1:440813640093:web:e3635bba6ed0a4469c3774',
  measurementId: 'G-PC5ZHGDV3C'
};

const httpClient = Axios.create({
  // baseURL: `http://localhost:5008/api`,
  baseURL: `https://notifyws.logsmaster.com.vn/api`,
  timeout: 5000
});

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const analytics = getAnalytics(firebaseApp);
let messaging = null;

// Kiểm tra xem trình duyệt có hỗ trợ Messaging không (Chỉ true khi có HTTPS hoặc localhost)
// Hàm async này giúp tránh crash ngay lúc khởi tạo
const initMessaging = async () => {
  try {
    // Hàm này trả về Promise<boolean>, giúp check xem trình duyệt có hỗ trợ không
    const supported = await isSupported(); 
    if (supported) {
      messaging = getMessaging(firebaseApp);
    } else {
      console.warn('Firebase Messaging không được hỗ trợ (HTTP hoặc Incognito).');
    }
  } catch (err) {
    console.error('Lỗi khởi tạo Messaging:', err);
  }
};

initMessaging();

export const getFirebaseToken = async () => {
    if (!messaging) return null;

 try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const currentToken = await getToken(messaging, { vapidKey });
      if (currentToken) {
        console.log('FCM Token:', currentToken);
        localStorage.setItem('fcmToken', currentToken);
        return currentToken;
      } else {
        console.log('Không lấy được Token.');
        return null;
      }
    }
  } catch (err) {
    console.log('Lỗi khi lấy Token (Thường do sai VapidKey hoặc chưa add Domain):', err);
    return null;
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    // Check kỹ trước khi gọi
    if (messaging) {
      onMessage(messaging, (payload) => {
        resolve(payload);
      });
      
      // Đoạn này xử lý serviceWorker an toàn
      if ('serviceWorker' in navigator && navigator.serviceWorker) {
        navigator.serviceWorker.addEventListener('message', (event) => {
            // Log nhẹ để debug
            // console.log("SW Message:", event);
        });
      }
    } else {
      // Nếu không hỗ trợ thì resolve luôn để app không treo
      resolve(null);
    }
  });

export const registerTopicFirebase = async (payload) => {
  if (!messaging) return; // Check an toàn

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const currentToken = await getToken(messaging, { vapidKey });
      if (currentToken) {
        localStorage.setItem('fcmToken', currentToken);
        httpClient.post('/token/register', {
          ...payload,
          fb_token: currentToken
        });
      }
    }
  } catch (err) {
    console.log('Lỗi register topic:', err);
  }
};

export const NOTIFICATION_WS_URLS = {
  SEND_TO_USER: '/commons/sendToUser',
  SEND_TO_GROUP: '/commons/sendToGroup'
};

export const pushNotification = (payload, endpoint) => {
  const { title, message, data, send_user_ids, group_user_ids } = payload;
  const notification = {
    mess: {
      title: `Logsmaster - ${title}`,
      body: message
    },
    data,
    user_id: +localStorage.getItem('employeeInfoId'),
    db_id: +localStorage.getItem('companyId'),
    send_user_ids: send_user_ids ?? [],
    group_user_ids: group_user_ids ?? []
  };
  httpClient.post(endpoint, notification);
};

export const unsubcribeToken = () => {
  const token = localStorage.getItem('fcmToken');
  if(token) {
      httpClient.post(`/token/unSubscribe`, {
        fb_token: token,
        user_id: +localStorage.getItem('employeeInfoId'),
        db_id: +localStorage.getItem('companyId')
      });
  }
};

export { messaging, analytics };

export default firebaseApp;
