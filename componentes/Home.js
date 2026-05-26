import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  Image, TouchableOpacity, ActivityIndicator, TextInput
} from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

// Colores temáticos por película (basados en el ambiente visual de cada film)
const COLORES_PELICULA = {
  'Castle in the Sky':         { fondo: '#1a3a5c', acento: '#4a9eed', texto: '#b8d4f0' },
  "Nausicaä of the Valley of the Wind": { fondo: '#1a3320', acento: '#4caf50', texto: '#a8d8a8' },
  'My Neighbor Totoro':        { fondo: '#1e4d2b', acento: '#66bb6a', texto: '#c8e6c9' },
  "Kiki's Delivery Service":   { fondo: '#2d1b4e', acento: '#9c27b0', texto: '#ce93d8' },
  'Only Yesterday':            { fondo: '#4a2c0a', acento: '#ff8f00', texto: '#ffcc80' },
  'Porco Rosso':               { fondo: '#1a237e', acento: '#5c6bc0', texto: '#9fa8da' },
  'Pom Poko':                  { fondo: '#33691e', acento: '#8bc34a', texto: '#dcedc8' },
  'Whisper of the Heart':      { fondo: '#4a1942', acento: '#e91e63', texto: '#f48fb1' },
  'Princess Mononoke':         { fondo: '#1b2a1a', acento: '#388e3c', texto: '#a5d6a7' },
  "My Neighbors the Yamadas":  { fondo: '#1a237e', acento: '#42a5f5', texto: '#bbdefb' },
  'Spirited Away':             { fondo: '#2e1a47', acento: '#7b1fa2', texto: '#e1bee7' },
  "The Cat Returns":           { fondo: '#1a237e', acento: '#1e88e5', texto: '#bbdefb' },
  'Howl\'s Moving Castle':     { fondo: '#4e342e', acento: '#ff7043', texto: '#ffccbc' },
  'Tales from Earthsea':       { fondo: '#1a3a2a', acento: '#00897b', texto: '#b2dfdb' },
  'Ponyo':                     { fondo: '#01579b', acento: '#0288d1', texto: '#b3e5fc' },
  'Arrietty':                  { fondo: '#1b5e20', acento: '#43a047', texto: '#c8e6c9' },
  'The Tale of the Princess Kaguya': { fondo: '#1a1a2e', acento: '#c8a951', texto: '#fff3cd' },
  'The Wind Rises':            { fondo: '#01579b', acento: '#039be5', texto: '#b3e5fc' },
  'When Marnie Was There':     { fondo: '#0d47a1', acento: '#1976d2', texto: '#bbdefb' },
  'The Red Turtle':            { fondo: '#1b3a2e', acento: '#00796b', texto: '#b2dfdb' },
  'default':                   { fondo: '#1a1a2e', acento: '#c8a951', texto: '#ffffff' },
};

function getColorPelicula(titulo) {
  return COLORES_PELICULA[titulo] || COLORES_PELICULA['default'];
}

export default function Home() {
  const [peliculas, setPeliculas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [expandida, setExpandida] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // Primero intentamos cargar desde Firebase
        const snap = await getDocs(collection(db, 'peliculas'));
        if (!snap.empty) {
          const datos = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          setPeliculas(datos);
        } else {
          // Si Firebase está vacío, traemos de la API
          const res = await fetch('https://ghibliapi.vercel.app/films/');
          const json = await res.json();
          setPeliculas(json);
        }
      } catch (error) {
        console.error('Error cargando películas:', error);
        // Fallback a la API si hay error en Firebase
        const res = await fetch('https://ghibliapi.vercel.app/films/');
        const json = await res.json();
        setPeliculas(json);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, []);

  const peliculasFiltradas = peliculas.filter(p =>
    (p.title || p.titulo || '').toLowerCase().includes(busqueda.toLowerCase())
  );

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#c8a951" />
        <Text style={styles.cargandoTexto}>Cargando el universo Ghibli...</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>🎥 Películas Ghibli</Text>

      <TextInput
        style={styles.buscador}
        placeholder="Buscar película..."
        placeholderTextColor="#8888aa"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {peliculasFiltradas.map((pelicula, index) => {
          const titulo = pelicula.title || pelicula.titulo || 'Sin título';
          const colores = getColorPelicula(titulo);
          const estaExpandida = expandida === index;

          return (
            <TouchableOpacity
              key={pelicula.id || index}
              style={[styles.tarjeta, { backgroundColor: colores.fondo, borderColor: colores.acento }]}
              onPress={() => setExpandida(estaExpandida ? null : index)}
              activeOpacity={0.85}
            >
              {/* Imagen del personaje o imagen de la película */}
              {pelicula.movie_banner || pelicula.image ? (
                <Image
                  source={{ uri: pelicula.movie_banner || pelicula.image }}
                  style={styles.banner}
                  resizeMode="cover"
                />
              ) : null}

              <View style={styles.tarjetaContenido}>
                <Text style={[styles.nombrePelicula, { color: colores.acento }]}>
                  {titulo}
                </Text>
                <Text style={[styles.director, { color: colores.texto }]}>
                  Dir: {pelicula.director || 'Desconocido'} • {pelicula.release_date || pelicula.anio || ''}
                </Text>

                {estaExpandida && (
                  <View>
                    <Text style={[styles.descripcion, { color: colores.texto }]}>
                      {pelicula.description || pelicula.descripcion || 'Sin descripción disponible.'}
                    </Text>
                    {pelicula.rt_score && (
                      <Text style={[styles.score, { color: colores.acento }]}>
                        🍅 Rotten Tomatoes: {pelicula.rt_score}%
                      </Text>
                    )}
                    {pelicula.running_time && (
                      <Text style={[styles.score, { color: colores.texto }]}>
                        ⏱ Duración: {pelicula.running_time} min
                      </Text>
                    )}
                  </View>
                )}

                <Text style={[styles.verMas, { color: colores.acento }]}>
                  {estaExpandida ? '▲ Ver menos' : '▼ Ver más'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#0d0d1a',
    paddingTop: 50,
    paddingHorizontal: 12,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0d0d1a',
  },
  cargandoTexto: {
    color: '#c8a951',
    marginTop: 12,
    fontSize: 14,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#c8a951',
    textAlign: 'center',
    marginBottom: 12,
  },
  buscador: {
    backgroundColor: '#16213e',
    color: '#e0e0e0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#c8a951',
  },
  tarjeta: {
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  banner: {
    width: '100%',
    height: 120,
  },
  tarjetaContenido: {
    padding: 14,
  },
  nombrePelicula: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  director: {
    fontSize: 13,
    marginBottom: 6,
    opacity: 0.85,
  },
  descripcion: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    opacity: 0.9,
  },
  score: {
    fontSize: 13,
    marginTop: 6,
    fontWeight: '600',
  },
  verMas: {
    fontSize: 12,
    marginTop: 8,
    fontWeight: 'bold',
  },
});