import React from 'react';
import { View, TouchableOpacity, Image, StyleSheet, Platform } from 'react-native';

const BottomNavBar = ({ onNavigate }) => {
  return (
    <View style={styles.navBarWrapper}>
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navButton} onPress={() => onNavigate('dieta')}>
          <Image source={require('../assets/bascula.png')} style={styles.icon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => onNavigate('chat')}>
          <Image source={require('../assets/cerebro.png')} style={styles.icon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => onNavigate('rutina')}>
          <Image source={require('../assets/barra.png')} style={styles.icon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1c1c1c', // Dark background for system navigation area
    paddingBottom: Platform.OS === 'ios' ? 60 : 50, // Aumentado para Android
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'center', // Cambiado de 'space-around' a 'center'
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)', // Light background for buttons
    height: Platform.OS === 'ios' ? 65 : 60, // Increased height for interactive area
    // borderTopWidth: 1, // Optional: if you want a separator line above the light part
    // borderTopColor: '#e0e0e0', // Optional: color for the separator
    paddingHorizontal: 20, // Añadido para dar un respiro en los bordes
  },
  navButton: {
    // flex: 1, // Comentado o eliminado para que no ocupen todo el espacio
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10, 
    marginHorizontal: 42, // Añadido para separar los botones entre sí
  },
  icon: {
    width: 32, // Increased icon size
    height: 32, // Increased icon size
    resizeMode: 'contain',
  },
});

export default BottomNavBar;