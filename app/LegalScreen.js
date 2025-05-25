import React from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Platform } from 'react-native';
import Header from '../components/Header';
// import Footer from '../components/Footer';
import BottomNavBar from '../components/BottomNavBar'; // <--- AÑADIR IMPORTACIÓN

export default function LegalScreen({ onNavigate }) {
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
            <Text style={styles.title}>Términos y Condiciones</Text>
            <Text style={styles.legalText}>
              Bienvenido a FitMind. Al utilizar nuestra aplicación, aceptas estar sujeto a los siguientes términos y condiciones. Por favor, léelos cuidadosamente.
            </Text>
            <Text style={styles.subTitle}>1. Uso de la Aplicación</Text>
            <Text style={styles.legalText}>
              FitMind te proporciona planes de entrenamiento y dietas generados por inteligencia artificial. Esta información es solo para fines informativos y no debe considerarse como consejo médico profesional. Consulta siempre a un profesional de la salud antes de comenzar cualquier nuevo programa de ejercicios o dieta.
            </Text>
            <Text style={styles.subTitle}>2. Cuentas de Usuario</Text>
            <Text style={styles.legalText}>
              Eres responsable de mantener la confidencialidad de tu cuenta y contraseña. Notifícanos inmediatamente sobre cualquier uso no autorizado de tu cuenta.
            </Text>
            <Text style={styles.subTitle}>3. Propiedad Intelectual</Text>
            <Text style={styles.legalText}>
              Todo el contenido proporcionado en la aplicación, incluyendo texto, gráficos, logos e imágenes, es propiedad de FitMind o sus licenciantes y está protegido por las leyes de derechos de autor.
            </Text>
            <Text style={styles.subTitle}>4. Limitación de Responsabilidad</Text>
            <Text style={styles.legalText}>
              FitMind no será responsable por ningún daño directo, indirecto, incidental, especial o consecuente que resulte del uso o la incapacidad de usar nuestros servicios.
            </Text>
            <Text style={styles.subTitle}>5. Modificaciones a los Términos</Text>
            <Text style={styles.legalText}>
              Nos reservamos el derecho de modificar estos términos en cualquier momento. Te notificaremos sobre cualquier cambio publicando los nuevos términos en la aplicación.
            </Text>
            <Text style={styles.subTitle}>6. Contacto</Text>
            <Text style={styles.legalText}>
              Si tienes alguna pregunta sobre estos Términos, por favor contáctanos a través de la sección de Contacto en la aplicación.
            </Text>
            <Text style={styles.legalText}>
              Última actualización: [Fecha Actual]
            </Text>
          </View>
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
    flex: 1, // Asegura que ScrollView tome el espacio disponible
  },
  scrollContent: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR
    flexGrow: 1,
  },
  contentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#444',
    marginTop: 15,
    marginBottom: 5,
  },
  legalText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 10,
    textAlign: 'justify',
  },
});