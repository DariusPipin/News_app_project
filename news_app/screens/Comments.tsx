import { View, Text, Pressable, StyleSheet, TextInput, ScrollView } from "react-native";
import { useCallback, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { useNewsState } from "../components/NewsStateProvider";
import { RootStackParamList } from "../App";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";

type CommentsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Comments">;
type CommentsRouteProp = RouteProp<RootStackParamList, "Comments">;

const BUBBLE_BG = "rgb(230, 232, 235)";

export function Comments({
    navigation,
    route,
}: {
    navigation: CommentsScreenNavigationProp;
    route: CommentsRouteProp;
}) {
    const { articleId, articleTitle } = route.params;
    const { commentsByArticleId, addComment } = useNewsState();
    const [commentDraft, setCommentDraft] = useState("");

    const comments = commentsByArticleId[articleId] ?? [];

    const handlePost = useCallback(() => {
        const trimmed = commentDraft.trim();
        if (trimmed) {
            addComment(articleId, trimmed);
            setCommentDraft("");
        }
    }, [articleId, commentDraft, addComment]);

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <View style={styles.header}>
                <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </Pressable>
                <View style={styles.titleBlock}>
                    <Text style={styles.title}>Comments</Text>
                    {articleTitle ? (
                        <Text style={styles.articleTitle} numberOfLines={1}>
                            {articleTitle}
                        </Text>
                    ) : null}
                </View>
                <View style={styles.placeholder} />
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {comments.length === 0 ? (
                    <Text style={styles.empty}>No comments yet.</Text>
                ) : (
                    comments.map((c, i) => (
                        <View key={i} style={styles.bubble}>
                            <Text style={styles.bubbleText}>{c}</Text>
                        </View>
                    ))
                )}
            </ScrollView>

            <View style={styles.inputRow}>
                <TextInput
                    style={styles.input}
                    placeholder="Add a comment..."
                    value={commentDraft}
                    onChangeText={setCommentDraft}
                    onSubmitEditing={handlePost}
                />
                <Pressable style={styles.postButton} onPress={handlePost}>
                    <Text style={styles.postButtonText}>Post</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "rgb(220, 220, 220)",
    },
    backButton: {
        padding: 4,
    },
    backText: {
        fontSize: 16,
        color: "rgb(3, 74, 207)",
    },
    titleBlock: {
        flex: 1,
        alignItems: "center",
    },
    title: {
        fontSize: 18,
        fontWeight: "600",
    },
    articleTitle: {
        fontSize: 12,
        color: "gray",
        marginTop: 2,
    },
    placeholder: {
        width: 52,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 24,
    },
    empty: {
        color: "gray",
        textAlign: "center",
        marginTop: 24,
    },
    bubble: {
        alignSelf: "flex-start",
        maxWidth: "85%",
        backgroundColor: BUBBLE_BG,
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 10,
    },
    bubbleText: {
        fontSize: 15,
    },
    inputRow: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: "rgb(220, 220, 220)",
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 15,
    },
    postButton: {
        backgroundColor: "rgb(3, 74, 207)",
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 20,
    },
    postButtonText: {
        color: "white",
        fontWeight: "600",
    },
});
