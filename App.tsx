import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View, Button, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { TrueSheet } from '@lodev09/react-native-true-sheet';

type LogEntry = {
  id: number;
  timestamp: string;
  event: string;
  details?: string;
};

export default function App() {
  const sheetRef = useRef<TrueSheet>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logIdRef = useRef(0);

  const addLog = (event: string, details?: string) => {
    const timestamp = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    });
    setLogs((prev) => [
      { id: logIdRef.current++, timestamp, event, details },
      ...prev,
    ]);
  };

  const openSheet = async () => {
    addLog('USER ACTION', 'Opening sheet...');
    await sheetRef.current?.present();
  };

  const closeSheet = async () => {
    addLog('USER ACTION', 'Closing sheet programmatically...');
    await sheetRef.current?.dismiss();
  };

  const clearLogs = () => {
    setLogs([]);
    logIdRef.current = 0;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      <View style={styles.header}>
        <Text style={styles.title}>TrueSheet onWillDismiss Issue</Text>
        <Text style={styles.subtitle}>
          Demonstrates timing issue with interactive dismiss
        </Text>
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionTitle}>Steps to reproduce:</Text>
        <Text style={styles.instructionText}>
          1. Tap "Open Sheet" to present the sheet{'\n'}
          2. Drag the sheet DOWN past the dismiss threshold{'\n'}
          3. Notice "onWillDismiss" fires immediately{'\n'}
          4. WITHOUT releasing, drag the sheet back UP{'\n'}
          5. Release your finger - sheet stays open{'\n'}
          6. Notice "onWillDismiss" fired even though dismiss was cancelled
        </Text>
        <Text style={styles.problem}>
          Problem: onWillDismiss fires when crossing the threshold during drag,
          not when the user releases their finger and the dismiss is confirmed.
        </Text>
      </View>

      <View style={styles.buttons}>
        <Button title="Open Sheet" onPress={openSheet} />
        <View style={styles.buttonSpacer} />
        <Button title="Clear Logs" onPress={clearLogs} color="#888" />
      </View>

      <View style={styles.logContainer}>
        <Text style={styles.logTitle}>Event Log:</Text>
        <ScrollView style={styles.logScroll}>
          {logs.length === 0 ? (
            <Text style={styles.logEmpty}>No events yet. Open the sheet to see events.</Text>
          ) : (
            logs.map((log) => (
              <View key={log.id} style={styles.logEntry}>
                <Text style={styles.logTimestamp}>{log.timestamp}</Text>
                <Text style={[
                  styles.logEvent,
                  log.event === 'onWillDismiss' && styles.logEventWarning,
                  log.event === 'onDismiss' && styles.logEventSuccess,
                ]}>
                  {log.event}
                </Text>
                {log.details && (
                  <Text style={styles.logDetails}>{log.details}</Text>
                )}
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <TrueSheet
        ref={sheetRef}
        sizes={['medium', 'large']}
        cornerRadius={16}
        grabber={true}
        onPresent={() => {
          addLog('onPresent', 'Sheet is now visible');
        }}
        onSizeChange={({ size, index }) => {
          addLog('onSizeChange', `Size: ${size}, Index: ${index}`);
        }}
        onDismiss={() => {
          // This is mapped from onDidDismiss - fires when dismiss animation completes
          addLog('onDismiss', 'Sheet dismiss animation completed');
        }}
        // THIS IS THE PROBLEMATIC CALLBACK
        // It fires when the user drags past the threshold, even if they
        // drag back up and cancel the dismiss. Ideally it should only
        // fire when the user releases their finger AND the dismiss will proceed.
      >
        <View style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Drag me down, then back up!</Text>
          <Text style={styles.sheetText}>
            Try dragging this sheet past the dismiss threshold, then drag it
            back up WITHOUT releasing your finger.
          </Text>
          <Text style={styles.sheetText}>
            Watch the event log - you'll see "onWillDismiss" fires prematurely
            when you cross the threshold, even though the dismiss gets cancelled.
          </Text>
          <View style={styles.sheetButtonContainer}>
            <Button title="Dismiss Programmatically" onPress={closeSheet} />
          </View>
          <Text style={styles.sheetNote}>
            Note: Programmatic dismiss should work correctly since there's no
            interactive gesture involved.
          </Text>
        </View>
      </TrueSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  instructions: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  instructionText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
  },
  problem: {
    fontSize: 14,
    color: '#c00',
    marginTop: 12,
    fontWeight: '500',
  },
  buttons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  buttonSpacer: {
    width: 12,
  },
  logContainer: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 16,
  },
  logTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  logScroll: {
    flex: 1,
  },
  logEmpty: {
    color: '#666',
    fontStyle: 'italic',
  },
  logEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  logTimestamp: {
    fontSize: 11,
    color: '#888',
    fontFamily: 'Courier',
    marginRight: 8,
  },
  logEvent: {
    fontSize: 13,
    color: '#4fc3f7',
    fontWeight: '600',
    marginRight: 8,
  },
  logEventWarning: {
    color: '#ffb74d',
  },
  logEventSuccess: {
    color: '#81c784',
  },
  logDetails: {
    fontSize: 12,
    color: '#aaa',
    flex: 1,
  },
  sheetContent: {
    padding: 24,
    paddingBottom: 40,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  sheetText: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 16,
    textAlign: 'center',
  },
  sheetButtonContainer: {
    marginVertical: 20,
  },
  sheetNote: {
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
