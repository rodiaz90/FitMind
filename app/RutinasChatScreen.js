import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet, ImageBackground, Platform } from 'react-native';
import { sendMessageToChatGPT } from '../chatGptService';
import { supabase } from '../lib/supabase';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function RutinaChatScreen({ onNavigate }) {
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generarRutina = async () => {
      try {
        // Obtener el usuario actual
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('No se encontró usuario autenticado.');

        console.log('Usuario ID:', user.id);

        // Obtener el perfil del usuario
        // profileResponse contendrá un objeto como { data: tuPerfilReal, error: objetoDeErrorDeSupabase }
        const profileResponse = await supabase
          .from('profiles')
          .select('*') // Asegúrate de que seleccionas todos los campos necesarios
          .eq('user_id', user.id)
          .single();

        // Primero, verifica si hubo un error específico de Supabase en la respuesta
        if (profileResponse.error) {
          console.error('Error de Supabase al obtener el perfil:', profileResponse.error);
          // Lanza el error de Supabase para que sea capturado por el bloque catch general
          throw profileResponse.error;
        }

        // Accede a los datos reales del perfil desde profileResponse.data
        const userProfile = profileResponse.data;

        // Verifica si userProfile es null o undefined, lo que significaría que no se encontró el perfil
        if (!userProfile) {
          console.error('No se encontraron datos del perfil para el usuario:', user.id);
          throw new Error('Perfil no encontrado. Asegúrate de haber completado tu perfil.');
        }
        
        console.log('Datos del perfil obtenidos:', userProfile); // Log para ver el perfil recuperado

        // Generar el prompt personalizado basado en el perfil
        const prompt = `Genera una rutina de entrenamiento personalizada con las siguientes características:
- Sexo: ${userProfile.sexo}
- Edad: ${userProfile.edad} años
- Altura: ${userProfile.altura} cm
- Peso: ${userProfile.peso} kg
- Nivel de experiencia: ${userProfile.nivel}
- Objetivo: ${userProfile.objetivo}
- Días de entrenamiento por semana: ${userProfile.dias_por_semana}
- Tiempo disponible por sesión: ${userProfile.tiempo_por_sesion} minutos
- Equipamiento disponible: ${userProfile.equipamiento || 'No especificado'}
- Lesiones o limitaciones: ${userProfile.lesiones || 'Ninguna'}

Por favor, genera una rutina detallada que incluya:
1. División de los días de entrenamiento
2. Ejercicios específicos para cada día
3. Series y repeticiones
4. Tiempo de descanso entre series
5. Notas sobre la técnica de los ejercicios
6. Recomendaciones de progresión`;

        console.log('Prompt enviado:', prompt); // Este log ahora debería mostrar los valores correctos
        const reply = await sendMessageToChatGPT(prompt);
        setChat([{ role: 'assistant', content: reply }]);
        setLoading(false);
      } catch (error) {
        console.error('Error detallado en generarRutina:', error); // Log completo del error
        let errorMessage = 'Lo siento, hubo un error al generar tu rutina personalizada.';
        
        if (error.message) {
            // Si el error tiene un mensaje, lo añadimos para más detalle
            if (error.message.includes('Perfil no encontrado') || (error.details && error.details.includes('PGRST116'))) { // PGRST116 es el código de Supabase para "resultado no encontrado"
                errorMessage = 'No se encontró tu perfil o no está completo. Por favor, verifica tus datos en la sección de Perfil.';
            } else if (error.message.includes('No se encontró usuario autenticado')) {
                errorMessage = 'Error de autenticación. Por favor, intenta iniciar sesión de nuevo.';
            } else {
                errorMessage += ` Detalles: ${error.message}`;
            }
        }
        
        setChat([{ role: 'assistant', content: errorMessage }]);
        setLoading(false);
      }
    };

    generarRutina();
  }, []);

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
          {loading ? (
            <ActivityIndicator size="large" style={styles.loader} />
          ) : (
            chat.map((msg, index) => (
              <View key={index} style={styles.messageContainer}>
                <Text style={styles.message}>
                  <Text style={styles.botName}>GPT:</Text> {msg.content}
                </Text>
              </View>
            ))
          )}
          <Footer />
        </ScrollView>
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
    paddingBottom: 40,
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
  },
  botName: {
    fontWeight: 'bold',
    color: '#800020',
  }
});
