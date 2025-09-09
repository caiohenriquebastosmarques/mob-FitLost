import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animação de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.elastic(1),
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 100,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    ]).start();

    // Animação de rotação e bounce do halter
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Navega para a tela de login após 3 segundos
    setTimeout(() => {
      navigation.replace('Login');
    }, 3000);
  }, [navigation, fadeAnim, scaleAnim, rotateAnim, bounceAnim, progressAnim]);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-15deg', '15deg']
  });

  const bounceInterpolate = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15]
  });

  return (
    <View style={styles.container}>
      {/* Efeito de fundo com gradiente */}
      <LinearGradient
        colors={['#000000', '#1a1a1a', '#000000']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Elementos decorativos */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <View style={styles.circle3} />
      
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Animated.View style={[
          styles.logoContainer, 
          { 
            transform: [
              { scale: scaleAnim },
              { translateY: bounceInterpolate }
            ] 
          }
        ]}>
          <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
            <View style={styles.iconContainer}>
              <Icon name="dumbbell" size={60} color="#FF7F00" />
            </View>
          </Animated.View>
          
          <View style={styles.titleContainer}>
            <Text style={styles.title}>FIT</Text>
            <Text style={[styles.title, styles.titleAccent]}>LOST</Text>
          </View>
          
          <Text style={styles.subtitle}>Sua academia inteligente</Text>
        </Animated.View>

        {/* Barra de progresso */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <Animated.View 
              style={[
                styles.progressBar,
                { 
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%']
                  }) 
                }
              ]} 
            />
          </View>
          
          <View style={styles.dotsContainer}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={[styles.dot, progressAnim.interpolate({
              inputRange: [0, 33, 34, 100],
              outputRange: ['#333', '#333', '#FF7F00', '#FF7F00']
            })]} />
            <View style={[styles.dot, progressAnim.interpolate({
              inputRange: [0, 66, 67, 100],
              outputRange: ['#333', '#333', '#FF7F00', '#FF7F00']
            })]} />
          </View>
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Carregando dados...</Text>
      </View>
      
      {/* Efeitos de partículas */}
      <View style={styles.particle1} />
      <View style={styles.particle2} />
      <View style={styles.particle3} />
      <View style={styles.particle4} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  content: {
    alignItems: 'center',
    marginBottom: 60,
    zIndex: 2,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  iconContainer: {
    backgroundColor: 'rgba(255, 127, 0, 0.1)',
    padding: 20,
    borderRadius: 50,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 127, 0, 0.3)',
  },
  titleContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 255, 255, 0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  titleAccent: {
    color: '#FF7F00',
    marginLeft: 5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  progressContainer: {
    width: width * 0.7,
    alignItems: 'center',
  },
  progressBackground: {
    width: '100%',
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 15,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FF7F00',
    borderRadius: 3,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#333',
  },
  dotActive: {
    backgroundColor: '#FF7F00',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 5,
  },
  version: {
    fontSize: 12,
    color: '#FF7F00',
    fontWeight: 'bold',
  },
  circle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255, 127, 0, 0.05)',
    top: -100,
    left: -100,
  },
  circle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 127, 0, 0.03)',
    bottom: -50,
    right: -50,
  },
  circle3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 127, 0, 0.02)',
    top: '30%',
    right: -75,
  },
  particle1: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF7F00',
    top: '25%',
    left: '20%',
    opacity: 0.7,
  },
  particle2: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF7F00',
    top: '60%',
    right: '25%',
    opacity: 0.5,
  },
  particle3: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF7F00',
    bottom: '30%',
    left: '30%',
    opacity: 0.6,
  },
  particle4: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FF7F00',
    bottom: '40%',
    right: '20%',
    opacity: 0.4,
  },
});

export default SplashScreen;