import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const Footer = ({ onNavigate }) => {
  return (
    <View style={styles.footer}>
      <View style={styles.footerContent}>
        <Text style={styles.footerText}>FITMIND</Text>
        <View style={styles.footerLinks}>
          <TouchableOpacity onPress={() => onNavigate('legal')}>
            <Text style={styles.link}>LEGAL</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onNavigate('contact')}>
            <Text style={styles.link}>CONTACTO</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.copyright}>© 2025 FitMind. Todos los derechos reservados.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    width: '100%',
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  footerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footerLinks: {
    flexDirection: 'row',
    gap: 20,
  },
  link: {
    color: 'white',
    fontSize: 14,
  },
  copyright: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default Footer;