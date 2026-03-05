import { View, Text, StyleSheet } from 'react-native';
import { memo } from 'react';

export const Header = memo(() => {
    return (
        <View style={styles.header}>
            <Text style={styles.text}>Latest news</Text>
        </View>
    )
})

const styles = StyleSheet.create({
    header: {
        height: 40,
        paddingLeft: 20,
    },
    text: {
        fontSize: 25,
        fontWeight: 'bold',
    }
})