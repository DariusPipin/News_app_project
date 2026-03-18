/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { StyleSheet, useColorScheme} from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Home } from './screens/Home';
import { NewsSummary } from './screens/NewsSummary';
import { Saved } from './screens/Saved';
import { Comments } from './screens/Comments';
import { NewsStateProvider } from './components/NewsStateProvider';

export type RootStackParamList = {
  'Home': undefined,
  'NewsSummary': {
    id: string
  },
  'Saved': undefined,
  'Comments': {
    articleId: string;
    articleTitle?: string;
  },
}

const Stack = createNativeStackNavigator<RootStackParamList>()

function App() {
  const optionsForHeaderlessScreens = {
    headerShown: false
  }

  return (
    <SafeAreaProvider style={styles.flexContainer}>
      <GestureHandlerRootView style={styles.flexContainer}>
        <NewsStateProvider>
          <NavigationContainer>
            <Stack.Navigator 
            initialRouteName="Home"
            screenOptions={optionsForHeaderlessScreens}
            >
              <Stack.Screen name="Home" component={Home} />
              <Stack.Screen name="NewsSummary" component={NewsSummary} />
              <Stack.Screen name="Saved" component={Saved} />
              <Stack.Screen name="Comments" component={Comments} />
            </Stack.Navigator>
          </NavigationContainer>
        </NewsStateProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
  },
});

export default App;