import React from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Dimensions, Platform } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Header from '../components/Header';

const Dashboard = () => {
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
    }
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
        <Header isLoggedIn={true} />
        <ScrollView style={styles.container}>
          <View style={styles.gridContainer}>
            {/* Rutina Activa */}
            {renderCard('Rutina Activa', 
              <View>
                {/* Contenido de rutina activa */}
              </View>
            )}
  
            {/* Calendario de Entrenamientos */}
            {renderCard('Calendario de Entrenamientos', 
              <View>
                {/* Implementar calendario */}
              </View>
            )}
  
            {/* Gráfico de Progreso */}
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
  
            {/* Estadísticas Físicas */}
            {renderCard('Estadísticas Físicas', 
              <View>
                {/* Implementar estadísticas */}
              </View>
            )}
  
            {/* Resumen Semanal */}
            {renderCard('Resumen Semanal', 
              <View>
                {/* Implementar resumen */}
              </View>
            )}
  
            {/* Recordatorios */}
            {renderCard('Recordatorios', 
              <View>
                {/* Implementar recordatorios */}
              </View>
            )}
  
            {/* Notas Personales */}
            {renderCard('Notas Personales', 
              <View>
                {/* Implementar notas */}
              </View>
            )}
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    position: 'relative',
  },
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 120 : 100,
  },
  gridContainer: {
    gap: 16,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 16,
    minHeight: 200,
    maxHeight: 300,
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

export default Dashboard;