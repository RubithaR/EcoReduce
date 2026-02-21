import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#2E7D32',
                tabBarInactiveTintColor: '#8E8E8E',
                tabBarStyle: {
                    borderTopWidth: 1,
                    borderTopColor: '#E0E0E0',
                    height: 60 + insets.bottom,
                    paddingBottom: insets.bottom + 10,
                    paddingTop: 5,
                    backgroundColor: '#FFFFFF',
                },
                headerShown: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="home-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="recycle"
                options={{
                    title: 'Recycle',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="recycle" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="map"
                options={{
                    title: 'Map',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="map-marker-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="trip"
                options={{
                    title: 'Trip',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="map-marker-path" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="details"
                options={{
                    href: null,
                }}
            />

        </Tabs>
    );
}
