FitMind - Aplicación de Fitness con Inteligencia Artificial

Descripción del Proyecto

FitMind es una aplicación móvil multiplataforma desarrollada como Trabajo de Fin de Grado (TFG) del Ciclo Superior de Desarrollo de Aplicaciones Multiplataforma. La aplicación combina inteligencia artificial con fitness personalizado, ofreciendo rutinas de entrenamiento, planes de dieta y seguimiento de progreso adaptados a cada usuario.

Objetivos del TFG

- Desarrollar una aplicación móvil multiplataforma funcional
- Integrar servicios de inteligencia artificial para personalización
- Implementar un sistema de autenticación y gestión de usuarios
- Crear una interfaz de usuario intuitiva y responsive
- Aplicar arquitecturas modernas de desarrollo móvil

Características Principales

Inteligencia Artificial Integrada
- Chat IA personalizado para consultas de fitness
- Generación automática de rutinas basadas en el perfil del usuario
- Planes de dieta personalizados según objetivos y características físicas
- Recomendaciones adaptativas basadas en progreso y preferencias

Gestión de Usuarios
- Sistema de registro y autenticación seguro
- Perfiles de usuario completos con datos antropométricos
- Seguimiento de progreso y historial de entrenamientos
- Gestión de objetivos personalizados

Funcionalidades de la App
- Dashboard principal con resumen de actividades
- Calendario de entrenamientos con notas personalizadas
- Biblioteca de ejercicios con descripciones detalladas
- Seguimiento de pesos y progreso en ejercicios
- Rutinas guardadas para acceso rápido
- Información legal y contacto

Tecnologías Utilizadas

Frontend & Framework Principal
- React Native con Expo - Framework multiplataforma
- Reac - Biblioteca de componentes
- Metro Bundler - Empaquetador de módulos

Backend & Base de Datos
- Node.js con Express.js - Servidor backend
- Supabase - Backend-as-a-Service
- PostgreSQL - Base de datos relacional
- Supabase Auth - Sistema de autenticación

Inteligencia Artificial
- OpenAI GPT-3.5-turbo - Modelo de IA conversacional
- Axios - Cliente HTTP para comunicación con APIs

Librerías UI/UX
- Expo Vector Icons - Iconografía
- React Native Calendars - Componente de calendario
- React Native Chart Kit - Gráficos y visualizaciones
- React Native Picker - Selectores de opciones

APIs Externas
- OpenWeatherMap API - Datos meteorológicos
- Expo Location - Servicios de geolocalización
- BMI Calculator API - Cálculos de índice de masa corporal

Herramientas de Desarrollo
- EAS Build - Construcción y despliegue
- Babel Core - Transpilador de JavaScript
- Git - Control de versiones
- npm - Gestión de dependencias

Estructura del Proyecto

```
FitMind/
├── app/                    # Pantallas de la aplicación
│   ├── Dashboard.js        # Pantalla principal
│   ├── Login.js           # Autenticación
│   ├── Profile.js         # Perfil de usuario
│   ├── ChatIAScreen.js    # Chat con IA
│   ├── RutinasChatScreen.js # Generación de rutinas
│   ├── DietasChatScreen.js # Generación de dietas
│   ├── EjerciciosScreen.js # Biblioteca de ejercicios
│   ├── CalendarioScreen.js # Calendario de entrenamientos
│   └── ...
├── components/             # Componentes reutilizables
│   ├── Header.js          # Cabecera de navegación
│   ├── BottomNavBar.js    # Barra de navegación inferior
│   ├── Footer.js          # Pie de página
│   └── ...
├── backend/               # Servidor backend
│   ├── server.js          # Servidor Express.js
│   └── package.json       # Dependencias del backend
├── lib/                   # Servicios y utilidades
│   └── supabase.js        # Cliente de Supabase
├── assets/                # Recursos multimedia
├── App.js                 # Componente principal
├── package.json           # Dependencias del frontend
└── README.md             # Este archivo
```

Instalación y Configuración

Prerrequisitos
- Node.js (v16 o superior)
- npm o yarn
- Expo CLI
- Cuenta de Supabase
- API Key de OpenAI

Configuración del Frontend
```bash
Instalar dependencias
npm install

Iniciar el servidor de desarrollo
npm start
```

Configuración del Backend
```bash
Navegar al directorio backend
cd backend

Instalar dependencias
npm install

Configurar variables de entorno
Crear archivo .env con:
SUPABASE_URL=tu_url_de_supabase
SUPABASE_SERVICE_KEY=tu_service_key
OPENAI_API_KEY=tu_api_key_de_openai

Iniciar el servidor
npm start
```

Funcionalidades Implementadas

Completadas
- Sistema de autenticación con Supabase
- Gestión completa de perfiles de usuario
- Dashboard con información personalizada
- Chat IA para consultas generales
- Generación automática de rutinas personalizadas
- Generación de planes de dieta personalizados
- Biblioteca completa de ejercicios
- Calendario con notas de entrenamiento
- Seguimiento de pesos en ejercicios
- Sistema de rutinas guardadas
- Navegación responsive y multiplataforma
- Integración con APIs externas (clima, geolocalización)

Arquitectura del Sistema

Patrón Arquitectónico
- Cliente-Servidor: Separación clara entre frontend y backend
- RESTful APIs: Comunicación mediante endpoints REST
- Componentes Reutilizables: Arquitectura modular en React Native
- Estado Centralizado: Gestión de estado local y remoto

Flujo de Datos
1. Usuario interactúa con la interfaz React Native
2. Frontend envía peticiones al servidor Express.js
3. Backend procesa la lógica y consulta Supabase/OpenAI
4. Respuesta se envía de vuelta al frontend
5. UI se actualiza con los nuevos datos

Seguridad y Autenticación

- Autenticación JWT mediante Supabase Auth
- Row Level Security (RLS) en PostgreSQL
- Variables de entorno para claves sensibles
- CORS configurado para peticiones seguras
- Validación de datos en frontend y backend

Base de Datos

Tablas Principales
- `profiles` - Información de usuarios
- `calendar_notes` - Notas del calendario
- `exercise_history` - Historial de ejercicios
- `saved_routines` - Rutinas guardadas
- `auth.users` - Usuarios de Supabase (gestionada automáticamente)

Diseño y UX

- Diseño responsive adaptado a diferentes tamaños de pantalla
- Tema consistente con colores corporativos (#800020)
- Navegación intuitiva con barra inferior fija
- Feedback visual para acciones del usuario
- Gestión del teclado optimizada para formularios

Métricas y Rendimiento

- Tiempo de carga optimizado con lazy loading
- Gestión de memoria eficiente en listas largas
- Caché local con AsyncStorage
- Manejo de errores robusto y user-friendly

Despliegue

Desarrollo
- Expo Go para pruebas en dispositivos físicos
- Simuladores iOS y Android para testing
- Hot Reload para desarrollo ágil

Producción
- EAS Build para generar APK/IPA
- Servidor backend desplegable en servicios cloud
- Base de datos alojada en Supabase Cloud

Documentación Técnica

Decisiones de Diseño
- React Native + Expo: Desarrollo multiplataforma eficiente
- Supabase: Backend-as-a-Service para desarrollo rápido
- OpenAI: IA conversacional para personalización
- Arquitectura híbrida: Cliente personalizado con proxy backend

Patrones Implementados
- Custom Hooks para lógica reutilizable
- Componentes funcionales con React Hooks
- Async/Await para operaciones asíncronas
- Error Boundaries para manejo de errores

Contexto Académico

Ciclo Formativo: Desarrollo de Aplicaciones Multiplataforma  
Curso Académico: 2024-2025  
Modalidad: Trabajo de Fin de Grado (TFG)  
Acceso: Repositorio privado - Solo tutor académico

Competencias Desarrolladas
- Desarrollo de aplicaciones móviles multiplataforma
- Integración de servicios web y APIs
- Gestión de bases de datos relacionales
- Implementación de sistemas de autenticación
- Diseño de interfaces de usuario responsive
- Aplicación de patrones de arquitectura software
- Integración de servicios de inteligencia artificial

Contacto

Desarrollador: Rodrigo Díaz Dones  
Email: r.diaz.dones@gmail.com  
Tutor Académico: Miguel Ángel Romero Pasamontes  
Institución: CampusFP Humanes

---

*Este proyecto ha sido desarrollado con fines académicos como parte del Trabajo de Fin de Grado del Ciclo Superior de Desarrollo de Aplicaciones Multiplataforma.*
        
