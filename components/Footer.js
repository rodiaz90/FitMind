import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const Footer = () => {
  return (
    <View style={styles.footer}>
      <View style={styles.container}>
        <View style={styles.mainContent}>
          <View style={styles.logoContainer}>
            <Text style={styles.brandText}>FITMIND</Text>
          </View>
          
          <View style={styles.linksContainer}>
            <TouchableOpacity onPress={() => alert('Legal')}>
              <Text style={styles.linkText}>LEGAL</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => alert('Contacto')}>
              <Text style={styles.linkText}>CONTACTO</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Copyright */}
        <View style={styles.copyrightContainer}>
          <Text style={styles.copyrightText}>© 2024 FitMind. Todos los derechos reservados.</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: '#212529', // bg-dark equivalent
    paddingVertical: 8, // py-2 equivalent
    marginTop: 'auto',
  },
  container: {
    paddingHorizontal: 16,
  },
  mainContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandText: {
    fontSize: 20, // fs-5 equivalent
    marginLeft: 12, // ms-3 equivalent
    color: '#fff',
  },
  linksContainer: {
    flexDirection: 'row',
    gap: 20, // gap-5 equivalent
    alignItems: 'center',
  },
  linkText: {
    color: '#fff',
    marginHorizontal: 10,
  },
  copyrightContainer: {
    borderTopWidth: 1,
    borderTopColor: '#6c757d', // border-secondary equivalent
    marginTop: 8,
    paddingTop: 8,
    alignItems: 'center',
  },
  copyrightText: {
    color: '#6c757d', // text-muted equivalent
    fontSize: 12, // small equivalent
  },
});

export default Footer;