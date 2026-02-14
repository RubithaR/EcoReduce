import { StyleSheet, Text, View, SafeAreaView, ScrollView } from 'react-native'
import React from 'react'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { StatusBar } from 'expo-status-bar'
import authStyles from '../../styles/authStyles'

const RecycleTips = () => {
    const tips = [
        {
            icon: 'shopping-outline',
            title: 'Bring Your Own Bag',
            description: 'Carry a reusable bag when shopping to avoid plastic bags.',
        },
        {
            icon: 'package-variant-closed',
            title: 'Choose Paper Packaging',
            description: 'Opt for products with paper or cardboard packaging.',
        },
        {
            icon: 'recycle-variant',
            title: 'Sort Your Waste',
            description: 'Separate recyclables from general waste for proper recycling.',
        },
        {
            icon: 'leaf',
            title: 'Compost Organic Waste',
            description: 'Reduce plastic bin liners by composting food scraps.',
        },
    ]

    return (
        <SafeAreaView style={authStyles.dashContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={authStyles.screenTitle}>Recycle Tips</Text>
                <Text style={authStyles.screenSubtitle}>Ways to reduce your plastic footprint</Text>

                {tips.map((tip, index) => (
                    <View key={index} style={authStyles.card}>
                        <View style={authStyles.cardIconBox}>
                            <MaterialCommunityIcons name={tip.icon} size={24} color="#2E7D32" />
                        </View>
                        <View style={authStyles.cardContent}>
                            <Text style={authStyles.cardTitle}>{tip.title}</Text>
                            <Text style={authStyles.cardDescription}>{tip.description}</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    )
}

export default RecycleTips
