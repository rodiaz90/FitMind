import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import Splash from './components/SplashScreen';
import Login from './components/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

// Mantener el splash visible mientras cargamos los recursos
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('dashboard');

  useEffect(() => {
    async function prepare() {
      try {
        // Simular tiempo de carga
        await new Promise(resolve => setTimeout(resolve, 2000));
        // Cuando todo esté listo, ocultar el splash screen
        await SplashScreen.hideAsync();
        setIsReady(true);
      } catch (e) {
        console.warn(e);
      }
    }

    prepare();
  }, []);

  const handleLogin = (username, password) => {
    // Aquí implementarías la lógica real de autenticación
    setIsLoggedIn(true);
  };

  const handleRegister = (userData) => {
    // Aquí implementarías la lógica real de registro
    setIsLoggedIn(true);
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
            {currentScreen === 'dashboard' && <Dashboard onNavigate={setCurrentScreen} />}
            {currentScreen === 'profile' && <Profile onNavigate={setCurrentScreen} />}
          </>
        )}
        <StatusBar style="auto" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
  },
});
