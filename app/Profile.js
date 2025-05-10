import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ImageBackground, Platform, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

const Profile = ({ onNavigate }) => {
  const [isEditing, setIsEditing] = useState(false);  // Agregar este estado
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    gender: '',
    age: 0,
    weight: 0,
    height: 0,
    trainingDays: 0,
    trainingDuration: 0,
    experienceLevel: '',
    trainingPhase: ''
  });

  const [tempProfile, setTempProfile] = useState(profile);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No se encontró usuario');

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        const profileData = {
          name: data.nombre || '',
          email: user.email,
          gender: data.sexo || '',
          age: data.edad || 0,
          weight: data.peso || 0,
          height: data.altura || 0,
          trainingDays: data.dias_por_semana || 0,
          trainingDuration: data.tiempo_por_sesion || 0,
          experienceLevel: data.nivel || '',
          trainingPhase: data.objetivo || ''
        };
        setProfile(profileData);
        setTempProfile(profileData);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los datos del perfil');
      console.error('Error fetching profile:', error);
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
              const { data: existingProfile } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', user.id)
                .single();

              let error;
              
              if (existingProfile) {
                // Si existe, actualizamos
                const { error: updateError } = await supabase
                  .from('profiles')
                  .update({
                    nombre: tempProfile.name,
                    sexo: tempProfile.gender,
                    edad: parseInt(tempProfile.age),
                    peso: parseFloat(tempProfile.weight),
                    altura: parseFloat(tempProfile.height),
                    dias_por_semana: parseInt(tempProfile.trainingDays),
                    tiempo_por_sesion: parseInt(tempProfile.trainingDuration),
                    nivel: tempProfile.experienceLevel,
                    objetivo: tempProfile.trainingPhase
                  })
                  .eq('user_id', user.id);
                error = updateError;
              } else {
                // Si no existe, insertamos
                const { error: insertError } = await supabase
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
                    objetivo: tempProfile.trainingPhase
                  }]);
                error = insertError;
              }

              if (error) {
                console.error('Error en la actualización:', error);
                throw error;
              }

              console.log('Perfil actualizado exitosamente');
              setIsEditing(false);
              setProfile(tempProfile);
              Alert.alert('Éxito', 'Perfil actualizado correctamente');
              
              await fetchProfile();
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
        type === 'select' ? (
          <Picker
            selectedValue={tempProfile[field]}
            style={styles.picker}
            onValueChange={(value) => setTempProfile({...tempProfile, [field]: value})}
          >
            {field === 'gender' && (
              <>
                <Picker.Item label="Hombre" value="Hombre" />
                <Picker.Item label="Mujer" value="Mujer" />
                <Picker.Item label="Otro" value="Otro" />
              </>
            )}
            {field === 'experienceLevel' && (
              <>
                <Picker.Item label="Menos de 1 año" value="Menos de 1 año" />
                <Picker.Item label="1-2 años" value="1-2 años" />
                <Picker.Item label="Más de 2 años" value="Más de 2 años" />
              </>
            )}
            {field === 'trainingPhase' && (
              <>
                <Picker.Item label="Pérdida de peso" value="Pérdida de peso" />
                <Picker.Item label="Ganancia muscular" value="Ganancia muscular" />
                <Picker.Item label="Mantenimiento" value="Mantenimiento" />
                <Picker.Item label="Rendimiento" value="Rendimiento" />
              </>
            )}
          </Picker>
        ) : (
          <TextInput
            style={styles.input}
            value={String(tempProfile[field])}
            onChangeText={(value) => 
              setTempProfile({
                ...tempProfile, 
                [field]: type === 'number' ? Number(value) : value
              })
            }
            keyboardType={type === 'number' ? 'numeric' : 'default'}
          />
        )
      ) : (
        <Text style={styles.value}>{value}</Text>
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
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.card}>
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
              {renderField('Género', profile.gender, 'gender', 'select')}
              {renderField('Edad', profile.age, 'age', 'number')}
              {renderField('Peso (kg)', profile.weight, 'weight', 'number')}
              {renderField('Altura (cm)', profile.height, 'height', 'number')}
              {renderField('Días de entrenamiento', profile.trainingDays, 'trainingDays', 'number')}
              {renderField('Duración del entrenamiento (min)', profile.trainingDuration, 'trainingDuration', 'number')}
              {renderField('Nivel de experiencia', profile.experienceLevel, 'experienceLevel', 'select')}
              {renderField('Fase de entrenamiento', profile.trainingPhase, 'trainingPhase', 'select')}
            </View>
          </View>
          <Footer />
        </ScrollView>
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
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: 40,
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
  picker: {
    backgroundColor: 'white',
    borderRadius: 5,
  },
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