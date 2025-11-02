import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Vibration,
  TextInput,
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  ScrollView
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const vibrate = () => {
  Vibration.vibrate([0, 500, 200, 500]);
};

export default function App() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkTime, setIsWorkTime] = useState(true);
  const [workDuration, setWorkDuration] = useState('25');
  const [breakDuration, setBreakDuration] = useState('5');
  const [isEditing, setIsEditing] = useState(false);

  const workInputRef = useRef(null);
  const breakInputRef = useRef(null);
  const intervalRef = useRef(null);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => {
    if (isRunning) {
      clearInterval(intervalRef.current);
    } else {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            clearInterval(intervalRef.current);
            vibrate();
            
            if (isWorkTime) {
              Alert.alert('Час перерви!', 'Перейдіть на перерву');
              setIsWorkTime(false);
              return parseInt(breakDuration) * 60;
            } else {
              Alert.alert('Час працювати!', 'Повертайтеся до роботи');
              setIsWorkTime(true);
              return parseInt(workDuration) * 60;
            }
          }
          return prevTime - 1;
        });
      }, 1000);
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setTimeLeft(isWorkTime ? parseInt(workDuration) * 60 : parseInt(breakDuration) * 60);
  };

  const applyNewTimes = () => {
    // Закриваємо клавіатуру
    Keyboard.dismiss();
    
    const newWorkTime = parseInt(workDuration) || 25;
    const newBreakTime = parseInt(breakDuration) || 5;
    
    if (newWorkTime > 0 && newBreakTime > 0 && newWorkTime <= 120 && newBreakTime <= 60) {
      setWorkDuration(newWorkTime.toString());
      setBreakDuration(newBreakTime.toString());
      
      if (isWorkTime) {
        setTimeLeft(newWorkTime * 60);
      } else {
        setTimeLeft(newBreakTime * 60);
      }
      
      setIsEditing(false);
    } else {
      Alert.alert(
        'Помилка', 
        'Будь ласка, введіть коректні значення:\nРобочий час: 1-120 хв\nПерерва: 1-60 хв'
      );
    }
  };

  const cancelEditing = () => {
    Keyboard.dismiss();
    setIsEditing(false);
    // Відновлюємо попередні значення
    setWorkDuration('25');
    setBreakDuration('5');
  };

  const handleOpenSettings = () => {
    setIsEditing(true);
  };

  // Функція для закриття клавіатури при тапі поза полем вводу
  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={styles.container}>
        <StatusBar style="auto" />
        
        <Text style={styles.title}>
          {isWorkTime ? '⏰ Час працювати' : '☕ Час перерви'}
        </Text>
        
        <Text style={styles.timer}>
          {formatTime(timeLeft)}
        </Text>

        {!isEditing ? (
          <View style={styles.controls}>
            <TouchableOpacity 
              style={[styles.button, isRunning ? styles.pauseButton : styles.startButton]}
              onPress={toggleTimer}
            >
              <Text style={styles.buttonText}>
                {isRunning ? '⏸️ Пауза' : '▶️ Старт'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.resetButton]}
              onPress={resetTimer}
            >
              <Text style={styles.buttonText}>🔄 Скинути</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.settingsButton]}
              onPress={handleOpenSettings}
            >
              <Text style={styles.buttonText}>⚙️ Налаштування</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView 
            style={styles.settingsContainer}
            contentContainerStyle={styles.settingsContent}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.settingsTitle}>Налаштування часу</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Робочий час (хвилини):</Text>
              <TextInput
                ref={workInputRef}
                style={styles.input}
                value={workDuration}
                onChangeText={setWorkDuration}
                keyboardType="number-pad"
                placeholder="25"
                returnKeyType="next"
                onSubmitEditing={() => breakInputRef.current?.focus()}
                blurOnSubmit={false}
              />
              <Text style={styles.hint}>1-120 хвилин</Text>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Час перерви (хвилини):</Text>
              <TextInput
                ref={breakInputRef}
                style={styles.input}
                value={breakDuration}
                onChangeText={setBreakDuration}
                keyboardType="number-pad"
                placeholder="5"
                returnKeyType="done"
                onSubmitEditing={applyNewTimes}
              />
              <Text style={styles.hint}>1-60 хвилин</Text>
            </View>
            
            <View style={styles.settingsButtons}>
              <TouchableOpacity 
                style={[styles.button, styles.applyButton]}
                onPress={applyNewTimes}
              >
                <Text style={styles.buttonText}>✅ Застосувати</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]}
                onPress={cancelEditing}
              >
                <Text style={styles.buttonText}>❌ Скасувати</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[styles.button, styles.closeKeyboardButton]}
              onPress={dismissKeyboard}
            >
              <Text style={styles.buttonText}>⌨️ Сховати клавіатуру</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
        
        <View style={styles.info}>
          <Text style={styles.infoText}>
            Поточний режим: {isWorkTime ? 'Робота' : 'Перерва'}
          </Text>
          <Text style={styles.infoText}>
            Наступний: {isWorkTime ? `${breakDuration} хв перерва` : `${workDuration} хв робота`}
          </Text>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f8ff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  timer: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 40,
    fontVariant: ['tabular-nums'],
  },
  controls: {
    width: '100%',
    alignItems: 'center',
    gap: 15,
  },
  settingsContainer: {
    width: '100%',
    maxHeight: 400,
  },
  settingsContent: {
    alignItems: 'center',
  },
  settings: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 25,
  },
  inputGroup: {
    width: '100%',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 5,
    fontStyle: 'italic',
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 2,
    borderColor: '#3498db',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 18,
    backgroundColor: '#fff',
    color: '#2c3e50',
  },
  settingsButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15,
    marginBottom: 10,
  },
  button: {
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  startButton: {
    backgroundColor: '#27ae60',
  },
  pauseButton: {
    backgroundColor: '#f39c12',
  },
  resetButton: {
    backgroundColor: '#e74c3c',
  },
  settingsButton: {
    backgroundColor: '#3498db',
  },
  applyButton: {
    backgroundColor: '#27ae60',
  },
  cancelButton: {
    backgroundColor: '#95a5a6',
  },
  closeKeyboardButton: {
    backgroundColor: '#9b59b6',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  info: {
    marginTop: 30,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 5,
  },
});