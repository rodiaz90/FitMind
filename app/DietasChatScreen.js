import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet, ImageBackground, Platform, TouchableOpacity, Alert } from 'react-native';
import { sendMessageToChatGPT } from '../chatGptService';
import { supabase } from '../lib/supabase';
import Header from '../components/Header';
import BottomNavBar from '../components/BottomNavBar'; // <--- AÑADIR IMPORTACIÓN

export default function DietasChatScreen({ onNavigate }) {
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dietGenerated, setDietGenerated] = useState(false);

  const handleGenerateDiet = async () => {
    setLoading(true);
    setDietGenerated(true);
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
      
      const prompt = `Eres un nutricionista experto. Basado en el perfil y objetivos del usuario, crea un plan de dieta detallado para un día.
Perfil del Usuario:
- Sexo: ${userProfile.sexo}
- Edad: ${userProfile.edad} años
- Altura: ${userProfile.altura} cm
- Peso: ${userProfile.peso} kg
- Nivel de actividad (basado en experiencia de entrenamiento): ${userProfile.nivel}
- Objetivo principal: ${userProfile.objetivo}
- Días de entrenamiento por semana: ${userProfile.dias_por_semana}
- Tiempo por sesión de entrenamiento: ${userProfile.tiempo_por_sesion} minutos
- Equipamiento disponible: ${userProfile.equipamiento || 'No especificado'}
- Lesiones o limitaciones: ${userProfile.lesiones || 'Ninguna'}

Instrucciones para el Plan de Dieta:
1.  Plan de Comidas Detallado para Un Día: Proporciona un desglose de comidas (desayuno, almuerzo, cena, y opcionalmente snacks) para un día completo.
2.  Macronutrientes Personalizados: Para el plan de comidas generado, indica el desglose aproximado de macronutrientes (proteínas, carbohidratos, grasas) en gramos y el total de calorías estimado para el día. Explica brevemente por qué esta distribución es adecuada para los objetivos del usuario.
3.  Ejemplo de Dieta Ideal de Referencia: Adicionalmente, presenta un ejemplo de un día de alimentación ideal para una persona con objetivos similares, quizás con diferentes opciones de alimentos para ilustrar variedad y principios nutricionales.
4.  Consideraciones Adicionales: Incluye consejos generales sobre hidratación y la importancia de la consistencia.

Formato y Estilo de Respuesta:
- Presenta la información de forma clara, organizada y fácil de seguir.
- Utiliza encabezados descriptivos para cada sección (ej. "Plan de Comidas Personalizado", "Desglose de Macronutrientes", "Ejemplo de Dieta Ideal de Referencia", "Consejos Adicionales").
- NO utilices prefijos como "A.", "B.", "C.", "1.", "2.", etc., para las secciones principales. Simplemente usa los encabezados descriptivos.
- Dentro de las listas de comidas o puntos, puedes usar guiones (-) o asteriscos (*).`;

      console.log('Prompt enviado para dieta:', prompt);
      const reply = await sendMessageToChatGPT(prompt);
      setChat([{ role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Error detallado en handleGenerateDiet:', error);
      let errorMessage = 'Lo siento, hubo un error al generar tu dieta personalizada.';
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
            <Text style={styles.title}>Generador de Dietas</Text>
            <Text style={styles.instructions}>
              Presiona el botón para generar un plan de dieta personalizado para un día, basado en tu perfil y objetivos.
            </Text>
            <TouchableOpacity style={styles.generateButton} onPress={handleGenerateDiet}>
              <Text style={styles.generateButtonText}>Generar Dieta</Text>
            </TouchableOpacity>
          </View>

          {dietGenerated && loading && (
            <ActivityIndicator size="large" style={styles.loader} color="#800020" />
          )}
          {dietGenerated && !loading && chat.length > 0 && (
            chat.map((msg, index) => (
              <View key={index} style={styles.messageContainer}>
                <Text style={styles.message}>
                  {msg.content}
                </Text>
              </View>
            ))
          )}
          {!dietGenerated && !loading && (
            <View style={styles.placeholderContainer}>
              <Text style={styles.placeholderText}>
                Tu plan de dieta personalizado aparecerá aquí.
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
        padding: 20,
        marginBottom: 20,
        alignItems: 'center',
      },
      title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
      },
      instructions: {
        fontSize: 16,
        color: '#555',
        textAlign: 'center',
        marginBottom: 20,
      },
      generateButton: {
        backgroundColor: '#800020',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
      },
      generateButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
      },
      loader: {
        marginTop: 30,
      },
      messageContainer: {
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
      message: {
        fontSize: 15,
        lineHeight: 22,
        color: '#333',
      },
      placeholderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR TAMBIÉN AQUÍ
      },
      placeholderText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
      },
    });