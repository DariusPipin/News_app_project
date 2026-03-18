import { View, Text, StyleSheet, Image, Pressable, Share } from 'react-native';
import { memo, useCallback } from 'react';

import { getRelativeTimeString } from '../utils/relativeTime';
import { useNewsState } from './NewsStateProvider';

export type Params = {
    title: string,
    uri: string | null,
    publish_date: string,
    onPressSummary: (id: string) => void,
    id: string,
    url?: string | null,
    onPressComment?: (id: string, title: string) => void,
};

const ACTIVE_ICON_BG = 'rgb(200, 220, 245)';

function NewsBlockComponent({
    title,
    uri,
    publish_date,
    onPressSummary,
    id,
    url,
    onPressComment,
}: Params) {
    const { likedArticleIds, savedArticleIds, toggleLike, toggleSave } = useNewsState();
    const timeText = getRelativeTimeString(publish_date);
    const isLiked = likedArticleIds.has(id);
    const isSaved = savedArticleIds.has(id);
    const likeCount = isLiked ? 1 : 0;

    const handleCardPress = useCallback(() => {
        onPressSummary(id);
    }, [onPressSummary, id]);

    const handleShare = useCallback(() => {
        Share.share({
            title: title ?? 'Article',
            url: url ?? '',
            message: title && url ? `${title}\n${url}` : url ?? title ?? '',
        }).catch(() => {});
    }, [title, url]);

    return (
        <View style={styles.news_block}>
            <Pressable onPress={handleCardPress}>
                <View style={styles.image_block}>
                    {uri && <Image source={{ uri }} style={styles.image} />}
                </View>
                <View style={styles.text_block}>
                    <View style={{ paddingBottom: 16 }}>
                        <Text style={styles.text}>{title}</Text>
                    </View>
                    <View style={styles.bottomRow}>
                        <Text>{timeText}</Text>
                        <View style={styles.iconsRow}>
                            <Pressable
                                onPress={() => onPressComment?.(id, title)}
                                style={[styles.iconWrap, styles.iconWrapFixed]}
                            >
                                <Image
                                    source={require('../assets/Comment.png')}
                                    style={styles.mini_button}
                                />
                            </Pressable>
                            <Pressable
                                onPress={() => toggleLike(id)}
                                style={[
                                    styles.iconWrap,
                                    styles.iconWrapLike,
                                    isLiked && { backgroundColor: ACTIVE_ICON_BG },
                                ]}
                            >
                                <Text style={styles.likeCountText}>{likeCount}</Text>
                                <Image
                                    source={require('../assets/Like.png')}
                                    style={styles.mini_button}
                                />
                            </Pressable>
                            <Pressable onPress={handleShare} style={[styles.iconWrap, styles.iconWrapFixed]}>
                                <Image
                                    source={require('../assets/Share.png')}
                                    style={styles.mini_button}
                                />
                            </Pressable>
                            <Pressable
                                onPress={() => toggleSave(id)}
                                style={[
                                    styles.iconWrap,
                                    styles.iconWrapFixed,
                                    isSaved && { backgroundColor: ACTIVE_ICON_BG },
                                ]}
                            >
                                <Image
                                    source={require('../assets/Folder.png')}
                                    style={styles.mini_button}
                                />
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Pressable>
        </View>
    );
}

export const NewsBlock = memo(NewsBlockComponent, (prevProps, nextProps) => {
    return (
        prevProps.id === nextProps.id &&
        prevProps.title === nextProps.title &&
        prevProps.uri === nextProps.uri &&
        prevProps.publish_date === nextProps.publish_date &&
        prevProps.onPressSummary === nextProps.onPressSummary &&
        prevProps.url === nextProps.url &&
        prevProps.onPressComment === nextProps.onPressComment
    );
});

const styles = StyleSheet.create({
    news_block: {
        backgroundColor: "white",
        marginTop: 10
    },
    image_block: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    text_block: {
        paddingLeft: '5%',
        paddingRight: '5%',
        paddingTop: '2%',
        paddingBottom: '4%',
    },
    text: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    iconsRow: {
        flexDirection: 'row',
        columnGap: 12,
        alignItems: 'center',
    },
    iconWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 4,
        borderRadius: 6,
        gap: 2,
    },
    iconWrapFixed: {
        minWidth: 36,
        width: 36,
    },
    iconWrapLike: {
        minWidth: 44,
        width: 44,
    },
    likeCountText: {
        fontSize: 11,
        color: 'gray',
        minWidth: 14,
        textAlign: 'center',
    },
    mini_button: {
        width: 25,
        height: 25,
    },
});