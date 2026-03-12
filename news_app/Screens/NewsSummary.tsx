import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "../App";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";

import { SummaryHeader } from "../components/SummaryHeader";
import { FlatList, ViewToken, StyleSheet } from "react-native";
import { useCallback, useMemo, useEffect, useRef } from "react";

import { SummaryBlock } from "../components/SummaryBlock"
import { useNewsState } from "./NewsStateProvider";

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

const VIEWABILITY_CONFIG = {
    itemVisiblePercentThreshold: 50,
};

export function NewsSummary({ navigation, route }: {navigation: NewsSummaryScreenNavigationProp, route: NewsSummaryRouteProp}) {
    const { apiData, sortedArticles, markScrollPastSeen, markSeen } = useNewsState();
    const articleId = route.params.id;

    useEffect(() => {
        markSeen(articleId);
    }, [articleId, markSeen]);

    const data = sortedArticles;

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

    const onViewableItemsChanged = useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            const ids = viewableItems
                .map((v) => (v.item as NewsItem)?.id)
                .filter((id): id is string => Boolean(id));
            if (ids.length > 0) markScrollPastSeen(ids);
        }
    ).current;

    // const fetchData = async () => {
    //     const myQuery = `
    //         query GetSpecificNews($id: ID!) { 
    //         news_by_id(id: $id) {
    //             title
    //             image
    //             publish_date
    //             url
    //             text
    //             summary 
    //             }
    //         }    
    //         `;
    //     try {
    //         // throw Error("Temporary mandatory error to not abuse api calls");
    //         console.log(route.params.id)

    //         const data = await fetch('http://10.0.2.2:8000/index.php', {
    //                 method: 'POST',
    //                 headers: { 'Content-Type': 'application/json' },
    //                 body: JSON.stringify({
    //                     query: myQuery,
    //                     variables: {
    //                         id: route.params.id
    //                     }
    //                 })
    //             });
                            
    //         const json = await data.json();

    //         console.log(json)
    //         setInfo(json.data);
            
    //     } catch(error) {
    //         if (error instanceof Error) {
    //             console.log(error);
    //         }

    //         setInfo(tempOneOffOccurrene);
    //     }     
    // }

    // useEffect(() => {
    //     // fetchData();
    // }, [route.params.id])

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
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={VIEWABILITY_CONFIG}
            removeClippedSubviews={true}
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