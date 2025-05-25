import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Platform, Modal, TextInput, Button, TouchableOpacity, Alert, ActivityIndicator } from 'react-native'; // Added ActivityIndicator
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Header from '../components/Header';
// import Footer from '../components/Footer';
import { supabase } from '../lib/supabase'; // Asegúrate que la ruta a tu cliente Supabase sea correcta
import { MaterialIcons } from '@expo/vector-icons'; // Importar iconos
import BottomNavBar from '../components/BottomNavBar'; // <--- AÑADIR IMPORTACIÓN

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
  const today = new Date().toISOString().split('T')[0];
  const [markedDates, setMarkedDates] = useState({
    [today]: { selected: true, selectedColor: '#800020' },
  });
  const [selectedDate, setSelectedDate] = useState(today);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentNote, setCurrentNote] = useState('');
  const [noteId, setNoteId] = useState(null); // Para saber si estamos editando una nota existente
  const [isLoading, setIsLoading] = useState(false); // Para carga de notas y guardado/eliminación
  const [isSavingNote, setIsSavingNote] = useState(false); // <--- AÑADIDO AQUÍ
  const [isDeletingNote, setIsDeletingNote] = useState(false); // <--- AÑADIDO AQUÍ
  const [user, setUser] = useState(null);

  // Definir alturas para layout
  const headerHeight = Platform.OS === 'ios' ? 110 : 90;
  const navBarHeight = Platform.OS === 'ios' ? 65 : 60;
  // Usar los mismos valores de padding que en BottomNavBar.js para consistencia
  // Si BottomNavBar.js usa navBarWrapper.paddingBottom: Platform.OS === 'ios' ? 60 : 40
  const navBarWrapperPadding = Platform.OS === 'ios' ? 60 : 40; 
  const totalBottomNavBarHeight = navBarHeight + navBarWrapperPadding;

  useEffect(() => {
    const fetchUserAndInitialData = async () => {
      setIsLoading(true); // Usamos isLoading para la carga general de la pantalla
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        console.error('Error fetching user session:', error.message);
        Alert.alert('Error', `No se pudo obtener la sesión del usuario: ${error.message}`);
        setUser(null);
      } else if (data?.user) {
        setUser(data.user);
      } else {
        console.log('No user found in session, but no explicit error.');
        setUser(null);
      }
      setIsLoading(false);
    };
    fetchUserAndInitialData();
  }, []);

  useEffect(() => {
    if (user) {
      fetchAllUserNotesForMarking();
      loadNoteForDate(selectedDate);
    }
  }, [user, selectedDate]);


  const fetchAllUserNotesForMarking = async () => {
    if (!user) return;
    // No es necesario setIsLoading aquí para evitar parpadeos, es una actualización de fondo
    const { data, error } = await supabase
      .from('calendar_notes')
      .select('date, id')
      .eq('user_id', user.id);

    if (error) {
      console.error('Error fetching all notes for marking:', error);
      return;
    }

    const newMarked = { ...markedDates };
    // Limpiar marcas anteriores que no sean la selección actual para evitar acumulación visual incorrecta
    Object.keys(newMarked).forEach(key => {
        if (newMarked[key] && !newMarked[key].selected) { // No borrar la selección actual
            delete newMarked[key].marked;
            delete newMarked[key].dotColor;
            if (Object.keys(newMarked[key]).length === 0) {
                delete newMarked[key];
            }
        }
    });
    
    data.forEach(note => {
      if (newMarked[note.date]) {
        newMarked[note.date] = { ...newMarked[note.date], marked: true, dotColor: 'blue' };
      } else {
        newMarked[note.date] = { marked: true, dotColor: 'blue' };
      }
    });
    // Asegurar que el día seleccionado mantenga su estilo de selección
    if (newMarked[selectedDate]) {
        newMarked[selectedDate] = { ...newMarked[selectedDate], selected: true, selectedColor: '#800020'};
    } else {
        newMarked[selectedDate] = { selected: true, selectedColor: '#800020'};
    }

    setMarkedDates(newMarked);
  };


  const loadNoteForDate = async (dateString) => {
    if (!user) return;
    setIsLoading(true); // Usamos isLoading para la carga de la nota en el display inferior
    setCurrentNote('');
    setNoteId(null);

    try {
      // Eliminamos .single() para permitir múltiples resultados y manejarlos.
      const result = await supabase
        .from('calendar_notes')
        .select('id, note_content')
        .eq('user_id', user.id)
        .eq('date', dateString);

      // 'result' es el objeto { data: arrayDeNotasRealOAnulado, error: objetoDeErrorDelBackendOAnulado }
      // devuelto por el backend y pasado a través del método 'then' de lib/supabase.js.

      if (result.error) { // Error reportado por la lógica del backend (p. ej., error interno de Supabase)
        console.error('Error al cargar la nota (backend):', result.error);
        Alert.alert('Error', `No se pudo cargar la nota: ${result.error.message}`);
        setCurrentNote('');
        setNoteId(null);
      } else if (result.data) {
        const notesArray = result.data; // Este es el array de notas
        if (notesArray.length > 0) {
          const firstNote = notesArray[0]; // Tomar la primera nota
          setCurrentNote(firstNote.note_content || '');
          setNoteId(firstNote.id);
          if (notesArray.length > 1) {
            console.warn(`ADVERTENCIA: Se encontraron ${notesArray.length} notas para la fecha ${dateString} y el usuario ${user.id}. Usando la primera nota encontrada. Considere revisar y limpiar datos duplicados en la base de datos.`);
            // Opcionalmente, alertar al usuario:
            // Alert.alert("Advertencia", `Se encontraron múltiples notas para este día. Se mostrará la primera.`);
          }
        } else { // No se encontró ninguna nota
          setCurrentNote('');
          setNoteId(null);
        }
      } else { // Estructura de respuesta inesperada del backend (p. ej., result.data es null pero no hay result.error)
        console.warn('Respuesta inesperada al cargar la nota, no hay datos ni error explícito.', result);
        setCurrentNote('');
        setNoteId(null);
      }
    } catch (axiosCatchError) { // Captura errores de axios mismo dentro de lib/supabase.js (p. ej. red, 404 no de nuestra lógica)
                                // Este bloque 'catch' captura rechazos de la promesa devuelta por lib/supabase.js
      console.error('Error al cargar la nota (problema de red/solicitud):', axiosCatchError);
      Alert.alert('Error', `No se pudo conectar para cargar la nota: ${axiosCatchError.message}`);
      setCurrentNote('');
      setNoteId(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDayPress = (day) => {
    const newSelectedDate = day.dateString;
    setSelectedDate(newSelectedDate); // Esto disparará el useEffect para cargar la nota
    
    const newMarked = { ...markedDates };
    Object.keys(newMarked).forEach(key => {
      if (newMarked[key]?.selected) {
        delete newMarked[key].selected;
        delete newMarked[key].selectedColor;
        if (Object.keys(newMarked[key]).length === 0) {
            delete newMarked[key];
        }
      }
    });

    if (newMarked[newSelectedDate]?.marked) {
        newMarked[newSelectedDate] = { ...newMarked[newSelectedDate], selected: true, selectedColor: '#800020' };
    } else {
        newMarked[newSelectedDate] = { selected: true, selectedColor: '#800020' };
    }
    setMarkedDates(newMarked);
    // loadNoteForDate(newSelectedDate) se llamará a través del useEffect [user, selectedDate]
  };

  const handleSaveNote = async () => {
    if (!user || !selectedDate) return;
    if (currentNote.trim() === '' && !noteId) { // No guardar nota nueva vacía
        setIsModalVisible(false);
        return;
    }

    setIsSavingNote(true);

    const notePayload = {
      user_id: user.id,
      date: selectedDate,
      note_content: currentNote,
    };

    let response;
    if (noteId) { // Actualizar nota existente
      // Tu lib/supabase.js espera los filtros como segundo argumento para update
      const updateFilters = [{ column: 'id', operator: 'eq', value: noteId }];
      response = await supabase
        .from('calendar_notes')
        .update(notePayload, updateFilters); // Pasar filtros como argumento
    } else { // Insertar nueva nota
      // Tu lib/supabase.js no necesita .select() aquí si el backend lo hace por defecto
      response = await supabase
        .from('calendar_notes')
        .insert(notePayload);
    }

    setIsSavingNote(false);
    const { data, error } = response;

    if (error) {
      console.error('Error saving note:', error);
      Alert.alert('Error', `No se pudo guardar la nota: ${error.message || JSON.stringify(error)}`);
    } else if (data && data.length > 0) {
      setNoteId(data[0].id); // Asumimos que el backend devuelve la nota guardada/actualizada
      setIsModalVisible(false);
      await fetchAllUserNotesForMarking();
      await loadNoteForDate(selectedDate);
    } else {
      // Caso donde no hay error pero no hay data (podría pasar si .select() no devuelve nada o no se usó)
      // O si la actualización no devolvió contenido (algunas BDs no lo hacen por defecto)
      setIsModalVisible(false);
      await fetchAllUserNotesForMarking();
      await loadNoteForDate(selectedDate);
    }
  };

  const confirmDeleteNote = () => {
    if (!noteId) return;
    Alert.alert(
      "Eliminar Nota",
      "¿Estás seguro de que quieres eliminar esta nota? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Eliminar", onPress: handleDeleteNote, style: "destructive" }
      ]
    );
  };

  const handleDeleteNote = async () => {
    if (!user || !noteId) return;
    setIsDeletingNote(true);

    // Tu lib/supabase.js espera los filtros como argumento para delete
    const deleteFilters = [
      { column: 'id', operator: 'eq', value: noteId },
      { column: 'user_id', operator: 'eq', value: user.id }
    ];
    const { error } = await supabase
      .from('calendar_notes')
      .delete(deleteFilters); // Pasar filtros como argumento

    setIsDeletingNote(false);

    if (error) {
      console.error('Error deleting note:', error);
      Alert.alert('Error', `No se pudo eliminar la nota: ${error.message || JSON.stringify(error)}`);
    } else {
      setCurrentNote('');
      setNoteId(null);
      setIsModalVisible(false);
      await fetchAllUserNotesForMarking();
      await loadNoteForDate(selectedDate);
    }
  };

  const openModalForCreate = () => {
    setCurrentNote('');
    setNoteId(null);
    setIsModalVisible(true);
  };

  const openModalForEdit = () => {
    // currentNote y noteId ya deberían estar cargados por loadNoteForDate
    setIsModalVisible(true);
  };

  return (
    <View style={styles.mainContainer}>
      <ImageBackground 
        source={require('../assets/backgroundDashboard.jpg')} 
        style={styles.background} // styles.background no necesitará paddingTop/Bottom directo
      >
        <Header isLoggedIn={true} onNavigate={onNavigate} />

        {/* Main content wrapper */}
        <View style={{ 
          flex: 1, 
          paddingTop: headerHeight, 
          paddingBottom: totalBottomNavBarHeight 
        }}>
          <ScrollView 
            style={styles.container} // styles.container debe ser flex: 1
            contentContainerStyle={styles.scrollContent} // Ajustar paddings aquí
          >
            <View style={styles.contentCard}>
              <Text style={styles.title}>Calendario Interactivo</Text>
              <Calendar
                current={selectedDate} // Usar selectedDate para que el calendario se actualice
                markedDates={markedDates}
                onDayPress={handleDayPress} // Esta es la línea correcta y la única que debe quedar para onDayPress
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
          <View style={styles.notesDisplayCard}> 
            <Text style={styles.bottomNoteDate}>Notas para: {selectedDate}</Text>
            {isLoading && <ActivityIndicator size="small" color="#800020" style={{ marginVertical: 10 }} />}
            {!isLoading && user && (
              currentNote ? (
                <View style={styles.noteSummaryContainer}>
                  <Text style={styles.noteSummaryText} numberOfLines={3}> {/* Aumentado numberOfLines por si acaso */}
                    {currentNote}
                  </Text>
                  <View style={styles.noteActions}>
                    <TouchableOpacity style={styles.actionButton} onPress={openModalForEdit}>
                      <MaterialIcons name="edit" size={24} color="#800020" />
                      <Text style={styles.actionButtonText}>Ver/Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={confirmDeleteNote}>
                      <MaterialIcons name="delete" size={24} color="#FFFFFF" />
                      <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Eliminar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.noNoteContainer}>
                  <Text style={styles.noNoteText}>No hay notas para este día.</Text>
                  <TouchableOpacity style={styles.actionButton} onPress={openModalForCreate}>
                    <MaterialIcons name="add-circle-outline" size={24} color="#800020" />
                    <Text style={styles.actionButtonText}>Crear Nota</Text>
                  </TouchableOpacity>
                </View>
              )
            )}
          </View>
        </View>
        
        <BottomNavBar onNavigate={onNavigate} /> 
      </ImageBackground>

      <Modal
        animationType="fade"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => {
          if (!isSavingNote && !isDeletingNote) {
            setIsModalVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nota para el {selectedDate}</Text>
            <TextInput
              style={styles.modalTextInput}
              value={currentNote}
              onChangeText={setCurrentNote}
              placeholder="Escribe tu nota aquí..."
              multiline
              numberOfLines={4}
              editable={!isSavingNote && !isDeletingNote}
            />
            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.saveButton,
                  (isSavingNote || isDeletingNote) && styles.disabledButtonModal
                ]}
                onPress={handleSaveNote}
                disabled={isSavingNote || isDeletingNote}
              >
                {isSavingNote ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.modalButtonText}>{noteId ? 'Actualizar' : 'Guardar'}</Text>
                )}
              </TouchableOpacity>

              {noteId && (
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    styles.deleteButtonModal,
                    (isSavingNote || isDeletingNote) && styles.disabledButtonModal
                  ]}
                  onPress={confirmDeleteNote}
                  disabled={isSavingNote || isDeletingNote}
                >
                  {isDeletingNote ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.modalButtonText}>Eliminar</Text>
                  )}
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.closeButtonModal,
                  (isSavingNote || isDeletingNote) && styles.disabledButtonModal
                ]}
                onPress={() => setIsModalVisible(false)}
                disabled={isSavingNote || isDeletingNote}
              >
                <Text style={styles.modalButtonText}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  background: { // Asegúrate que este estilo no tenga paddingTop o paddingBottom que interfieran
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: { // Estilo para ScrollView
    flex: 1, // Importante para que el ScrollView expanda y empuje el bottomNoteContainer
  },
  scrollContent: {
    paddingHorizontal: 20, // Padding horizontal general
    paddingTop: 20,       // Padding superior para el contenido dentro del ScrollView
    paddingBottom: 20,    // Padding inferior para el contenido dentro del ScrollView
    flexGrow: 1,          // Para que el contenido del ScrollView se expanda si es corto
  },
  contentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20, // Mantenemos el margen inferior de la tarjeta del calendario
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  calendar: {
    borderRadius: 8,
    // marginBottom: 20, // No es necesario si el contenedor padre (contentCard) ya tiene marginBottom
  },
  // Estilo anterior del contenedor de notas, ahora modificado y renombrado
  notesDisplayCard: { // Anteriormente bottomNoteContainer
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 10,
    padding: 20,
    // marginTop: 20, // El marginBottom de contentCard se encargará del espacio
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    // Ya no necesita position: 'absolute', bottom, left, right, borderTopWidth
  },
  bottomNoteDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#800020',
    marginBottom: 10,
    textAlign: 'center',
  },
  noteSummaryContainer: {
    alignItems: 'center', // Centrar contenido si hay una nota
  },
  noteSummaryText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
    minHeight: 40, // Para darle un poco de espacio incluso si la nota es corta
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'space-around', // Distribuir botones si hay nota
    width: '100%',
  },
  noNoteContainer: {
    alignItems: 'center', // Centrar contenido si no hay nota
    paddingVertical: 10, // Espacio extra si no hay nota
  },
  noNoteText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    textAlign: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(128, 0, 32, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  actionButtonText: {
    marginLeft: 8,
    color: '#800020',
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#dc3545', // Un rojo para el botón de eliminar
  },
  deleteButtonText: {
    color: '#FFFFFF',
  },
  // Modal styles (sin cambios, solo para referencia de contexto)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    maxHeight: '70%',
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR SI ES NECESARIO
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    minHeight: 100,
    textAlignVertical: 'top', // Para Android
    marginBottom: 20,
    fontSize: 15,
    backgroundColor: '#f9f9f9'
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Distribuye el espacio entre los botones
    marginTop: 10,
  },
  modalButton: {
    flex: 1, // Permite que los botones compartan el espacio
    paddingVertical: 12,
    borderRadius: 25, // Botones más redondeados
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5, // Pequeño margen entre botones
    minHeight: 48, // Altura mínima para consistencia
  },
  saveButton: {
    backgroundColor: '#800020', // Granate
  },
  deleteButtonModal: { // Estilo específico para el botón de eliminar DENTRO del modal
    backgroundColor: '#cc0000', // Rojo
  },
  closeButtonModal: {
    backgroundColor: '#6c757d', // Gris
  },
  modalButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  disabledButtonModal: {
    opacity: 0.7,
  }
});