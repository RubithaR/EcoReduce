import { StyleSheet, Text, View, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native'
import React, { useState, useEffect } from 'react'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { StatusBar } from 'expo-status-bar'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../constants/api';
import authStyles from '../../styles/authStyles';
import { useFocusEffect } from 'expo-router';

const Details = () => {
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState({
        name: '',
        debits: [],
        credit: 0,
        trips: [], // New field
        recycledItems: []
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const email = await AsyncStorage.getItem('userEmail');
            if (email) {
                const response = await fetch(`${API_BASE_URL}/userData`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                });
                const data = await response.json();
                if (data.status === 'ok') {
                    setUserData(data.data);
                }
            }
        } catch (error) {
            console.error('Error fetching details:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [])
    );

    // Calculate Totals
    // Only count 'pending' debits for the Total Debit (Usage)
    const totalDebit = userData.debits ? userData.debits
        .filter(item => !item.status || item.status === 'pending')
        .reduce((sum, item) => sum + (item.count || 0), 0) : 0;

    // Credit is directly from user object (rewards)
    const totalCredit = userData.credit || 0;

    // Combine History (Debits + Trips) for display, sorted by date
    const history = [
        ...(userData.debits || []).map(d => ({ ...d, type: 'debit', title: d.itemName || 'Usage', icon: 'shopping-outline' })),
        ...(userData.trips || []).map(t => ({ ...t, type: 'credit', title: t.rvmName || 'Recycling Trip', icon: 'recycle' }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    // Format Date
    const formatDate = (dateString) => {
        const options = { month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    if (loading) {
        return (
            <SafeAreaView style={[authStyles.dashContainer, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#2E7D32" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={authStyles.dashContainer}>
            <StatusBar style="dark" translucent={true} />
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={authStyles.screenTitle}>Details</Text>
                <Text style={authStyles.screenSubtitle}>Your plastic usage & rewards history</Text>

                <View style={authStyles.summaryRow}>
                    <View style={[authStyles.summaryBox, { backgroundColor: '#FFF1F1' }]}>
                        <Text style={[authStyles.summaryValue, { color: '#D32F2F' }]}>{totalDebit}</Text>
                        <Text style={[authStyles.summaryLabel, { color: '#D32F2F' }]}>Plastic Used</Text>
                    </View>
                    <View style={[authStyles.summaryBox, { backgroundColor: '#F1FFF5' }]}>
                        <Text style={[authStyles.summaryValue, { color: '#2E7D32' }]}>{totalCredit}</Text>
                        <Text style={[authStyles.summaryLabel, { color: '#2E7D32' }]}>Rewards Earned</Text>
                    </View>
                </View>

                <Text style={authStyles.historySectionTitle}>HISTORY</Text>

                {history.length === 0 ? (
                    <Text style={{ textAlign: 'center', marginTop: 20, color: '#666' }}>No history yet.</Text>
                ) : (
                    history.map((item, index) => (
                        <View key={index} style={authStyles.card}>
                            <View style={authStyles.cardIconBox}>
                                <MaterialCommunityIcons name={item.icon} size={24} color="#666" />
                            </View>
                            <View style={authStyles.cardContent}>
                                <Text style={authStyles.cardTitle}>{item.title}</Text>
                                <Text style={authStyles.cardDescription}>{formatDate(item.date)}</Text>
                            </View>
                            <View style={authStyles.cardStats}>
                                {item.type === 'debit' ? (
                                    <View style={authStyles.cardStatItem}>
                                        <MaterialCommunityIcons name="arrow-up" size={16} color="#D32F2F" />
                                        <Text style={[authStyles.cardStatText, { color: '#D32F2F' }]}>{item.count}</Text>
                                    </View>
                                ) : (
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <View style={authStyles.cardStatItem}>
                                            <MaterialCommunityIcons name="star" size={16} color="#FFD700" />
                                            <Text style={[authStyles.cardStatText, { color: '#2E7D32' }]}>+{item.credits}</Text>
                                        </View>
                                        <Text style={[authStyles.distanceText, { fontSize: 11, marginTop: 2 }]}>{item.distance} km</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    )
}

export default Details
