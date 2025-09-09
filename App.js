import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Importa suas telas
import SplashScreen from './screens/SplashScreen';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import AddItemScreen from './screens/AddItemScreen';
import EditItemScreen from './screens/EditItemScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Define as cores para o tema preto e laranja
const colors = {
  backgroundDark: '#121212', // Um preto bem escuro
  primaryOrange: '#FF8C00', // Laranja forte
  secondaryGray: '#B0B0B0', // Cinza para ícones inativos
  white: '#FFFFFF',
};

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Início') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Adicionar') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        // Cor do ícone e texto para a aba ativa (laranja)
        tabBarActiveTintColor: colors.primaryOrange,
        // Cor do ícone e texto para a aba inativa (cinza claro)
        tabBarInactiveTintColor: colors.secondaryGray,
        // Estilo da barra de abas
        tabBarStyle: {
          backgroundColor: colors.backgroundDark, // Fundo preto
          borderTopWidth: 0, // Remove a linha superior para um visual mais limpo
          height: 60, // Ajuste a altura para um melhor visual
        },
        headerShown: false, // O Stack Navigator já cuida do cabeçalho
      })}
    >
      <Tab.Screen name="Início" component={HomeScreen} />
      <Tab.Screen name="Adicionar" component={AddItemScreen} />
    </Tab.Navigator>
  );
};

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen name="EditItem" component={EditItemScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}