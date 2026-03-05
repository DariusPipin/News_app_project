import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { memo, useMemo, useCallback } from 'react';

export type Params = {
    title: string,
    uri: string | null, 
    publish_date: string, 
    onPressSummary: (id: string) => void, 
    id: string
}

function NewsBlockComponent({ title, uri, publish_date, onPressSummary, id} : Params) {
    const timeText = useMemo(() => {
        const last_date: number = new Date(publish_date).getTime();
        const current_date: number = new Date().getTime();

        const date_difference =  current_date - last_date;
        const seconds = Math.floor(date_difference / 1000)
        
        const days_before = Math.floor(seconds / 60 / 60 / 24)
        if (days_before > 0) {
            return `${days_before} day${days_before != 1 ? 's' : ''} ago`
        } 
        
        const hours_before = Math.floor(seconds / 60 / 60) % 24;
        if (hours_before > 0) {
            return `${hours_before} hour${hours_before != 1 ? 's' : ''} ago`
        } 

        const minutes_before = Math.floor(seconds / 60) % 60;
        if (minutes_before > 0) {
            return `${minutes_before} minute${minutes_before != 1 ? 's' : ''} ago`
        } 

        const seconds_before = seconds % 60;
        if (seconds_before > 0) {
            return `${seconds_before} second${seconds_before != 1 ? 's' : ''} ago`
        } 

        return ''
    }, [publish_date])

    const handlePress = useCallback(() => {
        onPressSummary(id);
    }, [onPressSummary, id]);

    return (
        <Pressable onPress={handlePress}>
            
        <View style={styles.news_block}>
            <View style={styles.image_block}>
                {uri && <Image source={{uri: uri}} style={styles.image}/>}
            </View>
            <View style={styles.text_block}>
                <View style={{paddingBottom: 16}}>
                    <Text style={styles.text}>{title}</Text>
                </View>
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                    <View>
                        <Text>{timeText}</Text>
                    </View>
                    <View style={{flexDirection: 'row', columnGap: 12}}>
                        <Image
                        source={require('../assets/Comment.png')}
                        style={styles.mini_button}
                        />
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
        </View>
</Pressable>
    );
}

export const NewsBlock = memo(NewsBlockComponent, (prevProps, nextProps) => {
    return (
        prevProps.id === nextProps.id &&
        prevProps.title === nextProps.title &&
        prevProps.uri === nextProps.uri &&
        prevProps.publish_date === nextProps.publish_date &&
        prevProps.onPressSummary === nextProps.onPressSummary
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
    mini_button: {
        width: 25,
        height: 25,
    }
});