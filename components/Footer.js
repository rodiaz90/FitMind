import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const Footer = ({ onNavigate }) => {
  return (
    <View style={styles.footer}>
      <View style={styles.footerContent}>

        <View style={styles.footerLinks}>
          <TouchableOpacity onPress={() => onNavigate('legal')}>
            <Text style={styles.link}>LEGAL</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onNavigate('contact')}>
            <Text style={styles.link}>CONTACTO</Text>
          </TouchableOpacity>
        </View>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: 'rgba(128, 0, 32, 0.95)', // Updated background color
    paddingVertical: 20, // Modificado de padding: 20
    paddingHorizontal: 0, // Modificado para alineación
    width: '100%',
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'flex-start', // Cambiado de 'flex-end' a 'flex-start'
    alignItems: 'center',
    // marginBottom: 10, // Puedes ajustar o eliminar esto según el diseño final
  },
  // footerText: { // Este estilo ya no es necesario
  //   color: 'white',
  //   fontSize: 18,
  //   fontWeight: 'bold',
  // },
  footerLinks: {
    flexDirection: 'row',
    gap: 20, // Mantenemos el gap entre los enlaces
  },
  link: {
    color: 'white',
    fontSize: 14,
  },
  copyright: {
    // This style can be removed if the Text element is removed
    // color: '#666',
    // fontSize: 12,
    // textAlign: 'center',
  },
});

export default Footer;