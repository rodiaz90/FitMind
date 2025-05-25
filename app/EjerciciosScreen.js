import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Platform, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import Header from '../components/Header';
import { supabase } from '../lib/supabase'; // Import Supabase
import BottomNavBar from '../components/BottomNavBar'; // <--- AÑADIR IMPORTACIÓN

const ejerciciosData = [
  // Pecho
  { id: '1', nombre: 'Press de Banca con Barra', descripcion: 'Acuéstate en un banco plano, agarra la barra con las manos un poco más anchas que los hombros. Baja la barra lentamente hasta el pecho y luego empújala hacia arriba hasta la posición inicial.', grupo: 'Pecho' },
  { id: '2', nombre: 'Press de Banca Inclinado con Mancuernas', descripcion: 'Acuéstate en un banco inclinado (30-45 grados), sostén una mancuerna en cada mano a la altura de los hombros. Empuja las mancuernas hacia arriba hasta que los brazos estén extendidos y luego bájalas lentamente.', grupo: 'Pecho' },
  { id: '3', nombre: 'Aperturas con Mancuernas', descripcion: 'Acuéstate en un banco plano con una mancuerna en cada mano, brazos extendidos sobre el pecho, palmas enfrentadas. Baja las mancuernas hacia los lados con una ligera flexión en los codos, sintiendo el estiramiento en el pecho. Vuelve a la posición inicial.', grupo: 'Pecho' },
  { id: '4', nombre: 'Flexiones (Push-ups)', descripcion: 'Colócate boca abajo con las manos apoyadas en el suelo a la anchura de los hombros. Mantén el cuerpo recto y baja el pecho hacia el suelo flexionando los codos. Empuja hacia arriba para volver a la posición inicial.', grupo: 'Pecho' },
  { id: '5', nombre: 'Fondos en Paralelas (Énfasis en Pecho)', descripcion: 'Sujétate de las barras paralelas, inclina el torso ligeramente hacia adelante. Baja el cuerpo flexionando los codos hasta sentir un buen estiramiento en el pecho. Empuja hacia arriba.', grupo: 'Pecho' },

  // Espalda
  { id: '6', nombre: 'Dominadas (Pull-ups)', descripcion: 'Cuélgate de una barra con las palmas hacia adelante, manos un poco más anchas que los hombros. Tira de tu cuerpo hacia arriba hasta que la barbilla pase la barra. Baja lentamente.', grupo: 'Espalda' },
  { id: '7', nombre: 'Remo con Barra', descripcion: 'De pie, con las rodillas ligeramente flexionadas, inclina el torso hacia adelante manteniendo la espalda recta. Agarra la barra con las palmas hacia abajo y tira de ella hacia la parte baja del abdomen. Baja la barra de forma controlada.', grupo: 'Espalda' },
  { id: '8', nombre: 'Jalón al Pecho (Lat Pulldown)', descripcion: 'Siéntate en la máquina de jalón, ajusta el soporte de las rodillas. Agarra la barra con un agarre ancho. Tira de la barra hacia la parte superior del pecho, apretando los omóplatos. Vuelve lentamente a la posición inicial.', grupo: 'Espalda' },
  { id: '9', nombre: 'Remo Sentado en Polea Baja', descripcion: 'Siéntate en la máquina con los pies apoyados y las rodillas ligeramente flexionadas. Agarra el maneral y tira hacia tu abdomen, manteniendo la espalda recta y apretando los músculos de la espalda. Extiende los brazos lentamente.', grupo: 'Espalda' },
  { id: '10', nombre: 'Peso Muerto (Deadlift)', descripcion: 'De pie, con los pies separados al ancho de las caderas, agarra la barra con las manos justo por fuera de las piernas (agarre mixto o prono). Mantén la espalda recta, el pecho hacia arriba y levanta la barra extendiendo caderas y rodillas simultáneamente. Baja la barra de forma controlada.', grupo: 'Espalda' },

  // Hombros
  { id: '11', nombre: 'Press Militar con Barra (De pie o sentado)', descripcion: 'Sostén la barra a la altura de los hombros, con las palmas hacia adelante. Empuja la barra hacia arriba hasta que los brazos estén completamente extendidos sobre la cabeza. Baja lentamente.', grupo: 'Hombros' },
  { id: '12', nombre: 'Elevaciones Laterales con Mancuernas', descripcion: 'De pie, sostén una mancuerna en cada mano a los lados del cuerpo. Levanta las mancuernas hacia los lados hasta que los brazos estén paralelos al suelo, manteniendo una ligera flexión en los codos. Baja controladamente.', grupo: 'Hombros' },
  { id: '13', nombre: 'Elevaciones Frontales con Mancuernas', descripcion: 'De pie, sostén una mancuerna en cada mano frente a tus muslos. Levanta una mancuerna hacia adelante hasta la altura de los hombros, manteniendo el brazo recto. Baja y alterna con el otro brazo.', grupo: 'Hombros' },
  { id: '14', nombre: 'Pájaros (Bent-over Dumbbell Raise)', descripcion: 'Inclina el torso hacia adelante con las rodillas ligeramente flexionadas, sosteniendo una mancuerna en cada mano con las palmas enfrentadas. Levanta las mancuernas hacia los lados, manteniendo los brazos casi rectos, apretando los omóplatos. Baja lentamente.', grupo: 'Hombros' },
  { id: '15', nombre: 'Encogimientos de Hombros (Shrugs) con Barra o Mancuernas', descripcion: 'De pie, sostén una barra o mancuernas pesadas a los lados. Encoge los hombros hacia las orejas lo más alto posible. Mantén la contracción por un segundo y baja lentamente.', grupo: 'Hombros' },

  // Piernas
  { id: '16', nombre: 'Sentadillas con Barra (Back Squat)', descripcion: 'Coloca una barra sobre tus trapecios. Baja el cuerpo flexionando las rodillas y la cadera, manteniendo la espalda recta y el pecho arriba, hasta que los muslos estén al menos paralelos al suelo. Vuelve a la posición inicial empujando con los talones.', grupo: 'Piernas' },
  { id: '17', nombre: 'Prensa de Piernas (Leg Press)', descripcion: 'Siéntate en la máquina de prensa de piernas con los pies en la plataforma separados al ancho de los hombros. Baja la plataforma flexionando las rodillas hasta que formen un ángulo de 90 grados. Empuja la plataforma hacia arriba.', grupo: 'Piernas' },
  { id: '18', nombre: 'Zancadas (Lunges) con Mancuernas', descripcion: 'Sostén una mancuerna en cada mano. Da un paso largo hacia adelante con una pierna y baja la cadera hasta que ambas rodillas estén flexionadas a 90 grados. La rodilla trasera casi debe tocar el suelo. Impúlsate hacia atrás a la posición inicial y alterna.', grupo: 'Piernas' },
  { id: '19', nombre: 'Curl Femoral Tumbado (Lying Leg Curl)', descripcion: 'Acuéstate boca abajo en la máquina de curl femoral con los tobillos debajo del rodillo acolchado. Flexiona las rodillas llevando los talones hacia los glúteos. Baja lentamente.', grupo: 'Piernas' },
  { id: '20', nombre: 'Extensión de Cuádriceps (Leg Extension)', descripcion: 'Siéntate en la máquina de extensión de cuádriceps con los tobillos detrás del rodillo. Extiende las piernas hasta que estén rectas, contrayendo los cuádriceps. Baja de forma controlada.', grupo: 'Piernas' },
  { id: '21', nombre: 'Elevación de Talones (Calf Raises) de pie o sentado', descripcion: 'De pie, con las puntas de los pies sobre un escalón o plataforma, o sentado en la máquina específica. Levanta los talones lo más alto posible, contrayendo los gemelos. Baja lentamente más allá del nivel de la plataforma para estirar.', grupo: 'Piernas' },

  // Bíceps
  { id: '22', nombre: 'Curl de Bíceps con Barra', descripcion: 'De pie, agarra una barra recta o EZ con las palmas hacia arriba, manos separadas al ancho de los hombros. Mantén los codos pegados al cuerpo y flexiona los brazos llevando la barra hacia los hombros. Baja lentamente.', grupo: 'Bíceps' },
  { id: '23', nombre: 'Curl de Bíceps con Mancuernas (Alterno o Simultáneo)', descripcion: 'De pie o sentado, sostén una mancuerna en cada mano con las palmas hacia arriba. Flexiona un codo llevando la mancuerna hacia el hombro, rotando la muñeca si lo deseas (supinación). Baja controladamente y alterna o hazlo con ambos brazos a la vez.', grupo: 'Bíceps' },
  { id: '24', nombre: 'Curl Martillo (Hammer Curl)', descripcion: 'De pie o sentado, sostén una mancuerna en cada mano con las palmas enfrentadas (agarre neutro). Flexiona los codos llevando las mancuernas hacia los hombros, manteniendo el agarre neutro. Baja lentamente.', grupo: 'Bíceps' },
  { id: '25', nombre: 'Curl Concentrado', descripcion: 'Siéntate en un banco con las piernas separadas. Apoya el codo del brazo que trabaja en la parte interna del muslo. Sostén una mancuerna y flexiona el brazo lentamente, concentrándote en la contracción del bíceps. Baja controladamente.', grupo: 'Bíceps' },

  // Tríceps
  { id: '26', nombre: 'Press Francés (Skullcrushers) con Barra EZ o Mancuernas', descripcion: 'Acuéstate en un banco plano. Sostén la barra EZ o mancuernas sobre tu pecho con los brazos extendidos. Baja el peso hacia tu frente flexionando los codos. Extiende los brazos para volver a la posición inicial, enfocándote en los tríceps.', grupo: 'Tríceps' },
  { id: '27', nombre: 'Extensiones de Tríceps en Polea Alta (Pushdowns)', descripcion: 'De pie frente a una polea alta, agarra una barra recta, cuerda o maneral V. Mantén los codos pegados al cuerpo y extiende los brazos hacia abajo hasta que estén completamente rectos. Vuelve lentamente.', grupo: 'Tríceps' },
  { id: '28', nombre: 'Fondos entre Bancos (Bench Dips)', descripcion: 'Coloca las manos en el borde de un banco, con los dedos hacia adelante. Extiende las piernas apoyando los talones en otro banco o en el suelo. Baja el cuerpo flexionando los codos hasta que los brazos formen un ángulo de 90 grados. Empuja hacia arriba.', grupo: 'Tríceps' },
  { id: '29', nombre: 'Patada de Tríceps (Tricep Kickbacks)', descripcion: 'Inclina el torso hacia adelante, apoyando una mano en un banco. Sostén una mancuerna con el otro brazo, manteniendo el codo flexionado a 90 grados y el brazo superior paralelo al suelo. Extiende el antebrazo hacia atrás hasta que el brazo esté recto. Vuelve lentamente.', grupo: 'Tríceps' },

  // Abdomen
  { id: '30', nombre: 'Plancha Abdominal (Plank)', descripcion: 'Apóyate sobre los antebrazos y las puntas de los pies, manteniendo el cuerpo recto desde la cabeza hasta los talones. Contrae el abdomen y mantén la posición el mayor tiempo posible con buena forma.', grupo: 'Abdomen' },
  { id: '31', nombre: 'Crunches (Encogimientos Abdominales)', descripcion: 'Acuéstate boca arriba con las rodillas flexionadas y los pies en el suelo. Coloca las manos detrás de la cabeza o cruzadas sobre el pecho. Levanta la cabeza y los hombros del suelo, contrayendo el abdomen. Baja lentamente.', grupo: 'Abdomen' },
  { id: '32', nombre: 'Elevaciones de Piernas Colgado (Hanging Leg Raises)', descripcion: 'Cuélgate de una barra de dominadas. Manteniendo las piernas rectas (o rodillas flexionadas para más facilidad), levanta las piernas hacia arriba lo más alto posible. Baja lentamente.', grupo: 'Abdomen' },
  { id: '33', nombre: 'Rueda Abdominal (Ab Wheel Rollouts)', descripcion: 'Arrodíllate en el suelo y agarra las manijas de una rueda abdominal. Rueda lentamente hacia adelante, extendiendo el cuerpo lo más que puedas sin arquear la espalda baja. Vuelve a la posición inicial contrayendo el abdomen.', grupo: 'Abdomen' },
  { id: '34', nombre: 'Giros Rusos (Russian Twists)', descripcion: 'Siéntate en el suelo con las rodillas flexionadas y los pies ligeramente levantados. Inclina el torso hacia atrás. Sostén un peso (opcional) y gira el torso de lado a lado.', grupo: 'Abdomen' },
];

const gruposMuscularesUnicos = ['Todos', ...new Set(ejerciciosData.map(e => e.grupo))];

export default function EjerciciosScreen({ onNavigate }) {
  const [selectedGroup, setSelectedGroup] = useState('Todos');
  const [filteredEjercicios, setFilteredEjercicios] = useState(ejerciciosData);
  const [pesos, setPesos] = useState({}); // { [exerciseId]: "weightString" }

  // Nuevos estados
  const [user, setUser] = useState(null);
  const [loadingInitialData, setLoadingInitialData] = useState(true);
  const [savingStates, setSavingStates] = useState({}); // { [exerciseId]: boolean }
  const [exerciseHistoryIds, setExerciseHistoryIds] = useState({}); // { [exerciseId]: 'history_record_uuid' }

  // Fetch user on component mount
  useEffect(() => {
    const fetchCurrentUser = async () => {
      setLoadingInitialData(true);
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error) {
          Alert.alert('Error', 'No se pudo obtener la sesión del usuario.');
          console.error('Error fetching user:', error.message);
          setUser(null);
        } else if (data?.user) {
          setUser(data.user);
        } else {
          // No es un error, simplemente no hay usuario. Podría ser una pantalla pública o pre-login.
          // Alert.alert('Info', 'No hay usuario activo.'); 
          setUser(null);
        }
      } catch (e) {
        Alert.alert('Error', 'Ocurrió un problema al verificar el usuario.');
        console.error('Exception fetching user:', e.message);
        setUser(null);
      }
      // setLoadingInitialData se manejará en el efecto de carga de historial o si no hay usuario
    };
    fetchCurrentUser();
  }, []);

  // Load exercise history when user is available
  useEffect(() => {
    if (user && user.id) {
      loadUserExerciseHistory(user.id);
    } else {
      setLoadingInitialData(false); // No user, so no data to load
      setPesos({}); // Clear any existing pesos
      setExerciseHistoryIds({});
    }
  }, [user]);

  const loadUserExerciseHistory = async (userId) => {
    setLoadingInitialData(true);
    try {
      const { data, error } = await supabase
        .from('exercise_history')
        .select('id, exercise_id, weight')
        .eq('user_id', userId);

      if (error) {
        throw error;
      }

      const newPesos = {};
      const newHistoryIds = {};
      if (data) {
        data.forEach(record => {
          newPesos[record.exercise_id] = record.weight !== null ? record.weight.toString() : '';
          newHistoryIds[record.exercise_id] = record.id;
        });
      }
      setPesos(newPesos);
      setExerciseHistoryIds(newHistoryIds);

    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el historial de ejercicios.');
      console.error('Error loading exercise history:', error.message);
    } finally {
      setLoadingInitialData(false);
    }
  };

  useEffect(() => {
    if (selectedGroup === 'Todos') {
      setFilteredEjercicios(ejerciciosData);
    } else {
      setFilteredEjercicios(ejerciciosData.filter(ejercicio => ejercicio.grupo === selectedGroup));
    }
  }, [selectedGroup]);

  const handlePesoChange = (id, texto) => {
    const valorNumerico = texto.replace(/[^0-9.]/g, '');
    const parts = valorNumerico.split('.');
    let processedValue = valorNumerico;
    if (parts.length > 2) {
      processedValue = parts[0] + '.' + parts.slice(1).join('');
    }
    setPesos(prevPesos => ({
      ...prevPesos,
      [id]: processedValue,
    }));
  };

  const incrementarPeso = (id) => {
    setPesos(prevPesos => {
      const currentVal = parseFloat(prevPesos[id]) || 0;
      return {
        ...prevPesos,
        [id]: (currentVal + 1).toString(),
      };
    });
  };

  const decrementarPeso = (id) => {
    setPesos(prevPesos => {
      const currentVal = parseFloat(prevPesos[id]) || 0;
      return {
        ...prevPesos,
        [id]: Math.max(0, currentVal - 1).toString(),
      };
    });
  };

  const handleGuardarPeso = async (ejercicioId) => {
    if (!user) {
      Alert.alert('Error', 'Debes iniciar sesión para guardar pesos.');
      return;
    }

    const currentWeightString = pesos[ejercicioId]?.toString().trim() || '';
    let weightToSave;

    if (currentWeightString === '') {
      weightToSave = 0;
    } else {
      const num = parseFloat(currentWeightString);
      if (isNaN(num) || num < 0) {
        Alert.alert('Entrada Inválida', `El valor "${currentWeightString}" no es un peso válido. Por favor, ingrese un número positivo o 0.`);
        // Opcional: podrías resetear el valor en el estado a '0' o al valor anterior válido
        // setPesos(prev => ({ ...prev, [ejercicioId]: '0' })); 
        return; // No continuar con el guardado
      }
      weightToSave = num;
    }

    setSavingStates(prev => ({ ...prev, [ejercicioId]: true }));

    try {
      const historyId = exerciseHistoryIds[ejercicioId];
      let response;

      if (historyId) {
        // Actualizar registro existente
        response = await supabase
          .from('exercise_history')
          .update(
            { weight: weightToSave, user_id: user.id, exercise_id: ejercicioId },
            [{ column: 'id', operator: 'eq', value: historyId }] // <--- CORRECCIÓN AQUÍ
          );
      } else {
        // Insertar nuevo registro
        response = await supabase
          .from('exercise_history')
          .insert({
            user_id: user.id,
            exercise_id: ejercicioId,
            weight: weightToSave,
          });
        // Si la inserción fue exitosa y devuelve el nuevo ID (depende de tu backend)
        if (response.data && response.data.length > 0 && response.data[0].id) {
          setExerciseHistoryIds(prev => ({ ...prev, [ejercicioId]: response.data[0].id }));
        }
      }

      if (response.error) {
        console.error('Supabase error for table exercise_history, action update/insert:', response.error);
        throw new Error(response.error.message || 'Error al guardar el peso.');
      }

      // Actualizar el peso en el estado local después de un guardado exitoso
      // Esto es importante si 'weightToSave' fue procesado (ej. de string vacío a 0)
      setPesos(prevPesos => ({
        ...prevPesos,
        [ejercicioId]: weightToSave.toString(), 
      }));

      // Alert.alert('Éxito', `Peso para ${ejercicioId} guardado: ${weightToSave} kg.`);
    } catch (error) {
      console.error('Error saving weight:', error);
      Alert.alert('Error', `No se pudo guardar el peso: ${error.message}`);
    } finally {
      setSavingStates(prev => ({ ...prev, [ejercicioId]: false }));
    }
  };
  
  if (loadingInitialData && !user) { // Muestra carga solo si el usuario aún no se ha determinado
    return (
      <View style={styles.fullScreenLoader}>
        <ActivityIndicator size="large" color="#800020" />
        <Text style={styles.loaderText}>Verificando usuario...</Text>
      </View>
    );
  }


  return (
    <View style={styles.mainContainer}>
      <ImageBackground
        source={require('../assets/backgroundDashboard.jpg')}
        style={styles.background}
      >
        <Header isLoggedIn={true} onNavigate={onNavigate} />
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.titleCard}>
            <Text style={styles.title}>Listado de Ejercicios</Text>
          </View>

          <View style={styles.filterContainer}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              style={{ height: 50 }} 
              contentContainerStyle={styles.filterScroll}
            >
              {gruposMuscularesUnicos.map((grupo) => (
                <TouchableOpacity
                  key={grupo}
                  style={[
                    styles.filterButton,
                    selectedGroup === grupo && styles.filterButtonActive,
                  ]}
                  onPress={() => setSelectedGroup(grupo)}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      selectedGroup === grupo && styles.filterButtonTextActive,
                    ]}
                  >
                    {grupo}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {filteredEjercicios.length > 0 ? (
            filteredEjercicios.map((ejercicio) => (
              <View key={ejercicio.id} style={styles.ejercicioCard}>
                <Text style={styles.ejercicioNombre}>{ejercicio.nombre}</Text>
                <Text style={styles.ejercicioDescripcion}>{ejercicio.descripcion}</Text>
                <View style={styles.pesoContainer}>
                  <Text style={styles.pesoLabel}>Peso (kg):</Text>
                  <View style={styles.pesoInputContainer}>
                    <TouchableOpacity onPress={() => decrementarPeso(ejercicio.id)} style={styles.pesoButton} disabled={savingStates[ejercicio.id]}>
                      <Text style={styles.pesoButtonText}>-</Text>
                    </TouchableOpacity>
                    <TextInput
                      style={styles.pesoInput}
                      keyboardType="decimal-pad" // Cambiado para permitir decimales más fácilmente
                      value={pesos[ejercicio.id]?.toString() || ''}
                      onChangeText={(texto) => handlePesoChange(ejercicio.id, texto)}
                      placeholder="0"
                      placeholderTextColor="#aaa"
                      editable={!savingStates[ejercicio.id]}
                    />
                    <TouchableOpacity onPress={() => incrementarPeso(ejercicio.id)} style={styles.pesoButton} disabled={savingStates[ejercicio.id]}>
                      <Text style={styles.pesoButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                {user && ( // Solo mostrar botón de guardar si hay un usuario
                  <TouchableOpacity
                    style={[styles.saveButton, (savingStates[ejercicio.id] || loadingInitialData) && styles.saveButtonDisabled]}
                    onPress={() => handleGuardarPeso(ejercicio.id)}
                    disabled={savingStates[ejercicio.id] || loadingInitialData}
                  >
                    {savingStates[ejercicio.id] ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.saveButtonText}>Guardar Peso</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.noEjerciciosText}>No hay ejercicios para mostrar en este grupo.</Text>
          )}
        </ScrollView>
        <BottomNavBar onNavigate={onNavigate} /> 
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: { // Estilo para ScrollView
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 120 : 100, // Ajuste para el Header
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AÑADIDO PARA EL NAVBAR INFERIOR
    flexGrow: 1,
  },
  title: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  filterContainer: {
    marginBottom: 20,
    height: 50, // Asegúrate que tenga altura para el scroll horizontal
  },
  filterScroll: {
    alignItems: 'center', // Centra los botones si no llenan el espacio
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterButtonActive: {
    backgroundColor: '#800020', // Granate
    borderColor: '#800020',
  },
  filterButtonText: {
    color: '#333',
    fontSize: 14,
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  ejercicioCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  ejercicioNombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#800020', // Granate
    marginBottom: 5,
  },
  ejercicioDescripcion: {
    fontSize: 14,
    color: '#444',
    marginBottom: 10,
    lineHeight: 20,
  },
  pesoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // Para espaciar la etiqueta y el input
    marginBottom: 10, // Espacio antes del botón Guardar
  },
  pesoLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 10,
  },
  pesoInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 5, // Reducido para más espacio
  },
  pesoButton: {
    paddingHorizontal: 12, // Aumentado para mejor toque
    paddingVertical: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
  },
  pesoButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  pesoInput: {
    borderWidth: 0, // Quitar borde si está dentro de un contenedor estilizado
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    paddingHorizontal: 10,
    fontSize: 16,
    textAlign: 'center',
    minWidth: 50, // Ancho mínimo para el input
    color: '#333',
    backgroundColor: 'transparent', // El contenedor ya tiene fondo
  },
  noEjerciciosText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 30,
  },
  saveButton: {
    backgroundColor: '#28a745', // Verde para guardar
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10, // Espacio después del input de peso
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fullScreenLoader: { // Para el loader inicial de verificación de usuario
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)', // Fondo semi-transparente
  },
  centeredLoader: { // Para el loader de carga de historial
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50, // Espacio para que se vea bien
  },
  loaderText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  }
});