import React, { useState } from 'react';
import {
  View, TextInput, Text, StyleSheet, Alert,
  TouchableOpacity, ScrollView
} from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/firebaseConfig';
import { useNavigation } from '@react-navigation/native';

export default function Registro() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [fecha, setFecha] = useState('');
  const [telefono, setTelefono] = useState('');
  const navigation = useNavigation();

  const handleRegistro = async () => {
    if (!nombre || !correo || !contrasena) {
      Alert.alert('Campos requeridos', 'Nombre, correo y contraseña son obligatorios.');
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, correo, contrasena);
      const user = userCredential.user;

      await setDoc(doc(db, 'usuarios', user.uid), {
        uid: user.uid,
        nombre,
        correo,
        fecha,
        telefono,
        aciertos: 0,
        errores: 0,
        peliculaFavorita: '',
      });

      Alert.alert('¡Bienvenido!', 'Cuenta creada exitosamente.');
      navigation.navigate('Iniciar Sesión');
    } catch (error) {
      Alert.alert('Error al registrarse', error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.titulo}>🎬 Crear Cuenta</Text>
        <Text style={styles.subtitulo}>Únete al universo Ghibli</Text>

        <TextInput
          placeholder="Nombre completo"
          placeholderTextColor="#8888aa"
          value={nombre}
          onChangeText={setNombre}
          style={styles.input}
        />
        <TextInput
          placeholder="Correo electrónico"
          placeholderTextColor="#8888aa"
          value={correo}
          onChangeText={setCorreo}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          placeholder="Contraseña (mín. 6 caracteres)"
          placeholderTextColor="#8888aa"
          value={contrasena}
          onChangeText={setContrasena}
          style={styles.input}
          secureTextEntry
        />
        <TextInput
          placeholder="Fecha de nacimiento (YYYY-MM-DD)"
          placeholderTextColor="#8888aa"
          value={fecha}
          onChangeText={setFecha}
          style={styles.input}
        />
        <TextInput
          placeholder="Teléfono (opcional)"
          placeholderTextColor="#8888aa"
          value={telefono}
          onChangeText={setTelefono}
          style={styles.input}
          keyboardType="phone-pad"
        />

        <TouchableOpacity style={styles.boton} onPress={handleRegistro}>
          <Text style={styles.botonTexto}>Registrarme</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botonSecundario}
          onPress={() => navigation.navigate('Iniciar Sesión')}
        >
          <Text style={styles.botonSecundarioTexto}>¿Ya tienes cuenta? Inicia sesión</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#16213e',
    borderRadius: 20,
    padding: 30,
    borderWidth: 1,
    borderColor: '#c8a951',
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#c8a951',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 14,
    color: '#aaaacc',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#0f3460',
    color: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2a2a5a',
  },
  boton: {
    backgroundColor: '#c8a951',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  botonTexto: {
    color: '#1a1a2e',
    fontWeight: 'bold',
    fontSize: 16,
  },
  botonSecundario: {
    marginTop: 16,
    alignItems: 'center',
  },
  botonSecundarioTexto: {
    color: '#8888cc',
    fontSize: 14,
  },
});