import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import React from 'react';

export const SummaryHeader =  ({ onPressHome, onPressBack }: {onPressHome: () => void, onPressBack: () => void}) => {
    return (
        <>
        <View style={styles.header}>
            <Pressable onPress={() => {onPressBack()}}>
                <Image style={styles.header_image} 
                source={require("../assets/back.png")}/>
            </Pressable>
            <Pressable onPress={() => {onPressHome()}}>
                <Image style={styles.header_image} 
                source={require("../assets/home.png")}/>
            </Pressable>
        </View>
            <View style={styles.separator} />
        </>
    )
}

const styles = StyleSheet.create({
    header: {
        height: 40,
        paddingLeft: 20,
        flexDirection: 'row',
        columnGap: 30
    },
    text: {
        fontSize: 25,
        fontWeight: 'bold',
    },
    separator: {
        borderBottomColor: '#737373',
        borderBottomWidth: StyleSheet.hairlineWidth, 
        width: '100%', 
        alignSelf: 'center', 
      },
    header_image: {
        height: 25,
        width: 25
    }
})