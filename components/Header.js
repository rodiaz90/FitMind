import React, { useState, useRef } from 'react';
import { View, Pressable, Image, Text, StyleSheet, Animated, Dimensions, Platform, StatusBar } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const Header = ({ isLoggedIn }) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-300)).current;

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

        <Pressable style={styles.logoutButton}>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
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
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Inicio</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Rutinas</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Crear Rutina</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Calendario</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Ejercicios</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Progreso</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={() => {}}>
          <Text style={styles.menuText}>Perfil</Text>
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
    height: Platform.OS === 'ios' ? 120 : 100,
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
    backgroundColor: '#800020',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 140,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  logoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Header;