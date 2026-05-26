import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  Alert, StyleSheet, ScrollView, ActivityIndicator
} from 'react-native';
import { auth, db } from '../firebase/firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export default function Perfil() {
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState('');
  const [telefono, setTelefono] = useState('');
  const [peliculaFavorita, setPeliculaFavorita] = useState('');
  const [aciertos, setAciertos] = useState(0);
  const [errores, setErrores] = useState(0);
  const [cargando, setCargando] = useState(true);

  const uid = auth.currentUser?.uid;
  const correo = auth.currentUser?.email;

  useEffect(() => {
    if (!uid) return;
    const traerDatos = async () => {
      const docRef = doc(db, 'usuarios', uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        setNombre(data.nombre || '');
        setFecha(data.fecha || '');
        setTelefono(data.telefono || '');
        setPeliculaFavorita(data.peliculaFavorita || '');
        setAciertos(data.aciertos || 0);
        setErrores(data.errores || 0);
      }
      setCargando(false);
    };
    traerDatos();
  }, [uid]);

  const actualizar = async () => {
    try {
      await updateDoc(doc(db, 'usuarios', uid), {
        nombre, fecha, telefono, peliculaFavorita,
      });
      Alert.alert('✅ Guardado', 'Perfil actualizado correctamente.');
    } catch (e) {
      Alert.alert('Error', 'No se pudo actualizar el perfil.');
    }
  };

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#c8a951" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>👤 Mi Perfil</Text>

      {/* Stats del juego */}
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Estadísticas del Juego</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{aciertos}</Text>
            <Text style={styles.statLabel}>✅ Aciertos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{errores}</Text>
            <Text style={styles.statLabel}>❌ Errores</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>
              {aciertos + errores > 0
                ? Math.round((aciertos / (aciertos + errores)) * 100)
                : 0}%
            </Text>
            <Text style={styles.statLabel}>🎯 Precisión</Text>
          </View>
        </View>
      </View>

      {/* Datos del usuario */}
      <Text style={styles.label}>Nombre</Text>
      <TextInput
        style={styles.input}
        value={nombre}
        onChangeText={setNombre}
        placeholder="Tu nombre"
        placeholderTextColor="#8888aa"
      />

      <Text style={styles.label}>Correo</Text>
      <View style={styles.inputDeshabilitado}>
        <Text style={styles.inputDeshabilitadoTexto}>{correo}</Text>
      </View>

      <Text style={styles.label}>Fecha de nacimiento</Text>
      <TextInput
        style={styles.input}
        value={fecha}
        onChangeText={setFecha}
        placeholder="YYYY-MM-DD"
        placeholderTextColor="#8888aa"
      />

      <Text style={styles.label}>Teléfono</Text>
      <TextInput
        style={styles.input}
        value={telefono}
        onChangeText={setTelefono}
        placeholder="Tu teléfono"
        placeholderTextColor="#8888aa"
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Película Ghibli favorita</Text>
      <TextInput
        style={styles.input}
        value={peliculaFavorita}
        onChangeText={setPeliculaFavorita}
        placeholder="Ej: El viaje de Chihiro"
        placeholderTextColor="#8888aa"
      />

      <TouchableOpacity style={styles.boton} onPress={actualizar}>
        <Text style={styles.botonTexto}>Guardar cambios</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexGrow: 1,
    backgroundColor: '#0d0d1a',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0d0d1a',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#c8a951',
    textAlign: 'center',
    marginBottom: 20,
  },
  statsCard: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#c8a951',
  },
  statsTitle: {
    color: '#c8a951',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNum: {
    color: '#c8a951',
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#aaaacc',
    fontSize: 12,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#2a2a5a',
  },
  label: {
    color: '#aaaacc',
    fontSize: 12,
    marginBottom: 6,
    marginLeft: 2,
  },
  input: {
    backgroundColor: '#16213e',
    color: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2a2a5a',
  },
  inputDeshabilitado: {
    backgroundColor: '#0f1a2e',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1a1a3a',
  },
  inputDeshabilitadoTexto: {
    color: '#666688',
    fontSize: 15,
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
});