import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import Logo from "../components/Logo";
import { supabase } from "../lib/supabase";

const Login = ({ onLogin, onRegister }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [registrationStep, setRegistrationStep] = useState(1);

  // Estados para login
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Estados para registro
  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });

  // Estado para datos de perfil
  const [profileData, setProfileData] = useState({
    sexo: "",
    edad: "",
    altura: "",
    peso: "",
    nivel: "",
    objetivo: "",
    dias_por_semana: "",
    tiempo_por_sesion: "",
    equipamiento: "",
    lesiones: ""
  });

  const handleLoginSubmit = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: username.toLowerCase(),
        password: password,
      });

      if (error) throw error;
      
      // Ya no necesitamos buscar en una tabla users separada
      // La información del usuario viene directamente de auth
      onLogin(data);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleRegistrationStep1 = async () => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email.toLowerCase(),
        password: userData.password
      });

      if (authError) throw authError;
      setRegistrationStep(2);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleRegistrationStep2 = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            user_id: user.id,
            nombre: userData.name,
            sexo: profileData.sexo,
            edad: parseInt(profileData.edad),
            altura: parseInt(profileData.altura),
            peso: parseInt(profileData.peso),
            nivel: profileData.nivel,
            objetivo: profileData.objetivo,
            dias_por_semana: parseInt(profileData.dias_por_semana),
            tiempo_por_sesion: parseInt(profileData.tiempo_por_sesion),
            equipamiento: profileData.equipamiento,
            lesiones: profileData.lesiones
          }
        ]);

      if (profileError) throw profileError;
      onRegister({ user, profile: profileData });
    } catch (error) {
      alert(error.message);
    }
  };

  const renderLoginForm = () => (
    <View style={styles.formContainer}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Usuario</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="Ingrese su usuario"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Ingrese su contraseña"
        />
      </View>
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handleLoginSubmit}
      >
        <Text style={styles.buttonText}>Iniciar Sesión</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRegistrationStep1 = () => (
    <View style={styles.formContainer}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nombre</Text>
        <TextInput
          style={styles.input}
          value={userData.name}
          onChangeText={(value) => setUserData({ ...userData, name: value })}
          placeholder="Ingrese su nombre"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={userData.email}
          onChangeText={(value) => setUserData({ ...userData, email: value })}
          keyboardType="email-address"
          placeholder="Ingrese su email"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          value={userData.password}
          onChangeText={(value) =>
            setUserData({ ...userData, password: value })
          }
          secureTextEntry
          placeholder="Ingrese su contraseña"
        />
      </View>
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handleRegistrationStep1}
      >
        <Text style={styles.buttonText}>Siguiente</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRegistrationStep2 = () => (
    <ScrollView style={styles.formContainer}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Sexo</Text>
        <Picker
          selectedValue={profileData.sexo}
          style={styles.picker}
          onValueChange={(value) => setProfileData({ ...profileData, sexo: value })}
        >
          <Picker.Item label="Seleccione su sexo" value="" />
          <Picker.Item label="Hombre" value="Hombre" />
          <Picker.Item label="Mujer" value="Mujer" />
          <Picker.Item label="Otro" value="Otro" />
        </Picker>
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Edad</Text>
        <TextInput
          style={styles.input}
          value={profileData.edad}
          onChangeText={(value) => setProfileData({ ...profileData, edad: value })}
          keyboardType="numeric"
          placeholder="Ingrese su edad"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Altura (cm)</Text>
        <TextInput
          style={styles.input}
          value={profileData.altura}
          onChangeText={(value) => setProfileData({ ...profileData, altura: value })}
          keyboardType="numeric"
          placeholder="Ingrese su altura"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Peso (kg)</Text>
        <TextInput
          style={styles.input}
          value={profileData.peso}
          onChangeText={(value) => setProfileData({ ...profileData, peso: value })}
          keyboardType="numeric"
          placeholder="Ingrese su peso"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nivel de experiencia</Text>
        <Picker
          selectedValue={profileData.nivel}
          style={styles.picker}
          onValueChange={(value) => setProfileData({ ...profileData, nivel: value })}
        >
          <Picker.Item label="Seleccione su nivel" value="" />
          <Picker.Item label="Menos de 1 año" value="Menos de 1 año" />
          <Picker.Item label="1 año" value="1 año" />
          <Picker.Item label="2 años" value="2 años" />
          <Picker.Item label="Más de 2 años" value="Más de 2 años" />
        </Picker>
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Objetivo</Text>
        <Picker
          selectedValue={profileData.objetivo}
          style={styles.picker}
          onValueChange={(value) => setProfileData({ ...profileData, objetivo: value })}
        >
          <Picker.Item label="Seleccione su objetivo" value="" />
          <Picker.Item label="Hipertrofia" value="Hipertrofia" />
          <Picker.Item label="Definición" value="Definición" />
          <Picker.Item label="Recomposición corporal" value="Recomposición corporal" />
          <Picker.Item label="Pérdida de peso" value="Pérdida de peso" />
        </Picker>
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Días por semana</Text>
        <TextInput
          style={styles.input}
          value={profileData.dias_por_semana}
          onChangeText={(value) => setProfileData({ ...profileData, dias_por_semana: value })}
          keyboardType="numeric"
          placeholder="¿Cuántos días entrena por semana?"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Tiempo por sesión (minutos)</Text>
        <TextInput
          style={styles.input}
          value={profileData.tiempo_por_sesion}
          onChangeText={(value) => setProfileData({ ...profileData, tiempo_por_sesion: value })}
          keyboardType="numeric"
          placeholder="¿Cuántos minutos por sesión?"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Equipamiento</Text>
        <Picker
          selectedValue={profileData.equipamiento}
          style={styles.picker}
          onValueChange={(value) => setProfileData({ ...profileData, equipamiento: value })}
        >
          <Picker.Item label="Seleccione su equipamiento" value="" />
          <Picker.Item label="Gimnasio" value="Gimnasio" />
          <Picker.Item label="Barras de calistenia" value="Barras de calistenia" />
          <Picker.Item label="En casa" value="En casa" />
        </Picker>
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Lesiones o condiciones especiales</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={profileData.lesiones}
          onChangeText={(value) => setProfileData({ ...profileData, lesiones: value })}
          multiline
          numberOfLines={4}
          placeholder="Describa sus lesiones o condiciones especiales si las tiene"
        />
      </View>
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handleRegistrationStep2}
      >
        <Text style={styles.buttonText}>Registrarse</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => setRegistrationStep(1)}
      >
        <Text style={styles.secondaryButtonText}>Volver</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <ImageBackground
      source={require("../assets/backgroundLogin.jpg")}
      style={styles.background}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.logoContainer}>
          <Logo />
        </View>

        {isLoginMode
          ? renderLoginForm()
          : registrationStep === 1
          ? renderRegistrationStep1()
          : renderRegistrationStep2()}

        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => {
            setIsLoginMode(!isLoginMode);
            setRegistrationStep(1);
          }}
        >
          <Text style={styles.toggleButtonText}>
            {isLoginMode
              ? "¿No tienes cuenta? Regístrate"
              : "¿Ya tienes cuenta? Inicia sesión"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <View style={styles.systemControlsOverlay} />
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  formContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: 20,
    borderRadius: 10,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    padding: 10,
    backgroundColor: "white",
  },
  picker: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
  },
  primaryButton: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
    marginBottom: 10,
  },
  secondaryButton: {
    backgroundColor: "#6c757d",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButtonText: {
    color: "white",
    fontSize: 16,
  },
  toggleButton: {
    marginTop: 20,
    alignItems: "center",
  },
  toggleButtonText: {
    color: "white",
    fontSize: 16,
    textDecorationLine: "underline",
  },
  systemControlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50, // Altura aproximada de la barra de navegación del sistema. Ajusta si es necesario.
    backgroundColor: 'rgba(0, 0, 0, 1)', // Aumentada la opacidad (0.3 a 0.5)
    zIndex: 1, // Añadido zIndex para asegurar que esté por encima del fondo pero no interfiera con modales, etc.
  },
});

export default Login;
