import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
 
const firebaseConfig = {
  apiKey: "AIzaSyCAxrm5ipRi-XQfuRJHkfrRjyuPewcfZko",
  authDomain: "ghibliapp-95c07.firebaseapp.com",
  projectId: "ghibliapp-95c07",
  storageBucket: "ghibliapp-95c07.firebasestorage.app",
  messagingSenderId: "126917095802",
  appId: "1:126917095802:web:752fab88e8dea37b2a26c3",
  measurementId: "G-HECPBJFJ6E"
};
 
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
 
export { auth, db };