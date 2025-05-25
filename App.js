// Importa React y hooks necesarios
import React, { useState, useEffect } from "react";

// Importa componentes de React Native para estilos y diseño
import { StyleSheet, View, Alert } from "react-native";

// Importa la barra de estado (superior) para controlarla visualmente
import { StatusBar } from "expo-status-bar";

// Importa SplashScreen para controlar la pantalla de carga inicial
import * as SplashScreen from "expo-splash-screen";

// Importa componentes de la aplicación
import Splash from "./components/SplashScreen";
import Login from "./app/Login";
import Dashboard from "./app/Dashboard";
import Profile from "./app/Profile";
import RutinaChatScreen from "./app/RutinasChatScreen";
import DietasChatScreen from "./app/DietasChatScreen"; // Importar la nueva pantalla
import CalendarioScreen from "./app/CalendarioScreen"; // <--- AÑADIR ESTA LÍNEA
import EjerciciosScreen from "./app/EjerciciosScreen"; // <--- AÑADIR ESTA LÍNEA
import LegalScreen from "./app/LegalScreen"; // <--- AÑADIR ESTA LÍNEA
import ContactScreen from "./app/ContactScreen"; // <--- AÑADIR ESTA LÍNEA
import ChatIAScreen from "./app/ChatIAScreen"; // <--- AÑADIR ESTA LÍNEA
import RutinasGuardadasScreen from "./app/RutinasGuardadasScreen"; // Importar la nueva pantalla

// Evita que el splash screen se oculte automáticamente
SplashScreen.preventAutoHideAsync();

export default function App() {
  // Estado para saber si la app terminó de "prepararse"
  const [isReady, setIsReady] = useState(false);

  // Estado para saber si el usuario ha iniciado sesión
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Estado para controlar qué pantalla se muestra ('dashboard' o 'profile')
  const [currentScreen, setCurrentScreen] = useState("dashboard");

  // useEffect se ejecuta una vez cuando el componente se monta
  useEffect(() => {
    async function prepare() {
      try {
        // Simula tiempo de carga con una espera de 2 segundos
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Oculta el splash screen manualmente
        await SplashScreen.hideAsync();

        // Marca la app como lista para renderizar
        setIsReady(true);
      } catch (e) {
        // Muestra advertencia si algo falla
        console.warn(e);
      }
    }

    // Ejecuta la función asincrónica al montar el componente
    prepare();
  }, []);

  // Función que se llama al hacer login (futura lógica de autenticación)
  const handleLogin = (username, password) => {
    setIsLoggedIn(true); // Marca al usuario como logueado
  };

  // Función que se llama al registrarse (futura lógica de registro)
  const handleRegister = (userData) => {
    setIsLoggedIn(true); // Marca al usuario como logueado
  };

  // Añadir la función handleLogout
  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentScreen("dashboard");
  };

  if (!isReady) {
    return <Splash />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {!isLoggedIn ? (
          <Login onLogin={handleLogin} onRegister={handleRegister} />
        ) : (
          <>
            {currentScreen === "dashboard" && (
              <Dashboard onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "profile" && (
              <Profile onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "rutina" && (
              <RutinaChatScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "dieta" && (
              <DietasChatScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "calendario" && (
              <CalendarioScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "ejercicios" && ( // <--- AÑADIR ESTE BLOQUE
              <EjerciciosScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "legal" && ( // <--- AÑADIR ESTE BLOQUE
              <LegalScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "contact" && ( // <--- AÑADIR ESTE BLOQUE
              <ContactScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "chat" && ( // <--- AÑADIR ESTE BLOQUE
              <ChatIAScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}

            {currentScreen === "rutinasGuardadas" && ( // <--- AÑADIR ESTE BLOQUE
              <RutinasGuardadasScreen onNavigate={(screen) => {
                if (screen === 'login') {
                  handleLogout();
                } else {
                  setCurrentScreen(screen);
                }
              }} />
            )}
          </>
        )}
        <StatusBar style="auto" />
      </View>
    </View>
  );
}

// Estilos generales para la app
const styles = StyleSheet.create({
  container: {
    flex: 1, // Ocupa toda la pantalla
    backgroundColor: "#fff", // Fondo blanco
  },
  content: {
    flex: 1, // También ocupa todo el espacio del contenedor
  },
});
