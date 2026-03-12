import { StyleSheet, FlatList, ViewToken, Text, View } from "react-native";
import { useCallback, useRef } from "react";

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
    publish_date: string,
    url?: string,
}

const VIEWABILITY_CONFIG = {
    itemVisiblePercentThreshold: 50,
};

export function Home({ navigation }: {navigation: HomeScreenNavigationProp}) {
    const { sortedArticles, markScrollPastSeen, fetchError } = useNewsState();

    const handleItemPress = useCallback((id: string) => {
        navigation.navigate("NewsSummary", { id });
    }, [navigation]);

    const onViewableItemsChanged = useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            const ids = viewableItems
                .map((v) => (v.item as NewsItem)?.id)
                .filter((id): id is string => Boolean(id));
            if (ids.length > 0) markScrollPastSeen(ids);
        }
    ).current;

    const renderItem = useCallback(({item}: {item: NewsItem}) => {
      return (
        <NewsBlock
          title={item.title}
          uri={item.image}
          id={item.id}
          publish_date={item.publish_date}
          onPressSummary={handleItemPress}
          url={item.url}
          onPressComment={(id) =>
            navigation.navigate('Comments', {
              articleId: id,
              articleTitle: item.title,
            })
          }
        />
    )
    }, [handleItemPress, navigation])

    const keyExtractor = useCallback((item: NewsItem) => item.id, []);

    const listHeader = fetchError ? (
        <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{fetchError}</Text>
        </View>
    ) : null;

    return (
      <SafeAreaView style={styles.flexContainer}>
        <Header onPressSaved={() => navigation.navigate("Saved")} />
        <FlatList 
            style={{backgroundColor: 'rgb(222, 222, 222)'}}
            data={sortedArticles}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={VIEWABILITY_CONFIG}
            removeClippedSubviews={true}
            maxToRenderPerBatch={5}
            windowSize={5}
            initialNumToRender={5}
            updateCellsBatchingPeriod={50}
            ListHeaderComponent={listHeader}
        />
      </SafeAreaView>
    );
  }


const styles = StyleSheet.create({
    flexContainer: {
        flex: 1,
    },
    errorBanner: {
        padding: 12,
        backgroundColor: 'rgb(255, 220, 220)',
    },
    errorText: {
        color: 'rgb(140, 0, 0)',
        fontSize: 14,
    },
});
