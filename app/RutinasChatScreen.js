import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet, ImageBackground, Platform } from 'react-native';
import { sendMessageToChatGPT } from '../chatGptService';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function RutinaChatScreen({ onNavigate }) {
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generarRutina = async () => {
      const prompt = "Genera una tabla de entrenamiento semanal de 4 días para ganar masa muscular. Incluye ejercicios, series, repeticiones y descansos.";
      const reply = await sendMessageToChatGPT(prompt);
      setChat([{ role: 'assistant', content: reply }]);
      setLoading(false);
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
