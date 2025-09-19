import { useEffect, useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import ResyncBase, { ResyncBaseContentView } from 'resyncbase-react-native';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const handleSectionClicked = () => {
    console.log('Section clicked Yaaaaay...');
  };

  useEffect(() => {
    ResyncBase.init({
      key: 'your-api-key',
      appId: 8,
      ttl: 60 * 60 * 1000,
      callback: async (_data: any) => {
        setLoaded(true);
      },
      storage: undefined, // or Window.localStorage
    });
    // console.log('ResyncBase initialized with result:', gh);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        {/* <View style={{}}>
          <Text>Result: {result}</Text>
          <Button
            title="Press me"
            onPress={() => {
              console.log('Button pressed', ResyncBase.getContent());
            }}
          />
        </View> */}
        {/* <View style={{ backgroundColor: 'brown', }}> */}
        {loaded && (
          <ResyncBaseContentView
            contentViewName="Dummy4"
            functionRegistry={{
              handleSectionClick: handleSectionClicked,
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: 'orange',
    // alignItems: 'center',
    // justifyContent: 'center',
    // padding: 16,
    // gap: 10,
  },
});
