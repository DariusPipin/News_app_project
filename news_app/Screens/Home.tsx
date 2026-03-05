import { StyleSheet, FlatList } from "react-native";
import { useCallback} from "react";

import { NewsBlock } from "../components/NewsBlock";
import { Header } from "../components/Header";

import { RootStackParamList } from "../App";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNewsState } from "./NewsStateProvider";

import {
    SafeAreaView
  } from 'react-native-safe-area-context';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type NewsItem = {
    id: string,
    title: string,
    image: string | null,
    publish_date: string
}

export function Home({ navigation }: {navigation: HomeScreenNavigationProp}) {
    const { apiData } = useNewsState();

    const data = apiData?.simplified ?? [];

    const handleItemPress = useCallback((id: string) => {
        navigation.navigate("NewsSummary", { id });
    }, [navigation]);

    const renderItem = useCallback(({item}: {item: NewsItem}) => {
      return (
        <NewsBlock 
        title={item.title} 
        uri={item.image} 
        id={item.id}
        publish_date={item.publish_date}
        onPressSummary={handleItemPress}
        />
    )
    }, [handleItemPress])

    const keyExtractor = useCallback((item: NewsItem) => item.id, []);
    
    return (
      <SafeAreaView style={styles.flexContainer}>
        <Header/>
        <FlatList 
            style={{backgroundColor: 'rgb(222, 222, 222)'}}
            data={data}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            removeClippedSubviews={true}
            maxToRenderPerBatch={5}
            windowSize={5}
            initialNumToRender={5}
            updateCellsBatchingPeriod={50}
        />
      </SafeAreaView>
    );
  }


const styles = StyleSheet.create({
    flexContainer: {
        flex: 1,
    },

});
