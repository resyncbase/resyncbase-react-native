import { useEffect, useState } from 'react';
import { Text, View, StyleSheet, Button, SafeAreaView } from 'react-native';
import { multiply, ResyncBaseContentView } from 'resyncbase-react-native';
import { ResyncBaseInit, ResyncBase } from 'resyncbase';

const result = multiply(3, 7);

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const handleSectionClicked = () => {
    console.log('Section clicked Yaaaaay...');
  };

  useEffect(() => {
    ResyncBaseInit({
      key: 'your-api-key',
      appId: 7,
      ttl: 60 * 60 * 1000,
      callback: async (data) => {
        // console.log('Data received:', data);
        setLoaded(true);
      },
      storage: null, // or Window.localStorage
    });
    // console.log('ResyncBase initialized with result:', gh);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={{}}>
          <Text>Result: {result}</Text>
          <Button
            title="Press me"
            onPress={() => {
              console.log('Button pressed', ResyncBase.getContent());
            }}
          />
        </View>
        <View>
          {loaded && (
            <ResyncBaseContentView
              contentViewName="User Form 1"
              functionRegistry={{
                handleSectionClick: handleSectionClicked,
              }}
              onFormSubmit={(formData, form) => {
                console.log('Form submitted:', formData, form);
              }}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
