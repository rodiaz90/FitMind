import React from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Platform, Linking, TouchableOpacity } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { MaterialIcons } from '@expo/vector-icons'; // Para iconos

export default function ContactScreen({ onNavigate }) {
  const handleEmailPress = () => {
    Linking.openURL('mailto:soporte@fitmind.com?subject=Consulta%20desde%20la%20App&body=Hola%20FitMind,');
  };

  // Puedes añadir más funciones para otras redes o métodos de contacto
  // const handleWhatsAppPress = () => Linking.openURL('whatsapp://send?phone=+1234567890');
  // const handleInstagramPress = () => Linking.openURL('https://instagram.com/fitmindapp');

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
          <View style={styles.contentCard}>
            <Text style={styles.title}>Ponte en Contacto</Text>
            <Text style={styles.introText}>
              ¿Tienes preguntas, sugerencias o necesitas soporte? Estamos aquí para ayudarte.
            </Text>

            <TouchableOpacity style={styles.contactItem} onPress={handleEmailPress}>
              <MaterialIcons name="email" size={24} color="#800020" style={styles.icon} />
              <View>
                <Text style={styles.contactLabel}>Correo Electrónico</Text>
                <Text style={styles.contactValue}>soporte@fitmind.com</Text>
              </View>
            </TouchableOpacity>

            {/* Ejemplo de cómo añadir más opciones de contacto */}
            {/* <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL('https://fitmind.com/faq')}>
              <MaterialIcons name="help-outline" size={24} color="#800020" style={styles.icon} />
              <View>
                <Text style={styles.contactLabel}>Preguntas Frecuentes (FAQ)</Text>
                <Text style={styles.contactValue}>Visita nuestra sección de FAQ</Text>
              </View>
            </TouchableOpacity> */}

            <Text style={styles.socialMediaTitle}>Síguenos en Redes Sociales</Text>
            <View style={styles.socialIconsContainer}>
              <TouchableOpacity onPress={() => Linking.openURL('https://instagram.com/fitmindapp')}>
                <MaterialIcons name="camera-alt" size={30} color="#E1306C" style={styles.socialIcon} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Linking.openURL('https://facebook.com/fitmindapp')}>
                <MaterialIcons name="facebook" size={30} color="#4267B2" style={styles.socialIcon} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Linking.openURL('https://twitter.com/fitmindapp')}>
                {/* Expo no tiene un icono directo para Twitter/X, puedes usar uno genérico o importar uno específico */}
                <MaterialIcons name="alternate-email" size={30} color="#1DA1F2" style={styles.socialIcon} />
              </TouchableOpacity>
            </View>

            <Text style={styles.footerNote}>
              Haremos lo posible por responderte en un plazo de 24-48 horas hábiles.
            </Text>
          </View>
          {/* Footer removido de aquí */}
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
  container: { // Estilo para ScrollView
    flex: 1, // Asegura que ScrollView tome el espacio disponible
  },
  scrollContent: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: 40,
    flexGrow: 1,
  },
  contentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 10,
    padding: 25,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  introText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 22,
    marginBottom: 25,
    textAlign: 'center',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(128, 0, 32, 0.05)', // Un fondo sutil granate
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(128, 0, 32, 0.2)',
  },
  icon: {
    marginRight: 15,
  },
  contactLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#800020', // Granate
  },
  contactValue: {
    fontSize: 15,
    color: '#444',
  },
  socialMediaTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 15,
  },
  socialIconsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 30, // Espacio entre iconos
    marginBottom: 25,
  },
  socialIcon: {
    // Estilos adicionales si son necesarios
  },
  footerNote: {
    fontSize: 13,
    color: '#777',
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
});