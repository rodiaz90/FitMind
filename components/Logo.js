import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const Logo = ({ size = 120 }) => {
  return (
    <View style={[
      styles.container,
      {
        width: size,
        height: size,
      }
    ]}>
      <Image
        source={require('../assets/logo.png')}
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 1000, // Un número grande para asegurar forma circular
    padding: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5, // Para sombras en Android
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default Logo;