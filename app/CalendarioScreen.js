import React from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Platform } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Configuración regional para español (opcional)
LocaleConfig.locales['es'] = {
  monthNames: ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],
  monthNamesShort: ['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'],
  dayNames: ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],
  dayNamesShort: ['Dom.','Lun.','Mar.','Mié.','Jue.','Vie.','Sáb.'],
  today: 'Hoy'
};
LocaleConfig.defaultLocale = 'es';

export default function CalendarioScreen({ onNavigate }) {
  const today = new Date().toISOString().split('T')[0]; // Fecha de hoy en formato YYYY-MM-DD

  // Ejemplo de eventos marcados (puedes obtenerlos de tu base de datos)
  const markedDates = {
    [today]: { selected: true, marked: true, selectedColor: '#800020', dotColor: 'white' },
    '2024-07-25': { marked: true, dotColor: '#800020' },
    '2024-07-28': { marked: true, dotColor: '#800020', activeOpacity: 0 },
    '2024-07-29': { disabled: true, disableTouchEvent: true }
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
          <View style={styles.contentCard}>
            <Text style={styles.title}>Calendario Interactivo</Text>
            <Calendar
              current={today}
              markedDates={markedDates}
              onDayPress={(day) => {
                console.log('selected day', day);
                // Aquí puedes manejar la lógica cuando se presiona un día
                // Por ejemplo, mostrar eventos de ese día o navegar a otra pantalla
              }}
              monthFormat={'MMMM yyyy'}
              onMonthChange={(month) => {
                console.log('month changed', month);
              }}
              hideExtraDays={true}
              firstDay={1} // Lunes como primer día de la semana
              onPressArrowLeft={subtractMonth => subtractMonth()}
              onPressArrowRight={addMonth => addMonth()}
              disableArrowLeft={false}
              disableArrowRight={false}
              enableSwipeMonths={true}
              theme={{
                backgroundColor: '#ffffff',
                calendarBackground: 'rgba(255, 255, 255, 0.95)', // Fondo del calendario
                textSectionTitleColor: '#b6c1cd',
                textSectionTitleDisabledColor: '#d9e1e8',
                selectedDayBackgroundColor: '#800020', // Color granate para el día seleccionado
                selectedDayTextColor: '#ffffff',
                todayTextColor: '#800020', // Color granate para el día de hoy
                dayTextColor: '#2d4150',
                textDisabledColor: '#d9e1e8',
                dotColor: '#800020', // Color de los puntos de eventos
                selectedDotColor: '#ffffff',
                arrowColor: '#800020', // Color de las flechas
                disabledArrowColor: '#d9e1e8',
                monthTextColor: '#800020', // Color del texto del mes
                indicatorColor: 'blue',
                textDayFontFamily: 'monospace',
                textMonthFontFamily: 'monospace',
                textDayHeaderFontFamily: 'monospace',
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '300',
                textDayFontSize: 16,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 14,
                agendaDayTextColor: '#800020',
                agendaDayNumColor: '#800020',
                agendaTodayColor: '#800020',
                agendaKnobColor: '#800020'
              }}
              style={styles.calendar}
            />
          </View>
        </ScrollView>
        <Footer onNavigate={onNavigate} />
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
  calendar: {
    borderRadius: 10,
    elevation: 3, // Sombra para Android
    shadowColor: '#000', // Sombra para iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});