import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Vibration, 
  StatusBar,
  Dimensions,
  Alert
} from 'react-native';

const { width } = Dimensions.get('window');

const FOCUS_TIME = 25 * 60; 
const SHORT_BREAK = 1 * 10; 
const LONG_BREAK = 15 * 60; 

// Паттерн вибрации: 0мс ждем, 1000мс вибрируем, 1000мс ждем...
// (Работает как: Бзззззззз --- Бзззззззз --- Бзззззззз)
const VIBE_PATTERN = [0, 1000, 1000];

export default function App() {
  const [timeLeft, setTimeLeft] = useState(FOCUS_TIME);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false); // Новое состояние: "Таймер кончился"
  const [mode, setMode] = useState('FOCUS');

  useEffect(() => {
    let interval = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      // --- ВРЕМЯ ВЫШЛО ---
      clearInterval(interval);
      setIsActive(false);
      setIsFinished(true); // Включаем режим "Будильник"
      
      // Запускаем бесконечную вибрацию (true = repeat)
      Vibration.vibrate(VIBE_PATTERN, true); 
      
      Alert.alert("Таймер", "Время истекло!", [
        { text: "ОК", onPress: () => stopAlarm() }
      ]);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // --- ФУНКЦИЯ ОСТАНОВКИ БУДИЛЬНИКА ---
  const stopAlarm = () => {
    Vibration.cancel(); // ОСТАНОВИТЬ ВИБРАЦИЮ
    setIsFinished(false);
  };

  const changeMode = (newMode) => {
    stopAlarm(); // Останавливаем вибрацию, если меняем режим
    setMode(newMode);
    setIsActive(false);
    switch (newMode) {
      case 'FOCUS': setTimeLeft(FOCUS_TIME); break;
      case 'SHORT': setTimeLeft(SHORT_BREAK); break;
      case 'LONG': setTimeLeft(LONG_BREAK); break;
    }
  };

  const toggleTimer = () => {
    if (isFinished) {
      stopAlarm(); // Если орет будильник, кнопка его выключает
    } else {
      stopAlarm(); // На всякий случай
      setIsActive(!isActive);
    }
  };

  const resetTimer = () => {
    stopAlarm(); // Останавливаем вибрацию
    setIsActive(false);
    changeMode(mode);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' + mins : mins}:${secs < 10 ? '0' + secs : secs}`;
  };

  return (
    <View style={[styles.container, mode !== 'FOCUS' && styles.containerBreak]}>
      <StatusBar barStyle="light-content" />
      
      <Text style={styles.headerTitle}>Timer</Text>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, mode === 'FOCUS' && styles.activeTab]} 
          onPress={() => changeMode('FOCUS')}
        >
          <Text style={styles.tabText}>Работа</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, mode === 'SHORT' && styles.activeTab]} 
          onPress={() => changeMode('SHORT')}
        >
          <Text style={styles.tabText}>Короткий</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tab, mode === 'LONG' && styles.activeTab]} 
          onPress={() => changeMode('LONG')}
        >
          <Text style={styles.tabText}>Длинный</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.timerCircle, isFinished && styles.timerFinished]}>
        <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
        <Text style={styles.statusText}>
          {isFinished ? 'ЗВОНОК!' : (isActive ? 'Идет отсчет...' : 'Пауза')}
        </Text>
      </View>

      <View style={styles.controls}>
        {/* Кнопка меняет цвет и текст, если звенит будильник */}
        <TouchableOpacity 
          onPress={toggleTimer} 
          style={[styles.mainButton, isFinished && styles.stopButton]}
        >
          <Text style={[styles.mainButtonText, isFinished && styles.stopButtonText]}>
            {isFinished ? 'СТОП БУДИЛЬНИК' : (isActive ? 'ПАУЗА' : 'СТАРТ')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={resetTimer} style={styles.resetButton}>
          <Text style={styles.resetButtonText}>СБРОС</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#BA4949',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  containerBreak: {
    backgroundColor: '#38858a',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 30,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 50,
    padding: 5,
    marginBottom: 40,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
  },
  activeTab: {
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  tabText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  timerCircle: {
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: (width * 0.8) / 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.3)',
    marginBottom: 50,
  },
  timerFinished: {
    borderColor: '#ffeb3b', // Желтая рамка когда звенит
    backgroundColor: 'rgba(255, 235, 59, 0.2)',
  },
  timerText: {
    fontSize: 80,
    fontWeight: 'bold',
    color: 'white',
  },
  statusText: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  controls: {
    alignItems: 'center',
    width: '100%',
  },
  mainButton: {
    backgroundColor: 'white',
    paddingVertical: 20,
    paddingHorizontal: 60,
    borderRadius: 15,
    marginBottom: 20,
    elevation: 5,
  },
  stopButton: {
    backgroundColor: '#ffeb3b', // Желтая кнопка стоп
  },
  mainButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#BA4949',
  },
  stopButtonText: {
    color: '#333', // Темный текст на желтой кнопке
  },
  resetButton: {
    padding: 10,
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});