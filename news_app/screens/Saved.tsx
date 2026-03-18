import { StyleSheet, FlatList } from "react-native";
import { useCallback } from "react";

import { NewsBlock } from "../components/NewsBlock";
import { useNewsState } from "../components/NewsStateProvider";
import { NewsArticle } from "../components/NewsStateProvider";

import { RootStackParamList } from "../App";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, Pressable } from "react-native";

type SavedScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Saved'>;

export function Saved({ navigation }: { navigation: SavedScreenNavigationProp }) {
    const { apiData, savedArticleIds } = useNewsState();

    const savedArticles: NewsArticle[] = (apiData?.simplified ?? []).filter((a) =>
        savedArticleIds.has(a.id)
    );

    const handleItemPress = useCallback(
        (id: string) => {
            navigation.navigate("NewsSummary", { id });
        },
        [navigation]
    );

    const renderItem = useCallback(
        ({ item }: { item: NewsArticle }) => (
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
        ),
        [handleItemPress, navigation]
    );

    const keyExtractor = useCallback((item: NewsArticle) => item.id, []);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.headerRow}>
                <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </Pressable>
                <Text style={styles.title}>Saved</Text>
                <View style={styles.placeholder} />
            </View>
            {savedArticles.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyText}>No saved articles.</Text>
                </View>
            ) : (
                <FlatList
                    style={styles.list}
                    data={savedArticles}
                    renderItem={renderItem}
                    keyExtractor={keyExtractor}
                    removeClippedSubviews
                    maxToRenderPerBatch={5}
                    windowSize={5}
                    initialNumToRender={5}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgb(222, 222, 222)',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 40,
        paddingHorizontal: 16,
        marginBottom: 8,
    },
    backButton: {
        padding: 4,
    },
    backText: {
        fontSize: 16,
        color: 'rgb(3, 74, 207)',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    placeholder: {
        width: 60,
    },
    list: {
        flex: 1,
    },
    empty: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: 'gray',
    },
});
