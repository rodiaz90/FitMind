import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, ActivityIndicator, Platform, TouchableOpacity, KeyboardAvoidingView } from 'react-native'; // <--- AÑADIDO KeyboardAvoidingView AQUÍ
import { sendMessageToChatGPT } from '../chatGptService';
import Header from '../components/Header';
import Footer from '../components/Footer';

const ChatIAScreen = ({ onNavigate }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const newUserMessage = { role: 'user', content: inputMessage };
    setMessages(currentMessages => [...currentMessages, newUserMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const aiResponse = await sendMessageToChatGPT(inputMessage);
      const newAiMessage = { role: 'assistant', content: aiResponse };
      setMessages(currentMessages => [...currentMessages, newAiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = { role: 'assistant', content: 'Lo siento, no pude procesar tu solicitud en este momento.' };
      setMessages(currentMessages => [...currentMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item }) => (
    <View style={[styles.messageContainer, item.role === 'user' ? styles.userMessage : styles.aiMessage]}>
      <Text style={[
        styles.messageText, // Estilos base como fontSize
        item.role === 'user' ? styles.userMessageText : styles.aiMessageText // Estilo condicional para el color del texto
      ]}>
        {item.content}
      </Text>
    </View>
  );

  return (
    <View style={styles.mainContainer}>
      <View style={styles.headerPlaceholder} /> 
      <Header isLoggedIn={true} onNavigate={onNavigate} />
      <KeyboardAvoidingView
        style={{ flex: 1 }} // Asegura que KeyboardAvoidingView ocupe el espacio disponible
        behavior="padding" 
        keyboardVerticalOffset={0} // MODIFICADO AQUÍ
        enabled 
      >
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.messagesList}
          style={styles.chatList} // chatList ya tiene flex: 1
        />
        {loading && <ActivityIndicator size="small" color="#800020" style={styles.loadingIndicator} />}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputMessage}
            onChangeText={setInputMessage}
            placeholder="Escribe tu mensaje..."
            editable={!loading}
            placeholderTextColor="#999"
          />
          <TouchableOpacity
            style={[styles.sendButton, loading && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={loading}
          >
            <Text style={styles.sendButtonText}>{loading ? 'Enviando...' : 'Enviar'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <Footer onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f0f0f0', // Fondo claro para el chat
  },
  headerPlaceholder: {
    height: Platform.OS === 'ios' ? 110 : 90, // Ajustar según la altura del Header
    backgroundColor: 'transparent', // O el color de fondo que uses
  },
  chatList: {
    flex: 1,
    paddingHorizontal: 10,
  },
  messagesList: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  messageContainer: {
    maxWidth: '80%',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#800020', // Granate para mensajes del usuario
  },
  aiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff', // Blanco para mensajes de la IA
    borderColor: '#ddd',
    borderWidth: 1,
  },
  messageText: {
    fontSize: 15,
    color: '#333',
  },
  userMessageText: {
    color: '#fff', // Texto blanco para mensajes del usuario
  },
  aiMessageText: {
    color: '#333', // Texto oscuro para mensajes de la IA
  },
  loadingIndicator: {
    marginVertical: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    marginRight: 10,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#800020',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#a0a0a0',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ChatIAScreen;