import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet, ImageBackground, Platform, TouchableOpacity, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { sendMessageToChatGPT } from '../chatGptService';
import { supabase } from '../lib/supabase';
import Header from '../components/Header';
import BottomNavBar from '../components/BottomNavBar'; // <--- AÑADIR IMPORTACIÓN

export default function RutinaChatScreen({ onNavigate }) {
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false); // Cambiado a false
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState(""); // Nuevo estado
  const [routineGenerated, setRoutineGenerated] = useState(false); // Nuevo estado

  const muscleGroupOptions = [
    { label: "Seleccione un grupo muscular", value: "" },
    { label: "Tren Superior", value: "Tren Superior" },
    { label: "Tren Inferior", value: "Tren Inferior" },
    { label: "Pecho", value: "Pecho" },
    { label: "Espalda", value: "Espalda" },
    { label: "Hombros", value: "Hombros" },
    { label: "Brazos", value: "Brazos" },
    { label: "Piernas", value: "Piernas" },
  ];

  // useEffect ya no genera la rutina automáticamente
  useEffect(() => {
    // Puedes dejar esto vacío o usarlo para otra lógica inicial si es necesario
  }, []);

  const handleGenerateRoutine = async () => {
    if (!selectedMuscleGroup) {
      Alert.alert("Selección Requerida", "Por favor, elija un grupo muscular para generar la rutina.");
      return;
    }

    setLoading(true);
    setRoutineGenerated(true);
    setChat([]); // Limpiar chat anterior

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No se encontró usuario autenticado.');

      const profileResponse = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileResponse.error) {
        console.error('Error de Supabase al obtener el perfil:', profileResponse.error);
        throw profileResponse.error;
      }

      const userProfile = profileResponse.data;
      if (!userProfile) {
        console.error('No se encontraron datos del perfil para el usuario:', user.id);
        throw new Error('Perfil no encontrado. Asegúrate de haber completado tu perfil.');
      }
      
      const prompt = `Eres un entrenador personal experto. Genera una rutina de entrenamiento altamente especializada y enfocada para un usuario con las siguientes características:
- Sexo: ${userProfile.sexo}
- Edad: ${userProfile.edad} años
- Altura: ${userProfile.altura} cm
- Peso: ${userProfile.peso} kg
- Nivel de experiencia: ${userProfile.nivel}
- Objetivo principal de la sesión: ${userProfile.objetivo}
- Días de entrenamiento por semana disponibles para esta rutina específica: ${userProfile.dias_por_semana}
- Tiempo disponible por sesión: ${userProfile.tiempo_por_sesion} minutos
- Equipamiento disponible: ${userProfile.equipamiento || 'No especificado'}
- Lesiones o limitaciones a considerar: ${userProfile.lesiones || 'Ninguna'}
- Grupo muscular a enfocar de manera primordial y casi exclusiva: ${selectedMuscleGroup}

Instrucciones CRÍTICAS para la rutina:
1.  Foco Absoluto: La rutina DEBE centrarse de manera intensiva y casi exclusiva en el grupo muscular especificado: '${selectedMuscleGroup}'. La gran mayoría de los ejercicios, series y volumen total de trabajo deben dedicarse a este grupo.
2.  Minimizar Otros Grupos: Si se incluyen ejercicios para otros grupos musculares, deben ser mínimos y únicamente si son estrictamente necesarios como ejercicios de asistencia directa para el '${selectedMuscleGroup}', o para un calentamiento/enfriamiento muy breve y relevante. No diluyas el enfoque.
3.  Evitar Rutinas Generales: NO generes una rutina de cuerpo completo ni dividas el trabajo significativamente entre varios grupos musculares si se ha especificado '${selectedMuscleGroup}'. El objetivo es la especialización en '${selectedMuscleGroup}' para esta sesión o microciclo.
4.  Si el usuario selecciona "Tren Superior" o "Tren Inferior", la rutina debe cubrir los principales músculos de esa región, pero si selecciona un músculo específico (ej. "Pecho", "Espalda", "Piernas"), la rutina debe ser hiper-específica para ese músculo.

Contenido Detallado Requerido:
Basado en lo anterior, proporciona una rutina detallada que incluya:
- Nombre de la Rutina: (Ej: "Rutina Especializada de ${selectedMuscleGroup}")
- Calentamiento Específico: (Breve, preparando para el trabajo de '${selectedMuscleGroup}')
- Ejercicios Principales para '${selectedMuscleGroup}':
    *   Nombre del Ejercicio
    *   Series (ej. 3-4 series)
    *   Repeticiones (ej. 8-12 repeticiones)
    *   Tiempo de Descanso entre series (ej. 60-90 segundos)
    *   Notas Clave sobre la técnica correcta y puntos de enfoque.
- Ejercicios Accesorios/Complementarios (si son ABSOLUTAMENTE necesarios y breves, enfocados en sinergistas o estabilizadores para '${selectedMuscleGroup}'):
    *   Misma estructura que los principales.
- Enfriamiento y Estiramientos: (Breve, enfocado en '${selectedMuscleGroup}')
- Recomendaciones de Progresión: (Cómo el usuario puede avanzar en esta rutina específica para '${selectedMuscleGroup}' en futuras sesiones).

Formato y Estilo de Respuesta:
- Presenta la rutina de forma clara, organizada y fácil de seguir.
- Utiliza encabezados descriptivos para cada sección (ej. "Calentamiento Específico", "Ejercicios Principales para Hombros", etc.).
- NO utilices prefijos como "A.", "B.", "C.", "1.", "2.", etc., para las secciones principales de la rutina (Nombre, Calentamiento, Ejercicios, etc.). Simplemente usa los encabezados descriptivos.
- Dentro de las listas de ejercicios o puntos, puedes usar guiones (-) o asteriscos (*).`;

      console.log('Prompt enviado:', prompt);
      const reply = await sendMessageToChatGPT(prompt);
      setChat([{ role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Error detallado en handleGenerateRoutine:', error);
      let errorMessage = 'Lo siento, hubo un error al generar tu rutina personalizada.';
      if (error.message) {
        if (error.message.includes('Perfil no encontrado') || (error.details && error.details.includes('PGRST116'))) {
          errorMessage = 'No se encontró tu perfil o no está completo. Por favor, verifica tus datos en la sección de Perfil.';
        } else if (error.message.includes('No se encontró usuario autenticado')) {
          errorMessage = 'Error de autenticación. Por favor, intenta iniciar sesión de nuevo.';
        } else {
          errorMessage += ` Detalles: ${error.message}`;
        }
      }
      setChat([{ role: 'assistant', content: errorMessage }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.mainContainer}>
      <ImageBackground 
        source={require('../assets/backgroundDashboard.jpg')}
        style={styles.background}
      >
        <Header isLoggedIn={true} onNavigate={onNavigate} />
        <ScrollView 
          style={styles.container}
          contentContainerStyle={styles.scrollContent} // <--- MODIFICAR ESTA LÍNEA
        >
          <View style={styles.controlsContainer}>
            <Text style={styles.pickerLabel}>Selecciona un Grupo Muscular:</Text>
            <Picker
              selectedValue={selectedMuscleGroup}
              style={styles.picker}
              onValueChange={(itemValue) => setSelectedMuscleGroup(itemValue)}
              itemStyle={styles.pickerItem} // Para iOS
            >
              {muscleGroupOptions.map((option) => (
                <Picker.Item key={option.value} label={option.label} value={option.value} />
              ))}
            </Picker>
            <TouchableOpacity style={styles.generateButton} onPress={handleGenerateRoutine}>
              <Text style={styles.generateButtonText}>Generar Rutina</Text>
            </TouchableOpacity>
          </View>

          {routineGenerated && loading && (
            <ActivityIndicator size="large" style={styles.loader} color="#800020" />
          )}
          {routineGenerated && !loading && chat.length > 0 && (
            chat.map((msg, index) => (
              <View key={index} style={styles.messageContainer}>
                <Text style={styles.message}>
                  {msg.content}
                </Text>
              </View>
            ))
          )}
          {!routineGenerated && !loading && (
            <View style={styles.placeholderContainer}>
              <Text style={styles.placeholderText}>
                Selecciona un grupo muscular y presiona "Generar Rutina" para comenzar.
              </Text>
            </View>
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
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR
    flexGrow: 1,
  },
  controlsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  pickerLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  picker: {
    height: 50,
    width: '100%',
    marginBottom: 15,
    backgroundColor: Platform.OS === 'android' ? '#f0f0f0' : undefined, // Estilo específico para Android
    borderRadius: Platform.OS === 'android' ? 5 : undefined,
    color: '#000', // Color del texto del picker
  },
  pickerItem: { // Estilo para los items en iOS
    height: 120, // Ajusta según sea necesario para iOS
    color: '#000',
  },
  generateButton: {
    backgroundColor: '#800020', // Color granate
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3, // Sombra para Android
    shadowColor: '#000', // Sombra para iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  generateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 50,
  },
  messageContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  botName: {
    fontWeight: 'bold',
    color: '#800020', // Color granate
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR TAMBIÉN AQUÍ
    minHeight: 200, // Asegura que el placeholder tenga algo de espacio
  },
  placeholderText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 24,
  }
});
