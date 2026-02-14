import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const CustomButton = ({ title, onPress, type = 'solid', icon }) => {
    const isSolid = type === 'solid';

    return (
        <TouchableOpacity
            style={[
                styles.button,
                isSolid ? styles.solidButton : styles.outlineButton
            ]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <View style={styles.content}>
                <Text style={[
                    styles.text,
                    isSolid ? styles.solidText : styles.outlineText
                ]}>
                    {title}
                </Text>
                {icon && (
                    <MaterialCommunityIcons
                        name={icon}
                        size={20}
                        color={isSolid ? "#FFFFFF" : "#2E7D32"}
                        style={styles.icon}
                    />
                )}
            </View>
        </TouchableOpacity>
    );
};

export default CustomButton;

const styles = StyleSheet.create({
    button: {
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        marginBottom: 12,
    },
    solidButton: {
        backgroundColor: '#008744', // Darker green from image
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    outlineButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    text: {
        fontSize: 18,
        fontWeight: '700',
    },
    solidText: {
        color: '#FFFFFF',
    },
    outlineText: {
        color: '#1B5E20',
    },
    icon: {
        marginLeft: 8,
    },
});
