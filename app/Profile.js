import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ImageBackground, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { MaterialIcons } from '@expo/vector-icons';

const Profile = ({ onNavigate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Usuario Ejemplo',
    email: 'usuario@ejemplo.com',
    gender: 'male',
    age: 25,
    weight: 70,
    height: 175,
    trainingDays: 4,
    trainingDuration: 60,
    experienceLevel: 'intermediate',
    trainingPhase: 'volume'
  });

  const [tempProfile, setTempProfile] = useState(profile);

  const handleSave = () => {
    setProfile(tempProfile);
    setIsEditing(false);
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
                <Picker.Item label="Hombre" value="male" />
                <Picker.Item label="Mujer" value="female" />
                <Picker.Item label="Otro" value="other" />
              </>
            )}
            {field === 'experienceLevel' && (
              <>
                <Picker.Item label="Principiante" value="beginner" />
                <Picker.Item label="Intermedio" value="intermediate" />
                <Picker.Item label="Avanzado" value="advanced" />
              </>
            )}
            {field === 'trainingPhase' && (
              <>
                <Picker.Item label="Volumen" value="volume" />
                <Picker.Item label="Definición" value="definition" />
                <Picker.Item label="Mantenimiento" value="maintenance" />
                <Picker.Item label="Fuerza" value="strength" />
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
              {!isEditing ? (
                <TouchableOpacity 
                  style={styles.editButton} 
                  onPress={() => setIsEditing(true)}
                >
                  <MaterialIcons name="edit" size={24} color="#800020" />
                  <Text style={styles.editButtonText}>Editar</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.buttonContainer}>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.saveButton]} 
                    onPress={handleSave}
                  >
                    <MaterialIcons name="check" size={24} color="white" />
                    <Text style={styles.actionButtonText}>Guardar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.cancelButton]} 
                    onPress={() => {
                      setTempProfile(profile);
                      setIsEditing(false);
                    }}
                  >
                    <MaterialIcons name="close" size={24} color="white" />
                    <Text style={styles.actionButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={styles.profileContent}>
              {renderField('Nombre', profile.name, 'name')}
              {renderField('Email', profile.email, 'email')}
              {renderField('Género', profile.gender === 'male' ? 'Hombre' : 
                profile.gender === 'female' ? 'Mujer' : 'Otro', 'gender', 'select')}
              {renderField('Edad', profile.age, 'age', 'number')}
              {renderField('Peso (kg)', profile.weight, 'weight', 'number')}
              {renderField('Altura (cm)', profile.height, 'height', 'number')}
              {renderField('Días de entrenamiento', profile.trainingDays, 'trainingDays', 'number')}
              {renderField('Duración del entrenamiento (min)', profile.trainingDuration, 'trainingDuration', 'number')}
              {renderField('Nivel de experiencia', 
                profile.experienceLevel === 'beginner' ? 'Principiante' :
                profile.experienceLevel === 'intermediate' ? 'Intermedio' : 'Avanzado',
                'experienceLevel', 'select')}
              {renderField('Fase de entrenamiento',
                profile.trainingPhase === 'volume' ? 'Volumen' :
                profile.trainingPhase === 'definition' ? 'Definición' :
                profile.trainingPhase === 'maintenance' ? 'Mantenimiento' : 'Fuerza',
                'trainingPhase', 'select')}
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