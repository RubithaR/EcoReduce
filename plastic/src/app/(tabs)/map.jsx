import { StyleSheet, Text, View, SafeAreaView, ScrollView } from 'react-native'
import React from 'react'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { StatusBar } from 'expo-status-bar'
import authStyles from '../../styles/authStyles'

const Map = () => {
    const centers = [
        { id: 1, name: 'EcoCenter Recycling Hub', address: '123 Green St', distance: '0.5 km' },
        { id: 2, name: 'City Plastic Collection', address: '456 Eco Ave', distance: '1.2 km' },
        { id: 3, name: 'Community Recycle Point', address: '789 Clean Rd', distance: '2.0 km' },
    ]

    return (
        <SafeAreaView style={authStyles.dashContainer}>
            <StatusBar style="dark" translucent={true} />
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={authStyles.screenTitle}>Nearby Centers</Text>
                <Text style={authStyles.screenSubtitle}>Find recycling points near you</Text>

                <View style={authStyles.mapPlaceholder}>
                    <MaterialCommunityIcons name="map-marker-radius-outline" size={60} color="#2E7D32" />
                    <Text style={authStyles.mapLabel}>Map View</Text>
                </View>

                <Text style={authStyles.historySectionTitle}>NEARBY</Text>

                {centers.map((center) => (
                    <View key={center.id} style={authStyles.card}>
                        <View style={authStyles.cardIconBox}>
                            <MaterialCommunityIcons name="map-marker-outline" size={24} color="#2E7D32" />
                        </View>
                        <View style={authStyles.cardContent}>
                            <Text style={authStyles.cardTitle}>{center.name}</Text>
                            <Text style={authStyles.cardDescription}>{center.address}</Text>
                        </View>
                        <Text style={authStyles.distanceText}>{center.distance}</Text>
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    )
}

export default Map
