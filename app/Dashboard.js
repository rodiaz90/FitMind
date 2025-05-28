import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ImageBackground, Dimensions, Platform, Image, ActivityIndicator, TouchableOpacity, TextInput, Button } from 'react-native'; // Añadir TextInput y Button
import { LineChart } from 'react-native-chart-kit';
import Header from '../components/Header';
// import Footer from '../components/Footer';
import BottomNavBar from '../components/BottomNavBar'; // <--- AÑADIR IMPORTACIÓN
import { supabase } from '../lib/supabase'; // <--- AÑADIR IMPORTACIÓN DE SUPABASE
import { sendMessageToChatGPT } from '../chatGptService'; // <--- IMPORT CHATGPT SERVICE

export default function Dashboard({ onNavigate }) {
  const screenWidth = Dimensions.get('window').width;
  const [weather, setWeather] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [user, setUser] = useState(null); // <--- AÑADIR ESTADO PARA EL USUARIO
  const [dailyNote, setDailyNote] = useState(''); // <--- AÑADIR ESTADO PARA LA NOTA DIARIA
  const [isLoadingNote, setIsLoadingNote] = useState(false); // <--- AÑADIR ESTADO DE CARGA PARA LA NOTA
  const [recommendations, setRecommendations] = useState(''); // <--- NEW STATE FOR RECOMMENDATIONS
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false); // <--- NEW STATE FOR LOADING RECOMMENDATIONS

  // <--- ADD MISSING BMI STATE DECLARATIONS HERE --->
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bmiApiResult, setBmiApiResult] = useState(null);
  const [isLoadingBmi, setIsLoadingBmi] = useState(false);
  const [bmiError, setBmiError] = useState(null);
  // <--- NEW STATES FOR AI BMI ANALYSIS --->
  const [aiBmiAnalysis, setAiBmiAnalysis] = useState('');
  const [isLoadingAiBmiAnalysis, setIsLoadingAiBmiAnalysis] = useState(false);

  useEffect(() => {
    const getLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocationError(null);
            fetchWeatherData(position.coords.latitude, position.coords.longitude);
          },
          (error) => {
            console.error("Error Code = " + error.code + " - " + error.message);
            setLocationError(error.message);
            // Fallback a Berlín si falla la geolocalización o es denegada
            fetchWeatherData(52.52, 13.41); 
          }
        );
      } else {
        console.error("Geolocation is not supported by this browser.");
        setLocationError("La geolocalización no es compatible con este navegador.");
        // Fallback a Berlín si la geolocalización no es compatible
        fetchWeatherData(52.52, 13.41); 
      }
    };

    const fetchUserData = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        console.error('Error fetching user session for Dashboard notes:', error.message);
        setUser(null);
      } else {
        setUser(data.user);
      }
    };

    fetchUserData();
    getLocation();
  }, []);

  // useEffect para cargar la nota cuando el usuario esté disponible
  useEffect(() => {
    if (user) {
      loadNoteForToday();
    }
    // Fetch recommendations when weather data is available
    if (weather) {
      fetchRecommendations();
    }
  }, [user, weather]); // Add weather to dependency array

  const fetchWeatherData = async (latitude, longitude) => {
      const apiKey = 'ecb578893ae260dcbdd3a17edb658f33'; // <-- AQUÍ VA TU API KEY
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric&lang=es`;
      try {
        const response = await fetch(url);
        const data = await response.json();
        if (response.ok) {
          setWeather({
            temp: data.main.temp,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            windSpeed: data.wind.speed,
            humidity: data.main.humidity,
            city: data.name,
          });
        } else {
          console.error("Error al obtener datos del clima: ", data.message);
          setWeather(null); // Limpiar datos si hay error
        }
      } catch (error) {
        console.error("Failed to fetch weather data", error);
        setWeather(null); // Limpiar datos si hay error
      }
    };
  

    // Función para cargar la nota del día actual
    const loadNoteForToday = async () => {
      if (!user) return;
      setIsLoadingNote(true);
      setDailyNote('');
      const todayDateString = new Date().toISOString().split('T')[0];

      try {
        // Remove .single() and handle the array of results
        const result = await supabase
          .from('calendar_notes')
          .select('note_content')
          .eq('user_id', user.id)
          .eq('date', todayDateString);

        // The custom supabase client returns an object like { data: [], error: null } 
        // or { data: null, error: { message: '...' } }
        if (result.error) {
          console.error('Error al cargar la nota del día en Dashboard (backend):', result.error);
          setDailyNote('Error al cargar la nota.');
        } else if (result.data && result.data.length > 0) {
          // If data exists and is not an empty array, take the first note
          setDailyNote(result.data[0].note_content || 'No hay notas para hoy.');
        } else {
          // No error, but no data or empty data array means no note for today
          setDailyNote('No hay notas para hoy.');
        }
      } catch (err) { // This catch is for network errors or issues in the supabase.js client promise itself
        console.error('Excepción al cargar la nota del día en Dashboard (catch):', err);
        setDailyNote('Error al conectar para cargar la nota.');
      }
      setIsLoadingNote(false);
    };

  // <--- MOVED INSIDE: NEW FUNCTION TO FETCH BMI FROM API --->
  const fetchBmiFromApi = async () => {
    if (!weight || !height) {
      setBmiError('Por favor, introduce peso y altura.');
      setBmiApiResult(null);
      setAiBmiAnalysis(''); // Clear previous AI analysis
      return;
    }
    setIsLoadingBmi(true);
    setBmiApiResult(null);
    setBmiError(null);
    setAiBmiAnalysis(''); // Clear previous AI analysis
    const apiKey = '1783b5fa-aa0d-48d3-8240-7d327a1a309f'; // Your API Key
    const apiUrl = `https://api.apiverve.com/v1/bmicalculator?weight=${weight}&height=${height}&unit=metric`;

    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      const result = await response.json();

      if (response.ok && result.data && result.data.bmi) { 
        setBmiApiResult(result.data); 
        // <--- CALL FUNCTION TO GET AI ANALYSIS --->
        fetchAiBmiAnalysis(result.data);
      } else {
        console.error('Error fetching BMI from API. Status:', response.status, 'Response:', result);
        const apiErrorMessage = result.error || (result.data && result.data.error) || result.message || 'Unknown error';
        setBmiError(`Error de API: ${apiErrorMessage}`);
        setBmiApiResult(null);
      }
    } catch (error) {
      console.error('Network error fetching BMI:', error);
      setBmiError('Error de red. Verifica tu conexión e inténtalo de nuevo.');
      setBmiApiResult(null);
    }
    setIsLoadingBmi(false);
  };

  // <--- NEW FUNCTION TO FETCH AI BMI ANALYSIS --->
  const fetchAiBmiAnalysis = async (bmiData) => {
    setIsLoadingAiBmiAnalysis(true);
    setAiBmiAnalysis('');
    try {
      const bmiText = `Datos del IMC: IMC=${bmiData.bmi}, Riesgo=${bmiData.risk}, Resumen=${bmiData.summary}, Recomendación general de la API=${bmiData.recommendation}`;
      const prompt = `Eres un asesor de fitness y bienestar. Basado en los siguientes datos del IMC, proporciona un análisis del estado del usuario y recomendaciones personalizadas en español. La respuesta debe ser concisa, en un máximo de 5 líneas y en un tono amigable y motivador. No incluyas saludos ni despedidas, ve directo al análisis y recomendaciones. Datos: ${bmiText}`;

      const reply = await sendMessageToChatGPT(prompt);
      setAiBmiAnalysis(reply.split('\n').slice(0, 5).join('\n'));
    } catch (error) {
      console.error("Error fetching AI BMI analysis:", error);
      setAiBmiAnalysis('No se pudo obtener el análisis de la IA.');
    }
    setIsLoadingAiBmiAnalysis(false);
  };

  const chartData = {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    datasets: [{
      data: [65, 70, 75, 80],
    }]
  };

  const chartConfig = {
    backgroundColor: '#800020',
    backgroundGradientFrom: '#800020',
    backgroundGradientTo: '#800020',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16
    },
    // Añadiendo configuraciones adicionales para web
    useShadowColorFromDataset: false,
    strokeWidth: 2,
  };

  const renderCard = (title, children, style = {}) => (
    <View style={[styles.card, style]}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );

  // <--- NEW FUNCTION TO FETCH RECOMMENDATIONS --->
  const fetchRecommendations = async () => {
    setIsLoadingRecommendations(true);
    setRecommendations('');
    try {
      const currentTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      let prompt = `Eres un asesor de fitness y bienestar. Basado en la siguiente información, proporciona una recomendación concisa (máximo 3 líneas) para actividad física o bienestar hoy. Considera la hora actual: ${currentTime}.`;

      if (weather) {
        prompt += ` Condiciones climáticas actuales: ${weather.description}, temperatura de ${weather.temp}°C.`;
      }
      // TODO: Add pollen data to prompt when available
      prompt += ' Evita saludos o introducciones, ve directo a la recomendación.';

      const reply = await sendMessageToChatGPT(prompt);
      setRecommendations(reply.split('\n').slice(0, 3).join('\n')); // Take up to 3 lines
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      setRecommendations('No se pudieron cargar las recomendaciones.');
    }
    setIsLoadingRecommendations(false);
  };

  return (
    <View style={styles.mainContainer}>
      <ImageBackground 
        source={require('../assets/backgroundDashboard.jpg')}
        style={styles.background}
      >
        <Header isLoggedIn={true} onNavigate={onNavigate} />
        <ScrollView 
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.gridContainer}>
 
            {locationError && renderCard('Error de Ubicación', 
              <Text style={styles.errorText}>{locationError}</Text>
            )}
            {weather ? renderCard('Tiempo Actual en ' + weather.city, 
              <View style={styles.weatherContentContainer}>
                <Image 
                  style={styles.weatherIcon}
                  source={{ uri: `https://openweathermap.org/img/wn/${weather.icon}@2x.png` }}
                />
                <View style={styles.weatherDetailsContainer}>
                  <Text style={styles.weatherTemp}>{weather.temp.toFixed(1)}°C</Text>
                  <Text style={styles.weatherDescription}>{weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}</Text>
                  <Text style={styles.weatherInfo}>Humedad: {weather.humidity}%</Text>
                  <Text style={styles.weatherInfo}>Viento: {(weather.windSpeed * 3.6).toFixed(1)} km/h</Text>
                </View>
              </View>
            ) : renderCard('Tiempo Actual', <Text>Cargando datos del tiempo...</Text>)}

            {renderCard('Recomendaciones', 
              <View>
                {isLoadingRecommendations ? (
                  <ActivityIndicator size="small" color="#800020" />
                ) : (
                  <Text style={styles.recommendationText}>{recommendations}</Text>
                )}
                <TouchableOpacity onPress={fetchRecommendations} style={styles.refreshButton}>
                  <Image source={require('../assets/rayo.png')} style={styles.refreshIcon} />
                </TouchableOpacity>
              </View>
            )}

            {renderCard('Notas del Día', 
              isLoadingNote ? (
                <ActivityIndicator size="small" color="#800020" />
              ) : (
                <Text style={styles.noteText}>{dailyNote}</Text>
              )
            )}
            
            {/* 4º Card: Calculadora IMC (sin el análisis de IA aquí) */}
            {renderCard('Calculadora IMC', // Título actualizado para reflejar solo la calculadora
              <View>
                <View style={styles.inputRow}>
                  <Text style={styles.label}>Peso (kg):</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={weight} 
                    onChangeText={setWeight} 
                    placeholder="Ej: 70"
                  />
                </View>
                <View style={styles.inputRow}>
                  <Text style={styles.label}>Altura (cm):</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={height} 
                    onChangeText={setHeight} 
                    placeholder="Ej: 170"
                  />
                </View>
                <Button title="Calcular y Analizar IMC" onPress={fetchBmiFromApi} disabled={isLoadingBmi || isLoadingAiBmiAnalysis} color="#800020" />
                
                {isLoadingBmi && <ActivityIndicator size="large" color="#800020" style={{marginTop: 15}}/>}
                {bmiError && <Text style={styles.errorTextBmi}>{bmiError}</Text>}
                
                {/* El análisis de IA ya no se muestra aquí */}
              </View>
            )}

            {isLoadingAiBmiAnalysis && !bmiError && 
              renderCard('Análisis IA en Progreso...', 
                <ActivityIndicator size="small" color="#0000ff" style={{marginTop: 10}}/>
              )
            }
            {aiBmiAnalysis && !bmiError && (
              renderCard('Análisis y Recomendaciones IA', 
                <View style={styles.aiAnalysisContentContainer}> {/* Usaremos un estilo específico o el aiAnalysisContainer si es adecuado */}
                  {/* <Text style={styles.aiAnalysisTitle}>Análisis y Recomendaciones IA:</Text> // El título ya está en renderCard */}
                  <Text style={styles.aiAnalysisText}>{aiBmiAnalysis}</Text>
                </View>
              )
            )}
            
          </View>
        </ScrollView>
        <BottomNavBar onNavigate={onNavigate} /> 
      </ImageBackground>
    </View>
  );
};

const renderCard = (title, children, style = {}) => (
  <View style={[styles.card, style]}>
    <Text style={styles.cardTitle}>{title}</Text>
    {children}
  </View>
);

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  weatherContentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weatherIcon: {
    width: 80, // Ajusta según sea necesario
    height: 80, // Ajusta según sea necesario
    marginRight: 15,
  },
  weatherDetailsContainer: {
    flex: 1,
  },
  weatherTemp: {
    fontSize: 28, // Más grande para la temperatura
    fontWeight: 'bold',
    color: '#333',
  },
  weatherDescription: {
    fontSize: 16,
    color: '#555',
    fontStyle: 'italic',
    marginBottom: 5,
  },
  weatherInfo: {
    fontSize: 14,
    color: '#333',
    marginBottom: 3,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
  noteText: { // Estilo para el texto de la nota
    fontSize: 16,
    color: '#333',
    textAlign: 'center', // O como prefieras alinearlo
  },
  // Removed weatherContainer style as it's no longer absolutely positioned
  weatherCardText: { // New style for text inside the weather card
    fontSize: 16,
    color: '#333', // Match other card text or choose as desired
    marginBottom: 5, // Add some spacing between lines
  },
  container: { // Estilo para ScrollView
    flex: 1, // Asegura que ScrollView tome el espacio disponible
  },
  scrollContent: {
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR
    flexGrow: 1, // Importante para que el contenido pueda crecer
  },
  gridContainer: {
    gap: 24,
    marginBottom: 40,
    flex: 1, // Asegura que el contenedor de tarjetas tome el espacio necesario
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 16,
    minHeight: 100, // Adjusted minHeight for weather card, can be tuned
    // maxHeight: 300, // <--- ELIMINAR ESTA LÍNEA
    marginVertical: 8, // Añadido margen vertical a las tarjetas
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  recommendationText: {
    fontSize: 14, // Slightly smaller for recommendations
    color: '#333',
    marginBottom: 10, // Space before the button
    textAlign: 'center',
    minHeight: 50, // Ensure space for 3 lines approx
  },
  refreshButton: {
    alignSelf: 'center',
    marginTop: 10,
    padding: 8,
  },
  refreshIcon: {
    width: 25, // Adjust size as needed
    height: 25, // Adjust size as needed
  },
  // BMI Calculator Styles (some might be reusable or need adjustment)
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12, // Increased margin
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginRight: 10,
    width: 90, // Adjusted width
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 8, // Adjusted padding
    paddingHorizontal: 10, // Adjusted padding
    borderRadius: 5,
    fontSize: 16,
    backgroundColor: '#fff', // Added background color
  },
  errorTextBmi: {
    color: 'red',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 10,
  },
  // <--- NEW STYLES FOR AI BMI ANALYSIS DISPLAY --->
  aiAnalysisContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: 'rgba(230, 230, 250, 0.9)', // Light lavender background
    borderRadius: 8,
  },
  aiAnalysisTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  aiAnalysisText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  resultContainerApi: {
    marginTop: 20,
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.8)', // Light background for results
    borderRadius: 8,
  },
  resultValueApi: {
    fontSize: 22, // Larger for BMI value
    fontWeight: 'bold',
    color: '#800020', // Theme color
    textAlign: 'center',
    marginBottom: 10,
  },
  resultTextApi: {
    fontSize: 15, // Slightly larger for readability
    color: '#333',
    marginBottom: 8, // Spacing between lines
    lineHeight: 22, // Improved line height
  },
  boldText: {
    fontWeight: 'bold',
  },
  // Ensure other styles are not duplicated if they exist
  container: { // Estilo para ScrollView
    flex: 1, // Asegura que ScrollView tome el espacio disponible
  },
  scrollContent: {
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80, // <--- AJUSTAR PADDING INFERIOR
    flexGrow: 1, // Importante para que el contenido pueda crecer
  },
  gridContainer: {
    gap: 24,
    marginBottom: 40,
    flex: 1, // Asegura que el contenedor de tarjetas tome el espacio necesario
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 16,
    minHeight: 100, // Adjusted minHeight for weather card, can be tuned
    maxHeight: 300,
    marginVertical: 8, // Añadido margen vertical a las tarjetas
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  }
});

