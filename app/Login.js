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
    name: "",
    email: "",
    password: "",
    age: 0,
    sex: "male",
    height: 0,
    weight: 0,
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

  const handleRegistrationStep1 = () => {
    setRegistrationStep(2);
  };

  const handleRegistrationStep2 = async () => {
    try {
      // Registrar usuario en Auth con email en minúsculas
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email.toLowerCase(),
        password: userData.password,
        options: {
          data: {
            name: userData.name.toLowerCase(),
            age: parseInt(userData.age),
            sex: userData.sex,
            height: parseFloat(userData.height),
            weight: parseFloat(userData.weight),
            created_at: new Date()
          }
        }
      });

      if (authError) throw authError;
      onRegister(authData);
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
    <View style={styles.formContainer}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Edad</Text>
        <TextInput
          style={styles.input}
          value={userData.age.toString()}
          onChangeText={(value) =>
            setUserData({ ...userData, age: Number(value) })
          }
          keyboardType="numeric"
          placeholder="Ingrese su edad"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Sexo</Text>
        <Picker
          selectedValue={userData.sex}
          style={styles.picker}
          onValueChange={(value) => setUserData({ ...userData, sex: value })}
        >
          <Picker.Item label="Masculino" value="male" />
          <Picker.Item label="Femenino" value="female" />
          <Picker.Item label="Otro" value="other" />
        </Picker>
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Altura (cm)</Text>
        <TextInput
          style={styles.input}
          value={userData.height.toString()}
          onChangeText={(value) =>
            setUserData({ ...userData, height: Number(value) })
          }
          keyboardType="numeric"
          placeholder="Ingrese su altura"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Peso (kg)</Text>
        <TextInput
          style={styles.input}
          value={userData.weight.toString()}
          onChangeText={(value) =>
            setUserData({ ...userData, weight: Number(value) })
          }
          keyboardType="numeric"
          placeholder="Ingrese su peso"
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
    </View>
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
});

export default Login;
