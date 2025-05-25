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
  const [user, setUser] = useState(null); // <--- AÑADIR ESTADO PARA EL USUARIO
  const [isSavingRoutine, setIsSavingRoutine] = useState(false); // <--- AÑADIR ESTADO PARA GUARDAR

  const muscleGroupOptions = [
    { label: "¿Qué entrenamos hoy?", value: "" },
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
    const fetchCurrentUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        console.error('Error fetching user for RutinasChatScreen:', error.message);
        setUser(null);
        // Considerar mostrar un Alert si es crítico para la funcionalidad principal
        // Alert.alert("Error", "No se pudo obtener la sesión del usuario.");
      } else if (data?.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    };
    fetchCurrentUser();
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
      // const { data: { user } } = await supabase.auth.getUser(); // Ya tenemos el usuario en el estado
      if (!user) { // Usar el usuario del estado
        Alert.alert("Autenticación Requerida", "Debes estar autenticado para generar una rutina.");
        setLoading(false);
        setRoutineGenerated(false); // Restablecer si no hay usuario
        return;
      }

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

  const handleSaveRoutine = async () => {
    if (!user) {
      Alert.alert("Autenticación Requerida", "Debes estar autenticado para guardar la rutina.");
      return;
    }
    if (chat.length === 0 || chat[0].role !== 'assistant' || !chat[0].content) {
      Alert.alert("Error", "No hay rutina generada para guardar.");
      return;
    }
    if (!selectedMuscleGroup) {
        Alert.alert("Error", "No se ha especificado un grupo muscular para esta rutina.");
        return;
    }

    const routineContent = chat[0].content;

    setIsSavingRoutine(true);
    try {
      const { data, error } = await supabase
        .from('routines')
        .insert([{ 
          user_id: user.id, 
          routine_content: routineContent,
          muscle_group: selectedMuscleGroup
        }]);

      if (error) {
        console.error('Error de Supabase al guardar la rutina:', error);
        throw error;
      }
      Alert.alert("Éxito", "Rutina guardada correctamente.");
    } catch (error) {
      console.error('Error guardando la rutina:', error);
      Alert.alert("Error", `No se pudo guardar la rutina: ${error.message}`);
    } finally {
      setIsSavingRoutine(false);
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
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.controlsContainer}>
            <Text style={styles.title}>Generador de Rutinas</Text>
            <Text style={styles.instructions}>
              Selecciona un grupo muscular y presiona "Generar Rutina" para obtener un plan de entrenamiento personalizado.
            </Text>
            <View style={styles.pickerContainer}>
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
            </View>
            <TouchableOpacity style={styles.generateButton} onPress={handleGenerateRoutine}>
              <Text style={styles.generateButtonText}>Generar Rutina</Text>
            </TouchableOpacity>
          </View>

          {routineGenerated && loading && (
            <ActivityIndicator size="large" style={styles.loader} color="#800020" />
          )}
          {routineGenerated && !loading && chat.length > 0 && (
            <>
              {chat.map((msg, index) => (
                <View key={index} style={styles.messageContainer}>
                  <Text style={styles.message}>
                    {msg.content}
                  </Text>
                </View>
              ))}
              <TouchableOpacity 
                style={[styles.saveButton, isSavingRoutine && styles.saveButtonDisabled]} 
                onPress={handleSaveRoutine}
                disabled={isSavingRoutine || loading} // Deshabilitar también si se está generando
              >
                <Text style={styles.saveButtonText}>
                  {isSavingRoutine ? 'Guardando...' : 'Guardar Rutina'}
                </Text>
              </TouchableOpacity>
            </>
          )}
          {!routineGenerated && !loading && (
            <View style={styles.placeholderContainer}>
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
    paddingBottom: Platform.OS === 'ios' ? 130 : 120, 
    flexGrow: 1,
  },
  controlsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 20, // Aumentado el padding general
    marginBottom: 20,
    alignItems: 'center', // Centrar contenido
  },
  title: { // Estilo copiado de DietasChatScreen
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  instructions: { // Estilo copiado de DietasChatScreen
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },
  pickerContainer: { // Nuevo contenedor para el Picker para mejor control de estilo
    width: '100%',
    marginBottom: 20,
    backgroundColor: Platform.OS === 'android' ? '#f0f0f0' : 'transparent', // Fondo para Android
    borderRadius: Platform.OS === 'android' ? 5 : 0, // Bordes redondeados para Android
    borderWidth: Platform.OS === 'ios' ? 1 : 0, // Borde sutil para iOS si es necesario
    borderColor: Platform.OS === 'ios' ? '#ddd' : 'transparent', // Color del borde para iOS
  },
  picker: {
    height: 60, // Aumentado de 50 para dar más espacio vertical
    width: '100%',
    color: '#333', // Color de texto más oscuro para mejor legibilidad
    justifyContent: 'center', // Intenta centrar el contenido verticalmente
  },
  pickerItem: { 
    height: 120, 
    color: '#000',
    backgroundColor: Platform.OS === 'ios' ? 'white' : undefined, // Fondo blanco para items en iOS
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
    paddingBottom: Platform.OS === 'ios' ? 130 : 120, // <--- AJUSTAR PADDING INFERIOR TAMBIÉN AQUÍ
    minHeight: 200, // Asegura que el placeholder tenga algo de espacio
  },
  placeholderText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 24,
  }, 
  saveButton: {
    backgroundColor: '#800020', // Mismo color que generateButton
    paddingVertical: 12,      // Mismo padding que generateButton
    paddingHorizontal: 20,    // Mismo padding que generateButton
    borderRadius: 25,         // Mismo borderRadius que generateButton
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10, 
    marginBottom: 20, 
    elevation: 3,             // Misma elevación que generateButton
    shadowColor: '#000',      // Misma sombra que generateButton
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  saveButtonDisabled: { 
    backgroundColor: '#a05264', // Un tono más claro/desaturado de granate para el estado deshabilitado
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 20,
    elevation: 1, 
    shadowOpacity: 0.1,
  },
  saveButtonText: { 
    color: 'white',          // Mismo color de texto que generateButtonText
    fontSize: 16,            // Mismo tamaño de fuente que generateButtonText
    fontWeight: 'bold',      // Mismo peso de fuente que generateButtonText
  }
});
