import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ImageBackground, Platform, Alert } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

const Profile = ({ onNavigate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    gender: '',  // Cambiado de 'Seleccione una opción' a ''
    age: 0,
    weight: 0,
    height: 0,
    trainingDays: 0,
    trainingDuration: 0,
    experienceLevel: '',  // Cambiado de 'Seleccione una opción' a ''
    trainingPhase: ''  // Cambiado de 'Seleccione una opción' a ''
  });

  const [tempProfile, setTempProfile] = useState(profile);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      console.log('Usuario encontrado:', user);

      if (!user) throw new Error('No se encontró usuario');

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      console.log('Respuesta completa de profiles:', { data, error });

      if (error) {
        console.error('Error fetching profile:', error.message, error.code);
        // Manejar el caso específico donde no se encuentra el perfil (ej. error PGRST116)
        if (error.code === 'PGRST116' || (error.message && error.message.toLowerCase().includes('no rows found'))) {
          console.warn('No profile found for this user. Using default values.');
          // Usar el estado inicial del perfil, pero asegurar que el email del usuario esté presente
          const defaultProfileState = {
            name: '',
            email: user.email || '',
            gender: '',
            age: 0,
            weight: 0,
            height: 0,
            trainingDays: 0,
            trainingDuration: 0,
            experienceLevel: '',
            trainingPhase: '',
            equipment: '',
            injuries: ''
          };
          setProfile(defaultProfileState);
          setTempProfile(defaultProfileState);
        } else {
          // Para otros errores, lanzar para que el catch general los maneje
          throw error;
        }
      } else if (data) { // <--- CONDICIÓN CORREGIDA AQUÍ
        // Si `data` existe (es decir, el objeto del perfil fue encontrado y no es null/undefined)
        // `data` es el objeto del perfil directamente, no un array.
        const profileFromDb = data; // `data` ya es el objeto del perfil
        console.log('Datos del perfil recibidos (objeto directo):', profileFromDb);
        
        const newProfileData = {
          name: profileFromDb.nombre || '',
          email: user.email || '', // El email viene del objeto user de auth
          gender: profileFromDb.sexo || '',
          age: profileFromDb.edad || 0,
          weight: profileFromDb.peso || 0,
          height: profileFromDb.altura || 0,
          trainingDays: profileFromDb.dias_por_semana || 0,
          trainingDuration: profileFromDb.tiempo_por_sesion || 0,
          experienceLevel: profileFromDb.nivel || '',
          trainingPhase: profileFromDb.objetivo || '',
          equipment: profileFromDb.equipamiento || '',
          injuries: profileFromDb.lesiones || ''
        };
        console.log('Profile Data procesado (corregido):', newProfileData);
        setProfile(newProfileData);
        setTempProfile(newProfileData);
      } else {
        // Caso donde `data` es null o undefined, y no hubo error explícito.
        // Esto podría significar que no existe un perfil para el usuario y Supabase no devolvió un error PGRST116.
        console.warn('No profile data found (data is null/undefined) and no error. Using default values.');
        const defaultProfileState = {
            name: '',
            email: user.email || '',
            gender: '',
            age: 0,
            weight: 0,
            height: 0,
            trainingDays: 0,
            trainingDuration: 0,
            experienceLevel: '',
            trainingPhase: '',
            equipment: '',
            injuries: ''
        };
        setProfile(defaultProfileState);
        setTempProfile(defaultProfileState);
      }
    } catch (error) {
      console.error('Error detallado al cargar el perfil:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos del perfil: ' + error.message);
    }
};

  const handleEdit = () => {
    setTempProfile(profile);
    Alert.alert(
      "Editar Perfil",
      "Los campos serán editables. ¿Desea continuar?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Continuar",
          onPress: () => {
            const updatedProfile = { ...profile };
            setTempProfile(updatedProfile);
            setIsEditing(true);  // Activar modo edición
          }
        }
      ]
    );
  };

  const handleSave = async () => {
    Alert.alert(
      "Confirmar Cambios",
      "¿Está seguro de que desea guardar los cambios?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Guardar",
          onPress: async () => {
            try {
              console.log('Iniciando actualización del perfil');
              const { data: { user } } = await supabase.auth.getUser();
              if (!user) throw new Error('No se encontró usuario');
              
              console.log('Usuario encontrado:', user.id);
              // Primero verificamos si existe un perfil para este usuario
              const { data: existingProfileArray, error: fetchError } = await supabase // supabase.from().select().eq().single() returns { data, error }
                .from('profiles')
                .select('*')
                .eq('user_id', user.id)
                .single();

          
              if (fetchError && fetchError.message && !fetchError.message.toLowerCase().includes('no rows found') && fetchError.code !== 'PGRST116') {
                 // If it's an actual error other than "no rows found"
                throw fetchError;
              }
              
              const existingProfile = existingProfileArray; // data from single() is the profile object or null

              let result; // To store the result of insert or update operation
              
              if (existingProfile) {
                // Si existe, actualizamos
                result = await supabase
                  .from('profiles')
                  .update(
                    { // Objeto de datos a actualizar
                      nombre: tempProfile.name,
                      sexo: tempProfile.gender,
                      edad: parseInt(tempProfile.age),
                      peso: parseFloat(tempProfile.weight),
                      altura: parseFloat(tempProfile.height),
                      dias_por_semana: parseInt(tempProfile.trainingDays),
                      tiempo_por_sesion: parseInt(tempProfile.trainingDuration),
                      nivel: tempProfile.experienceLevel,
                      objetivo: tempProfile.trainingPhase,
                      equipamiento: tempProfile.equipment, // <--- AÑADIDO AQUÍ
                      lesiones: tempProfile.injuries  
                    },
                    { user_id: user.id } // Objeto de filtros para la condición match
                  );
              } else {
                // Si no existe, insertamos
                result = await supabase
                  .from('profiles')
                  .insert([{
                    user_id: user.id,
                    nombre: tempProfile.name,
                    sexo: tempProfile.gender,
                    edad: parseInt(tempProfile.age),
                    peso: parseFloat(tempProfile.weight),
                    altura: parseFloat(tempProfile.height),
                    dias_por_semana: parseInt(tempProfile.trainingDays),
                    tiempo_por_sesion: parseInt(tempProfile.trainingDuration),
                    nivel: tempProfile.experienceLevel,
                    objetivo: tempProfile.trainingPhase,
                    equipamiento: tempProfile.equipment, // <--- AÑADIDO AQUÍ
                    lesiones: tempProfile.injuries  
                  }]);
              }

              // Tu wrapper de supabase.js devuelve la respuesta del backend directamente.
              // El backend devuelve { data, error } para las operaciones de Supabase.
              if (result.error) {
                console.error('Error en la operación de base de datos:', result.error);
                throw result.error;
              }

              console.log('Perfil actualizado exitosamente');
              setIsEditing(false);
              setProfile(tempProfile); // Actualiza el perfil local con los datos temporales guardados
              Alert.alert('Éxito', 'Perfil actualizado correctamente');
              
              await fetchProfile(); // Vuelve a cargar el perfil para asegurar consistencia
            } catch (error) {
              console.error('Error detallado:', error);
              Alert.alert('Error', 'No se pudo actualizar el perfil: ' + error.message);
            }
          }
        }
      ]
    );
  };

  const renderField = (label, value, field, type = 'text') => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>
      {isEditing ? (
        <TextInput
          style={styles.input}
          value={String(tempProfile[field] || '')}
          onChangeText={(value) => 
            setTempProfile({
              ...tempProfile, 
              [field]: type === 'number' ? Number(value) : value
            })
          }
          keyboardType={type === 'number' ? 'numeric' : 'default'}
          editable={field !== 'email'}
        />
      ) : (
        <Text style={styles.value}>
          {value || 'No especificado'}
        </Text>
      )}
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
          contentContainerStyle={styles.scrollContent} // MODIFICADO AQUÍ
        >
          <View style={styles.profileHeader}>
            <View style={styles.headerContainer}>
              <Text style={styles.title}>Perfil de Usuario</Text>
              <TouchableOpacity 
                style={styles.editButton} 
                onPress={isEditing ? handleSave : handleEdit}
              >
                <MaterialIcons name={isEditing ? "save" : "edit"} size={24} color="#800020" />
                <Text style={styles.editButtonText}>
                  {isEditing ? "Guardar Cambios" : "Editar"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.profileContent}>
              {renderField('Nombre', profile.name, 'name')}
              {renderField('Email', profile.email, 'email')}
              {renderField('Género', profile.gender, 'gender')}
              {renderField('Edad', profile.age, 'age', 'number')}
              {renderField('Peso (kg)', profile.weight, 'weight', 'number')}
              {renderField('Altura (cm)', profile.height, 'height', 'number')}
              {renderField('Días de entrenamiento', profile.trainingDays, 'trainingDays', 'number')}
              {renderField('Duración del entrenamiento (min)', profile.trainingDuration, 'trainingDuration', 'number')}
              {renderField('Nivel de experiencia', profile.experienceLevel, 'experienceLevel')}
              {renderField('Fase de entrenamiento', profile.trainingPhase, 'trainingPhase')}
              {renderField('Equipamiento', profile.equipment, 'equipment')}
              {renderField('lesiones', profile.injuries, 'injuries')}
            </View>
          </View>
        
        </ScrollView>
        <Footer onNavigate={onNavigate} />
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
    paddingBottom: 40,
    // flexGrow: 1, // Puedes añadir esto si el contenido es más pequeño que la pantalla y quieres que se expanda
  },
  profileHeader: { // AÑADIDO AQUÍ
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20, // O el margen que consideres adecuado
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 20,
    marginBottom: 40,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#800020',
  },
  profileContent: {
    gap: 15,
  },
  fieldContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    color: '#666',
    paddingVertical: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 8,
    fontSize: 16,
    backgroundColor: 'white',
  },
  // Eliminamos los estilos relacionados con el Picker
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#800020',
  },
  editButtonText: {
    color: '#800020',
    marginLeft: 5,
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 5,
    minWidth: 100,
    justifyContent: 'center',
  },
  saveButton: {
    backgroundColor: '#28a745',
  },
  cancelButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    color: 'white',
    marginLeft: 5,
    fontSize: 16,
  },
});

export default Profile;