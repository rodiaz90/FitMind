import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Platform, TouchableOpacity } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Datos de ejemplo para los ejercicios con propiedad "grupo"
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

  useEffect(() => {
    if (selectedGroup === 'Todos') {
      setFilteredEjercicios(ejerciciosData);
    } else {
      setFilteredEjercicios(ejerciciosData.filter(ejercicio => ejercicio.grupo === selectedGroup));
    }
  }, [selectedGroup]);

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
              style={{ height: 50 }} // Añade esta línea para dar altura al ScrollView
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
              </View>
            ))
          ) : (
            <View style={styles.noEjerciciosCard}>
              <Text style={styles.noEjerciciosText}>
                No hay ejercicios para el grupo muscular seleccionado.
              </Text>
            </View>
          )}
          /* Footer removido de aquí */
        </ScrollView>
        <Footer onNavigate={onNavigate} /> {/* Footer movido aquí */}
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
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 140 : 120, // Ajustado para el header
    paddingBottom: 40, // Espacio para el footer
    flexGrow: 1,
  },
  titleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 20,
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
    minHeight: 50, // Asegurar que el contenedor tenga al menos 50px de altura
  },
  filterScroll: {
    paddingHorizontal: 5, // Pequeño padding para que los botones no se peguen a los bordes
    alignItems: 'center', // Centrar verticalmente los botones en el ScrollView
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#800020', // Borde color granate
  },
  filterButtonActive: {
    backgroundColor: '#800020', // Color granate para el botón activo
  },
  filterButtonText: {
    color: '#800020', // Texto color granate
    fontSize: 14,
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#fff', // Texto blanco para el botón activo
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
    color: '#800020', // Color granate para el nombre del ejercicio
    marginBottom: 8,
  },
  ejercicioDescripcion: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  noEjerciciosCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  noEjerciciosText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
  },
});