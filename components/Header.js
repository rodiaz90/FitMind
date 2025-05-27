import React, { useState, useRef } from 'react';
import { View, Pressable, Image, Text, StyleSheet, Animated, Dimensions, Platform, StatusBar, Alert, ScrollView } from 'react-native'; // Añadido ScrollView
import { MaterialIcons } from '@expo/vector-icons';
import Footer from './Footer'; // <--- AÑADIR IMPORTACIÓN DEL FOOTER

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
          style={[styles.logoutButton, isPressed && styles.logoutButtonPressed]} // Aplicamos estilos al Pressable
          onPressIn={() => setIsPressed(true)}
          onPressOut={() => setIsPressed(false)}
          onPress={handleLogout}
          testID="logout-button" // Añadido para facilitar las pruebas si es necesario
        >
          <MaterialIcons name="logout" size={25} color="#800020" /> 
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
        {/* Envolver los items del menú y el Footer para posicionar el Footer abajo */}
        <View style={styles.sideMenuContent}> 
          <ScrollView style={styles.menuItemsContainer}>
            <Pressable style={styles.menuItem} onPress={() => {
              onNavigate('dashboard');
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Inicio</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={() => {
              onNavigate('rutinasGuardadas');
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Mis Rutinas</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={() => { 
              onNavigate('calendario'); 
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Calendario</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={() => {
              onNavigate('ejercicios'); 
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Ejercicios</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={() => {
              onNavigate('rutina');
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Crear Rutina</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={() => {
              onNavigate('dieta'); 
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Crear Dieta</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={() => {
              onNavigate('chat'); 
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Chat IA</Text>
            </Pressable>
            <Pressable style={styles.menuItem} onPress={() => {
              onNavigate('profile');
              toggleMenu();
            }}>
              <Text style={styles.menuText}>Perfil</Text>
            </Pressable>
            {/* El enlace de Progreso ha sido eliminado */}
          </ScrollView>
          
          <Footer onNavigate={(screen) => {
            onNavigate(screen);
            toggleMenu(); // Cerrar el menú después de navegar desde el footer
          }} />
        </View>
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
  logoutButton: { // Estilo para el botón de logout (el Pressable que envuelve el icono)
    padding: 8, // Un padding para que el área táctil sea un poco más grande que el icono
    borderRadius: 20, // Opcional: para hacerlo circular si se desea un fondo
    // backgroundColor: 'transparent', // Por defecto es transparente
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5, // Un pequeño margen a la derecha si es necesario
  },
  logoutButtonPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)', // Un feedback visual sutil al presionar
  },
  // Los estilos logoutText y logoutTextPressed ya no son necesarios y pueden eliminarse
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
    paddingTop: Platform.OS === 'ios' ? 120 : 100, // Padding superior para el header
    // Quitar padding general para que el sideMenuContent lo maneje
    // padding: 20, // Eliminado o ajustado si es necesario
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
  sideMenuContent: { // Nuevo estilo
    flex: 1, // Ocupa todo el espacio vertical disponible en sideMenu
    justifyContent: 'space-between', // Empuja el Footer hacia abajo
    paddingHorizontal: 20, // Padding horizontal para el contenido del menú
    paddingBottom: 40, // Aumentado de 20 a 40 para subir el Footer
  },
  menuItemsContainer: { // Nuevo estilo para el contenedor de los items del menú
    // Este contenedor puede permitir el scroll si hay muchos items
    // No necesita flex: 1 aquí porque sideMenuContent ya lo gestiona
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
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: 25,
    borderWidth: 0,
    borderColor: '#800020',
    minWidth: 40,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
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

export default Header; // Asegúrate que la exportación sea la correcta (Header o { Header })