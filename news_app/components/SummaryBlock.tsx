import { View, Text, Pressable, Image, StyleSheet, Linking, Alert, Share } from "react-native"
import {LinearGradient} from 'react-native-linear-gradient';
import React, { memo, useCallback } from 'react';

import { getRelativeTimeString } from '../utils/relativeTime';
import { useNewsState } from '../Screens/NewsStateProvider';

interface Summary {
    id: string;
    title?: string,
    image?: string | null,
    publish_date?: string,
    url?: string,
    text?: string,
    onPressComments?: (articleId: string) => void,
}

const ACTIVE_ICON_BG = 'rgb(200, 220, 245)';

function SummaryBlockComponent({ id, title, image, publish_date, url, text, onPressComments }: Summary) {
    const { likedArticleIds, savedArticleIds, toggleLike, toggleSave } = useNewsState();

    const relativeTime = publish_date ? getRelativeTimeString(publish_date) : '';

    const goToArticle = useCallback(async () => {
        if (url) {
            try {
                await Linking.openURL(url)
            } catch {
                Alert.alert('Article unreachable')
            }
        } else {
            Alert.alert('Article not found')
        }
    }, [url]);

    const handleShare = useCallback(() => {
        Share.share({
            title: title ?? 'Article',
            url: url ?? '',
            message: title && url ? `${title}\n${url}` : url ?? title ?? '',
        }).catch(() => {});
    }, [title, url]);

    const isLiked = id ? likedArticleIds.has(id) : false;
    const isSaved = id ? savedArticleIds.has(id) : false;
    const likeCount = id && likedArticleIds.has(id) ? 1 : 0;

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <Text style={styles.title}>
                    {title}
                </Text>
                <Text style={styles.published_text}>Published {relativeTime || '—'}</Text>
            </View>
            <View style={styles.imageContainer}>
                <Image
                source={{uri: `${image}`}}
                style={styles.image}
                />
            </View>

            <View>
                <View style={styles.textContent}>
                    <Text 
                    style={styles.text}
                    numberOfLines={10} 
                    ellipsizeMode="tail">
                        {text}
                    </Text>
                </View>

                <LinearGradient
                colors={['rgba(255,255,255,0)', 'white']} 
                style={styles.gradient}
                />
            </View>
            
            <View>
                <View style={styles.buttonContainer}>
                    <Pressable 
                    style={styles.readButton}
                    onPress={goToArticle}
                    >
                        <Text style={styles.readButtonText}>Read Full Story</Text>
                    </Pressable>
                </View>
                    
                <View style={styles.actionButtons}>
                    <Pressable style={styles.comment_button} onPress={() => onPressComments?.(id)}>
                        <Text style={styles.comments_text}>
                            Comments
                        </Text>
                    </Pressable>
                    <Pressable onPress={() => id && toggleLike(id)} style={[styles.iconWrap, styles.iconWrapLike, isLiked && { backgroundColor: ACTIVE_ICON_BG }]}>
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
                    <Pressable onPress={() => id && toggleSave(id)} style={[styles.iconWrap, styles.iconWrapFixed, isSaved && { backgroundColor: ACTIVE_ICON_BG }]}>
                        <Image
                            source={require('../assets/Folder.png')}
                            style={styles.mini_button}
                        />
                    </Pressable>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        marginBottom: 12
    },
    headerContainer: {
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    imageContainer: {
        height: 220,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    textContent: {
        paddingTop: 16,
        paddingLeft: 12,
        paddingRight: 12,
    },
    text: {
        fontSize: 20,
    },
    gradient: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 150,
    },
    buttonContainer: {
        width: '100%',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
    },
    readButton: {
        paddingTop: 10,
        paddingBottom: 10,
        width: '90%',
        backgroundColor: 'rgb(3, 74, 207)',
        alignItems: 'center',
        borderRadius: 12,
    },
    readButtonText: {
        fontSize: 24,
        fontWeight: 500,
        color: 'white',
    },
    actionButtons: {
        flexDirection: 'row',
        columnGap: 28,
        justifyContent: 'center',
    },
    mini_button: {
        width: 30,
        height: 30,
    },
    iconWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 4,
        borderRadius: 6,
        gap: 4,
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
    comments_text: {
        fontSize: 20,
        color: 'rgb(141, 141, 141)'
    },
    comment_button: {
        backgroundColor: 'rgb(231, 231, 231)',
        borderRadius: 20,
        paddingTop: 8,
        paddingBottom: 8,
        paddingRight: 54,
        paddingLeft: 54,

    },
    published_text: {
        color:'gray'
    }
})

export const SummaryBlock = memo(SummaryBlockComponent, (prevProps, nextProps) => {
    return (
        prevProps.id === nextProps.id &&
        prevProps.title === nextProps.title &&
        prevProps.image === nextProps.image &&
        prevProps.publish_date === nextProps.publish_date &&
        prevProps.url === nextProps.url &&
        prevProps.text === nextProps.text &&
        prevProps.onPressComments === nextProps.onPressComments
    );
});