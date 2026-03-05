import { View, Text, Pressable, Image, StyleSheet, Linking, Alert } from "react-native"
import {LinearGradient} from 'react-native-linear-gradient';
import React, { memo, useCallback } from 'react';

interface Summary {
    title?: string,
    image?: string | null,
    publish_date?: string,
    url?: string,
    text?: string,
}

function SummaryBlockComponent({title, image, publish_date, url, text }: Summary) {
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
    }, [url])


    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <Text style={styles.title}>
                    {title}
                </Text>
                <Text style={styles.published_text}>Published 1 hour ago</Text>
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
                    <Pressable style={styles.comment_button}>
                        <Text style={styles.comments_text}>
                            Comments
                        </Text>
                    </Pressable>
                    <Image
                        source={require('../assets/Like.png')}
                        style={styles.mini_button}
                    />
                    <Image
                        source={require('../assets/Share.png')}
                        style={styles.mini_button}
                    />
                    <Image
                        source={require('../assets/Folder.png')}
                        style={styles.mini_button}
                    />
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
        prevProps.title === nextProps.title &&
        prevProps.image === nextProps.image &&
        prevProps.publish_date === nextProps.publish_date &&
        prevProps.url === nextProps.url &&
        prevProps.text === nextProps.text
    );
});