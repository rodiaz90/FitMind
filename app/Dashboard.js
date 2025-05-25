import React from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Dimensions, Platform } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Header from '../components/Header';
// import Footer from '../components/Footer';
import BottomNavBar from '../components/BottomNavBar'; // <--- AÑADIR IMPORTACIÓN

export default function Dashboard({ onNavigate }) {
  const screenWidth = Dimensions.get('window').width;

  const chartData = {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    datasets: [{
      data: [65, 70, 75, 80],
    }]
  };

  const chartConfig = {
    backgroundColor: '#800020',
    backgroundGradientFrom: '#800020',
    backgroundGradientTo: '#800020',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16
    },
    // Añadiendo configuraciones adicionales para web
    useShadowColorFromDataset: false,
    strokeWidth: 2,
  };

  const renderCard = (title, children, style = {}) => (
    <View style={[styles.card, style]}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );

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
          <View style={styles.gridContainer}>
            {renderCard('Rutina Activa', 
              <View>
              </View>
            )}
  
            {renderCard('Calendario de Entrenamientos', 
              <View>
              </View>
            )}
  
            {renderCard('Progreso de Entrenamientos', 
              <LineChart
                data={chartData}
                width={screenWidth - 60}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />,
              { height: 300 }
            )}
  
            {renderCard('Estadísticas Físicas', 
              <View>
              </View>
            )}
  
            {renderCard('Resumen Semanal', 
              <View>
              </View>
            )}
  
            {renderCard('Recordatorios', 
              <View>
              </View>
            )}
  
            {renderCard('Notas Personales', 
              <View>
              </View>
            )}
          </View>
        </ScrollView>
        <BottomNavBar onNavigate={onNavigate} /> 
      </ImageBackground>
    </View>
  );
};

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
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR
    flexGrow: 1, // Importante para que el contenido pueda crecer
  },
  gridContainer: {
    gap: 24,
    marginBottom: 40,
    flex: 1, // Asegura que el contenedor de tarjetas tome el espacio necesario
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 16,
    minHeight: 200,
    maxHeight: 300,
    marginVertical: 8, // Añadido margen vertical a las tarjetas
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  }
});