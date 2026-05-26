import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  ScrollView, ActivityIndicator, TextInput
} from 'react-native';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

const TEMAS_PELICULA = {
  'Castle in the Sky':         { bg: '#0d1f33', card: '#1a3a5c', acento: '#4a9eed', texto: '#b8d4f0', nombre: 'El Castillo en el Cielo' },
  'My Neighbor Totoro':        { bg: '#0d1f12', card: '#1e4d2b', acento: '#66bb6a', texto: '#c8e6c9', nombre: 'Mi Vecino Totoro' },
  "Kiki's Delivery Service":   { bg: '#160d2a', card: '#2d1b4e', acento: '#9c27b0', texto: '#ce93d8', nombre: 'El Servicio de Entrega de Kiki' },
  'Princess Mononoke':         { bg: '#080f08', card: '#1b2a1a', acento: '#66bb6a', texto: '#a5d6a7', nombre: 'La Princesa Mononoke' },
  'Spirited Away':             { bg: '#180a2e', card: '#2e1a47', acento: '#ab47bc', texto: '#e1bee7', nombre: 'El Viaje de Chihiro' },
  "Howl's Moving Castle":      { bg: '#2e1a10', card: '#4e342e', acento: '#ff7043', texto: '#ffccbc', nombre: 'El Castillo Ambulante de Howl' },
  'Ponyo':                     { bg: '#001f3d', card: '#01579b', acento: '#0288d1', texto: '#b3e5fc', nombre: 'Ponyo en el Acantilado' },
  'default':                   { bg: '#0d0d1a', card: '#16213e', acento: '#c8a951', texto: '#ffffff', nombre: 'Studio Ghibli' },
};

const MAX_INTENTOS = 3;

function getTema(titulo) {
  return TEMAS_PELICULA[titulo] || TEMAS_PELICULA['default'];
}

export default function Original() {
  const [pelicula, setPelicula] = useState(null);
  const [personaje, setPersonaje] = useState(null);
  const [respuesta, setRespuesta] = useState('');
  const [intentos, setIntentos] = useState(MAX_INTENTOS);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [gano, setGano] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [uid, setUid] = useState(null);
  const [stats, setStats] = useState({ aciertos: 0, errores: 0 });
  const [tema, setTema] = useState(TEMAS_PELICULA['default']);
  const [peliculas, setPeliculas] = useState([]);
  const [personajes, setPersonajes] = useState([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) setUid(user.uid);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!uid) return;
    const cargarStats = async () => {
      const snap = await getDoc(doc(db, 'usuarios', uid));
      if (snap.exists()) {
        const data = snap.data();
        setStats({ aciertos: data.aciertos || 0, errores: data.errores || 0 });
      }
    };
    cargarStats();
  }, [uid]);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [filmsRes, peopleRes] = await Promise.all([
          fetch('https://ghibliapi.vercel.app/films/'),
          fetch('https://ghibliapi.vercel.app/people/'),
        ]);
        const films = await filmsRes.json();
        const people = await peopleRes.json();
        setPeliculas(films);
        setPersonajes(people);
      } catch (e) {
        console.error(e);
      }
    };
    cargarDatos();
  }, []);

  const elegirRonda = useCallback(() => {
    if (peliculas.length === 0 || personajes.length === 0) return;

    const personajesValidos = personajes.filter(p => p.films && p.films.length > 0);
    const p = personajesValidos[Math.floor(Math.random() * personajesValidos.length)];

    const filmUrl = p.films[0];
    const film = peliculas.find(f => f.url === filmUrl) || peliculas[0];

    setPersonaje(p);
    setPelicula(film);
    setTema(getTema(film.title));
    setRespuesta('');
    setIntentos(MAX_INTENTOS);
    setJuegoTerminado(false);
    setGano(false);
    setCargando(false);
  }, [peliculas, personajes]);

  useEffect(() => {
    if (peliculas.length > 0 && personajes.length > 0) elegirRonda();
  }, [peliculas, personajes]);

  const guardarResultado = async (acierto) => {
    if (!uid) return;
    try {
      const nuevosStats = {
        aciertos: acierto ? stats.aciertos + 1 : stats.aciertos,
        errores: !acierto ? stats.errores + 1 : stats.errores,
      };
      await updateDoc(doc(db, 'usuarios', uid), nuevosStats);
      setStats(nuevosStats);
      const fecha = new Date().toISOString();
      await setDoc(doc(db, 'resultados', `${uid}_${fecha}`), {
        uid,
        personaje: personaje?.name || '',
        pelicula: pelicula?.title || '',
        acierto,
        fecha,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const verificarRespuesta = async () => {
    if (!respuesta.trim()) return;
    const correcto = (personaje?.name || '').toLowerCase().trim();
    const intento = respuesta.toLowerCase().trim();

    if (intento === correcto || correcto.includes(intento)) {
      setGano(true);
      setJuegoTerminado(true);
      await guardarResultado(true);
    } else {
      const nuevosIntentos = intentos - 1;
      setIntentos(nuevosIntentos);
      if (nuevosIntentos <= 0) {
        setJuegoTerminado(true);
        await guardarResultado(false);
      }
    }
    setRespuesta('');
  };

  if (cargando) {
    return (
      <View style={[styles.centrado, { backgroundColor: tema.bg }]}>
        <ActivityIndicator size="large" color={tema.acento} />
        <Text style={[styles.cargandoTexto, { color: tema.acento }]}>Cargando...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[styles.contenedor, { backgroundColor: tema.bg }]} keyboardShouldPersistTaps="handled">

      <View style={[styles.header, { borderBottomColor: tema.acento }]}>
        <Text style={[styles.titulo, { color: tema.acento }]}>🎭 ¿Quién soy?</Text>
        <Text style={[styles.stats, { color: tema.texto }]}>✅ {stats.aciertos} | ❌ {stats.errores}</Text>
      </View>

      {/* Carátula de la película */}
      <Image
        source={{ uri: pelicula?.image }}
        style={[styles.banner, { borderColor: tema.acento }]}
        resizeMode="cover"
      />

      <Text style={[styles.peliculaLabel, { color: tema.acento, backgroundColor: tema.card }]}>
        🎬 Película: {pelicula?.title}
      </Text>

      {/* Descripción del personaje como pista */}
      <View style={[styles.descripcionCard, { backgroundColor: tema.card, borderColor: tema.acento }]}>
        <Text style={[styles.descripcionTitulo, { color: tema.acento }]}>📖 Descripción del personaje:</Text>
        <Text style={[styles.descripcion, { color: tema.texto }]}>
          • Género: {personaje?.gender || '?'}{'\n'}
          • Edad: {personaje?.age || '?'}{'\n'}
          • Especie: {personaje?.species || '?'}{'\n'}
          • Aparece en: {pelicula?.title || '?'}
        </Text>
      </View>

      {/* Intentos */}
      <View style={styles.intentosContenedor}>
        {Array.from({ length: MAX_INTENTOS }).map((_, i) => (
          <Text key={i} style={{ fontSize: 28, marginHorizontal: 4 }}>
            {i < intentos ? '❤️' : '🖤'}
          </Text>
        ))}
      </View>

      {!juegoTerminado && (
        <View style={styles.inputContenedor}>
          <TextInput
            style={[styles.input, { color: tema.texto, borderColor: tema.acento, backgroundColor: tema.card }]}
            placeholder="Escribe el nombre del personaje..."
            placeholderTextColor="#8888aa"
            value={respuesta}
            onChangeText={setRespuesta}
            onSubmitEditing={verificarRespuesta}
            returnKeyType="done"
          />
          <TouchableOpacity style={[styles.boton, { backgroundColor: tema.acento }]} onPress={verificarRespuesta}>
            <Text style={[styles.botonTexto, { color: tema.bg }]}>Adivinar</Text>
          </TouchableOpacity>
        </View>
      )}

      {juegoTerminado && (
        <View style={[styles.resultado, { backgroundColor: tema.card, borderColor: tema.acento }]}>
          {gano
            ? <Text style={styles.ganaste}>🎉 ¡Correcto!</Text>
            : <Text style={styles.perdiste}>💔 ¡Se acabaron los intentos!</Text>
          }
          <Text style={[styles.nombreRevealLabel, { color: tema.texto }]}>El personaje era:</Text>
          <Text style={[styles.nombreReveal, { color: tema.acento }]}>{personaje?.name}</Text>
          <TouchableOpacity style={[styles.botonNuevo, { backgroundColor: tema.acento }]} onPress={elegirRonda}>
            <Text style={[styles.botonTexto, { color: tema.bg }]}>Jugar de nuevo</Text>
          </TouchableOpacity>
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flexGrow: 1, paddingTop: 50, paddingHorizontal: 16, paddingBottom: 30 },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cargandoTexto: { marginTop: 12, fontSize: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, paddingBottom: 10, marginBottom: 16 },
  titulo: { fontSize: 22, fontWeight: 'bold' },
  stats: { fontSize: 14, fontWeight: '600' },
  banner: { width: '100%', height: 180, borderRadius: 16, borderWidth: 2, marginBottom: 12 },
  peliculaLabel: { fontSize: 13, fontWeight: '600', textAlign: 'center', paddingVertical: 8, borderRadius: 10, marginBottom: 12, overflow: 'hidden' },
  descripcionCard: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 16 },
  descripcionTitulo: { fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  descripcion: { fontSize: 14, lineHeight: 24 },
  intentosContenedor: { flexDirection: 'row', justifyContent: 'center', marginBottom: 16 },
  inputContenedor: { gap: 10 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 15 },
  boton: { borderRadius: 12, padding: 14, alignItems: 'center' },
  botonTexto: { fontWeight: 'bold', fontSize: 16 },
  resultado: { borderWidth: 1, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 16 },
  ganaste: { fontSize: 26, fontWeight: 'bold', color: '#4caf50', marginBottom: 8 },
  perdiste: { fontSize: 20, fontWeight: 'bold', color: '#f44336', marginBottom: 8 },
  nombreRevealLabel: { fontSize: 14, marginBottom: 4 },
  nombreReveal: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  botonNuevo: { borderRadius: 12, padding: 14, paddingHorizontal: 30, alignItems: 'center' },
});
