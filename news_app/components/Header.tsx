import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { memo } from 'react';

interface HeaderProps {
    onPressSaved?: () => void;
}

export const Header = memo(({ onPressSaved }: HeaderProps) => {
    return (
        <View style={styles.header}>
            <Text style={styles.text}>Latest news</Text>
            {onPressSaved != null ? (
                <Pressable style={styles.savedButton} onPress={onPressSaved}>
                    <Image source={require('../assets/Folder.png')} style={styles.savedIcon} />
                </Pressable>
            ) : null}
        </View>
    )
})

const styles = StyleSheet.create({
    header: {
        height: 40,
        paddingLeft: 20,
        paddingRight: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    text: {
        fontSize: 25,
        fontWeight: 'bold',
    },
    savedButton: {
        padding: 4,
    },
    savedIcon: {
        width: 28,
        height: 28,
    },
})