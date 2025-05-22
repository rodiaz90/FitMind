import React, { useState, useRef } from 'react';
import { View, Pressable, Image, Text, StyleSheet, Animated, Dimensions, Platform, StatusBar, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export const Header = ({ isLoggedIn, onNavigate, userData }) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-300)).current;
  const [isPressed, setIsPressed] = useState(false);

  const toggleMenu = () => {
    const toValue = menuVisible ? -300 : 0;
    Animated.spring(slideAnim, {
      toValue,
      useNativeDriver: false,
      stiffness: 1000,
      damping: 500,
      mass: 3,
    }).start();
    setMenuVisible(!menuVisible);
  };

  const handleLogout = () => {
    Alert.alert(
      "Cerrar Sesión",
      `¿Estás seguro que deseas cerrar tu sesión?`,
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Salir",
          onPress: () => {
            // Navegar a la pantalla de login
            onNavigate('login');
          },
          style: "destructive"
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable 
          onPress={toggleMenu} 
          style={styles.logoContainer}
          testID="menu-button"
        >
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
          />
        </Pressable>

        <Pressable 
          style={[styles.logoutButton, isPressed && styles.logoutButtonPressed]}
          onPressIn={() => setIsPressed(true)}
          onPressOut={() => setIsPressed(false)}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutText, isPressed && styles.logoutTextPressed]}>
            Cerrar Sesión
          </Text>
        </Pressable>
      </View>

      {menuVisible && (
        <Pressable 
          style={styles.overlay}
          onPress={toggleMenu}
        />
      )}

      <Animated.View
        style={[
          styles.sideMenu,
          {
            transform: [{
              translateX: slideAnim
            }],
          },
        ]}
      >
        <Pressable style={styles.menuItem} onPress={() => {
          onNavigate('dashboard');
          toggleMenu();
        }}>
          <Text style={styles.menuText}>Inicio</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Rutinas</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {
          onNavigate('rutina');
          toggleMenu();
        }}>
          <Text style={styles.menuText}>Crear Rutina</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {
          onNavigate('dieta'); // Nueva navegación
          toggleMenu();
        }}>
          <Text style={styles.menuText}>Crear Dieta</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => { 
          onNavigate('calendario'); 
          toggleMenu();
        }}>
          <Text style={styles.menuText}>Calendario</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {
          onNavigate('ejercicios'); // <--- CAMBIAR AQUÍ
          toggleMenu();
        }}>
          <Text style={styles.menuText}>Ejercicios</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Progreso</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {
          onNavigate('profile');
          toggleMenu();
        }}>
          <Text style={styles.menuText}>Perfil</Text>
        </Pressable>
        {/* Nuevo elemento del menú para el chat */}
        <Pressable style={styles.menuItem} onPress={() => {
          onNavigate('chat'); // Navega a la nueva pantalla 'chat'
          toggleMenu();
        }}>
          <Text style={styles.menuText}>Chat IA</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 30,
    height: Platform.OS === 'ios' ? 110 : 90,
    zIndex: 1000,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: Platform.OS === 'ios' ? 10 : 0,
    marginLeft: 5,
  },
  logo: {
    width: '90%',
    height: '90%',
    resizeMode: 'contain',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    height: Dimensions.get('window').height,
    zIndex: 998, // Justo debajo del menú lateral
  },
  sideMenu: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 250,
    backgroundColor: 'rgba(128, 0, 32, 0.95)',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 120 : 100,
    height: Dimensions.get('window').height,
    zIndex: 9999,
    elevation: 9999,
    shadowColor: '#000',
    shadowOffset: {
      width: 2,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  menuItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  menuText: {
    color: 'white',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: 'transparent',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#800020',
    minWidth: 100,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButtonPressed: {
    backgroundColor: '#800020',
  },
  logoutText: {
    color: '#800020',
    fontSize: 13,
    fontWeight: 'bold',
  },
  logoutTextPressed: {
    color: 'white',
  },
});

export default Header;