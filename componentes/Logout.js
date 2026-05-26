import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebaseConfig';

export default function Logout() {
  useEffect(() => {
    signOut(auth);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d0d1a' }}>
      <ActivityIndicator size="large" color="#c8a951" />
      <Text style={{ color: '#c8a951', marginTop: 12, fontSize: 14 }}>Cerrando sesión...</Text>
    </View>
  );
}