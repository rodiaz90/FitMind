import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ImageBackground,
  Platform,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal, // <--- AÑADIR Modal
  TextInput, // <--- AÑADIR TextInput
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import Header from '../components/Header';
import BottomNavBar from '../components/BottomNavBar';

export default function RutinasGuardadasScreen({ onNavigate }) {
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [expandedRoutines, setExpandedRoutines] = useState({});

  // Asegúrate de que estas líneas estén presentes:
  // Nuevos estados para el modal de edición
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null); // Para la rutina que se está editando
  const [currentEditText, setCurrentEditText] = useState(''); // Texto en el TextInput del modal
  const [isSavingEdit, setIsSavingEdit] = useState(false); // Para el ActivityIndicator al guardar

  const fetchUserAndRoutines = useCallback(async () => {
    setLoading(true);
    try { // Bloque try-catch general para toda la función
      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData?.user) {
        console.error('Error fetching user or no user found:', userError?.message);
        Alert.alert('Error', 'No se pudo obtener la información del usuario. Por favor, intenta iniciar sesión de nuevo.');
        setUser(null);
        setRoutines([]);
        // setLoading(false); // Se manejará en el finally
        onNavigate('login'); // Redirigir a login si no hay usuario
        return;
      }
      setUser(userData.user);

      if (userData.user) {
        // Bloque try-catch específico para la obtención de rutinas
        try {
          const { data: routinesData, error: routinesError } = await supabase
            .from('routines')
            .select('*')
            .eq('user_id', userData.user.id);
            // .order('created_at', { ascending: false }); // <-- LÍNEA ELIMINADA/COMENTADA

          if (routinesError) {
            console.error('Error fetching routines:', routinesError.message ? routinesError.message : routinesError);
            Alert.alert('Error', `No se pudieron cargar las rutinas guardadas. ${routinesError.message || 'Detalles no disponibles'}`);
            setRoutines([]);
          } else {
            setRoutines(routinesData || []);
          }
        } catch (e) {
          console.error('Exception during routines fetch:', e.message ? e.message : e);
          Alert.alert('Error', `Excepción al cargar rutinas: ${e.message || 'Error desconocido'}`);
          setRoutines([]);
        }
      }
    } catch (overallError) {
      console.error('Overall error in fetchUserAndRoutines:', overallError.message ? overallError.message : overallError);
      Alert.alert('Error General', `Ocurrió un error procesando su solicitud: ${overallError.message || 'Error desconocido'}`);
      setUser(null); // Asegurarse de limpiar el usuario en caso de error general
      setRoutines([]); // Y las rutinas
    } finally {
      setLoading(false); // Asegurar que loading se ponga en false
    }
  }, [onNavigate]);

  useEffect(() => {
    fetchUserAndRoutines();
  }, [fetchUserAndRoutines]);

  const handleToggleExpand = (routineId) => { // <--- NUEVA FUNCIÓN
    setExpandedRoutines(prev => ({
      ...prev,
      [routineId]: !prev[routineId] // Alterna el estado de expansión
    }));
  };

  const handleDeleteRoutine = async (routineId) => {
    Alert.alert(
      'Confirmar Eliminación',
      '¿Estás seguro de que deseas eliminar esta rutina? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (!user) {
              Alert.alert('Error', 'Usuario no autenticado.');
              return;
            }
            setDeletingId(routineId);
            try {
              // Construir los filtros como un array de objetos
              const deleteFilters = [
                { column: 'id', operator: 'eq', value: routineId },
                { column: 'user_id', operator: 'eq', value: user.id }
              ];
              const { error } = await supabase
                .from('routines')
                .delete(deleteFilters); // Pasar los filtros como argumento

              if (error) {
                console.error('Error deleting routine:', error.message ? error.message : error);
                Alert.alert('Error', `No se pudo eliminar la rutina: ${error.message || JSON.stringify(error)}`);
              } else {
                Alert.alert('Éxito', 'Rutina eliminada correctamente.');
                setRoutines(prevRoutines => prevRoutines.filter(r => r.id !== routineId));
              }
            } catch (e) {
              console.error('Exception during routine deletion:', e.message ? e.message : e);
              Alert.alert('Error', `Excepción al eliminar rutina: ${e.message || 'Error desconocido'}`);
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  // Modificada para abrir el modal
  const handleEditRoutine = (routine) => {
    if (!routine) return;
    setEditingRoutine(routine);
    setCurrentEditText(routine.routine_content || ''); // Cargar contenido actual
    setIsEditModalVisible(true);
  };

  // Nueva función para guardar los cambios de la edición
  const handleSaveEdit = async () => {
    if (!editingRoutine || !user) {
      Alert.alert('Error', 'No se puede guardar. Falta información de la rutina o del usuario.');
      return;
    }
    if (currentEditText.trim() === '') {
      Alert.alert('Campo Vacío', 'El contenido de la rutina no puede estar vacío.');
      return;
    }

    // Log para depuración
    console.log('Intentando guardar edición:');
    console.log('Routine ID:', editingRoutine.id, typeof editingRoutine.id);
    console.log('User ID:', user.id, typeof user.id);
    console.log('Current Edit Text:', currentEditText, typeof currentEditText);

    setIsSavingEdit(true);
    try {
      const routinePayload = { routine_content: currentEditText };
      // Construir los filtros como un array de objetos
      const updateFilters = [
        { column: 'id', operator: 'eq', value: editingRoutine.id },
        { column: 'user_id', operator: 'eq', value: user.id } // Asegurar que solo el dueño pueda actualizar
      ];

      // Llamar a update pasando los datos y los filtros como argumentos separados
      // El backend ya se encarga de hacer el .select()
      const { data, error } = await supabase
        .from('routines')
        .update(routinePayload, updateFilters);

      if (error) {
        console.error('Error updating routine:', error);
        Alert.alert('Error', `No se pudo actualizar la rutina: ${error.message || JSON.stringify(error)}`);
      } else if (data && data.length > 0) {
        Alert.alert('Éxito', 'Rutina actualizada correctamente.');
        // Actualizar la lista de rutinas localmente
        setRoutines(prevRoutines =>
          prevRoutines.map(r => (r.id === editingRoutine.id ? data[0] : r))
        );
        setIsEditModalVisible(false);
        setEditingRoutine(null);
        setCurrentEditText('');
      } else {
        // Caso raro: no hay error pero no hay datos (podría ser un problema de RLS o la rutina ya no existe)
        console.warn('Update successful but no data returned. Response:', {data, error});
        Alert.alert('Aviso', 'La rutina se actualizó, pero no se recibieron datos de confirmación. Refresca si no ves los cambios.');
        // Aún así, cerramos el modal y actualizamos localmente con lo que tenemos,
        // o recargamos las rutinas si es necesario.
        // Para ser consistentes, si data es null o vacío pero no hay error,
        // podemos intentar recargar las rutinas o asumir que el cambio se hizo.
        // Por ahora, cerramos el modal.
        setIsEditModalVisible(false);
        // Opcionalmente, para asegurar la consistencia visual si el backend no devuelve el item actualizado:
        // fetchUserAndRoutines(); // Esto recargaría todas las rutinas
      }
    } catch (e) {
      console.error('Exception during routine update:', e);
      Alert.alert('Error', `Excepción al actualizar rutina: ${e.message}`);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const renderRoutineCard = (routine) => {
    const isDeletingThis = deletingId === routine.id;
    const isExpanded = !!expandedRoutines[routine.id]; // <--- OBTENER ESTADO DE EXPANSIÓN
    
    let routineTitle = routine.muscle_group || 'Rutina Guardada';
    let routineDescription = routine.routine_content || 'No hay descripción.';
    
    const titleMatch = routine.routine_content?.match(/Nombre de la Rutina:\s*(.*)/i);
    if (titleMatch && titleMatch[1]) {
        routineTitle = titleMatch[1].trim();
        routineDescription = routineDescription.replace(titleMatch[0], '').trim();
    } else if (routine.muscle_group) {
        routineTitle = `Rutina de ${routine.muscle_group}`;
    }

    const snippet = routineDescription.substring(0, 150) + (routineDescription.length > 150 ? '...' : '');
    const canExpand = routineDescription.length > 150; // Determinar si se puede expandir

    return (
      <View key={routine.id} style={styles.card}>
        <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{routineTitle}</Text>
            {canExpand && ( // Mostrar el botón solo si hay contenido para expandir
              <TouchableOpacity onPress={() => handleToggleExpand(routine.id)} style={styles.expandButton}>
                <MaterialIcons name={isExpanded ? "remove-circle-outline" : "add-circle-outline"} size={24} color="#800020" />
              </TouchableOpacity>
            )}
        </View>
        <Text style={styles.cardContentSnippet}>
          {isExpanded ? routineDescription : snippet}
        </Text>
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleEditRoutine(routine)}
            disabled={isDeletingThis}
          >
            <MaterialIcons name="edit" size={24} color="#007bff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeleteRoutine(routine.id)}
            disabled={isDeletingThis}
          >
            {isDeletingThis ? (
              <ActivityIndicator size="small" color="#dc3545" />
            ) : (
              <MaterialIcons name="delete" size={24} color="#dc3545" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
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
          <Text style={styles.screenTitle}>Mis Rutinas Guardadas</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#800020" style={styles.loader} />
          ) : routines.length === 0 ? (
            <Text style={styles.noRoutinesText}>No tienes rutinas guardadas todavía.</Text>
          ) : (
            routines.map(renderRoutineCard)
          )}
        </ScrollView>
        <BottomNavBar onNavigate={onNavigate} />
      </ImageBackground>

      {/* Modal de Edición */}
      {editingRoutine && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={isEditModalVisible}
          onRequestClose={() => {
            if (!isSavingEdit) {
              setIsEditModalVisible(false);
              setEditingRoutine(null); // Limpiar rutina en edición
            }
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                Editar Rutina: {editingRoutine.muscle_group || (editingRoutine.routine_content?.match(/Nombre de la Rutina:\s*(.*)/i) && editingRoutine.routine_content?.match(/Nombre de la Rutina:\s*(.*)/i)[1]) || 'Rutina'}
              </Text>
              <TextInput
                style={styles.modalTextInput}
                value={currentEditText}
                onChangeText={setCurrentEditText}
                placeholder="Edita el contenido de tu rutina aquí..."
                multiline
                numberOfLines={10} // Ajusta según necesidad
                editable={!isSavingEdit}
              />
              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    styles.saveButton,
                    isSavingEdit && styles.disabledButtonModal,
                  ]}
                  onPress={handleSaveEdit}
                  disabled={isSavingEdit}
                >
                  {isSavingEdit ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.modalButtonText}>Guardar Cambios</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    styles.closeButtonModal,
                    isSavingEdit && styles.disabledButtonModal,
                  ]}
                  onPress={() => {
                    setIsEditModalVisible(false);
                    setEditingRoutine(null);
                  }}
                  disabled={isSavingEdit}
                >
                  <Text style={styles.modalButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
    paddingTop: Platform.OS === 'ios' ? 120 : 100, // Ajustar según altura del Header
    paddingBottom: Platform.OS === 'ios' ? 170 : 150, // Aumentado para más espacio inferior
    flexGrow: 1,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 10,
    borderRadius: 5,
  },
  loader: {
    marginTop: 50,
  },
  noRoutinesText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 20,
    borderRadius: 5,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row', // <--- AÑADIDO
    justifyContent: 'space-between', // <--- AÑADIDO
    alignItems: 'center', // <--- AÑADIDO
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
    marginBottom:10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#800020', // Granate
    flex: 1, // Para que el título tome el espacio disponible y no se solape con el botón
    marginRight: 10, // Espacio entre el título y el botón de expandir
  },
  expandButton: { // <--- Nuevo estilo
    padding: 5, // Para hacer el área táctil un poco más grande
  },
  cardContentSnippet: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
    marginBottom: 15,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  actionButton: {
    marginLeft: 15,
    padding: 5,
  },
  // Estilos para el Modal (similares a CalendarioScreen)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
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
    fontSize: 15,
    marginBottom: 20,
    textAlignVertical: 'top', // Para multiline en Android
    minHeight: 150, // Altura mínima para el input
    backgroundColor: '#f9f9f9',
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around', // O 'flex-end' si prefieres los botones a la derecha
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120, // Ancho mínimo para los botones
  },
  saveButton: {
    backgroundColor: '#007bff', // Azul para guardar
  },
  closeButtonModal: {
    backgroundColor: '#6c757d', // Gris para cerrar/cancelar
  },
  disabledButtonModal: {
    backgroundColor: '#cccccc',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },
});