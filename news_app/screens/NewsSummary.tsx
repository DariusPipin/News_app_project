import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "../App";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";

import { SummaryHeader } from "../components/SummaryHeader";
import { FlatList, StyleSheet } from "react-native";
import { useCallback, useMemo } from "react";

import { SummaryBlock } from "../components/SummaryBlock"
import { useNewsState } from "../components/NewsStateProvider";

import { NewsBlock } from "../components/NewsBlock";

export type NewsSummaryScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'NewsSummary'>;
export type NewsSummaryRouteProp = RouteProp<RootStackParamList, 'NewsSummary'>;

type NewsItem = {
    id: string,
    title: string,
    image: string | null,
    publish_date: string,
    url?: string,
}

export function NewsSummary({ navigation, route }: {navigation: NewsSummaryScreenNavigationProp, route: NewsSummaryRouteProp}) {
    const { apiData, sortedArticles } = useNewsState();
    const articleId = route.params.id;

    const data = useMemo(() => {
        const i = sortedArticles.findIndex((a) => a.id === articleId);
        if (i === -1) return sortedArticles;
        return [...sortedArticles.slice(i + 1), ...sortedArticles.slice(0, i)];
    }, [sortedArticles, articleId]);

    const info = useMemo(() => {
        if (apiData?.simplified) {
            return apiData.simplified.find((news) => news.id === articleId);
        }
        return undefined;
    }, [articleId, apiData?.simplified]);

    const handleHomePress = useCallback(() => {
        navigation.navigate("Home");
    }, [navigation]);

    const handleBackPress = useCallback(() => {
        navigation.goBack();
    }, [navigation]);

    const handleItemPress = useCallback((id: string) => {
        navigation.push("NewsSummary", { id });
    }, [navigation]);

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
        );
    }, [handleItemPress, navigation]);

    const keyExtractor = useCallback((item: NewsItem) => item.id, []);

    const listHeaderComponent = useMemo(() => {
        return (
            <SummaryBlock
                id={info?.id ?? ''}
                title={info?.title}
                image={info?.image}
                text={info?.text}
                url={info?.url}
                publish_date={info?.publish_date}
                onPressComments={(articleId) =>
                    navigation.navigate('Comments', {
                        articleId,
                        articleTitle: info?.title,
                    })
                }
            />
        );
    }, [info?.id, info?.title, info?.image, info?.text, info?.url, info?.publish_date, navigation]);

    return (
        <SafeAreaView style={styles.container}>
            <SummaryHeader
            onPressHome={handleHomePress}
            onPressBack={handleBackPress}
            />

            <FlatList
            ListHeaderComponent={listHeaderComponent}
            data={data}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            removeClippedSubviews
            maxToRenderPerBatch={5}
            windowSize={5}
            initialNumToRender={5}
            updateCellsBatchingPeriod={50}
            />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    }, 
})