import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native'
import * as DocumentPicker from 'expo-document-picker';
import React, { useState, useEffect, useCallback } from 'react'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { StatusBar } from 'expo-status-bar'
import authStyles from '../../styles/authStyles'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useRouter, useFocusEffect } from 'expo-router'
import { API_BASE_URL, OCR_SERVICE_URL } from '../../constants/api'

const Home = () => {
    const [userName, setUserName] = useState('User')
    const [debits, setDebits] = useState([])
    const [credit, setCredit] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [isUploading, setIsUploading] = useState(false)
    const router = useRouter()

    const fetchUserData = async () => {
        try {
            const email = await AsyncStorage.getItem('userEmail');
            const name = await AsyncStorage.getItem('userName');
            if (name) setUserName(name);

            if (email) {
                const response = await fetch(`${API_BASE_URL}/userData`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                });
                const data = await response.json();
                if (data.status === 'ok') {
                    setDebits(data.data.debits || []);
                    setCredit(data.data.credit || 0);
                }
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchUserData();
        }, [])
    );

    const handleScan = () => {
        router.push('/scan');
    };

    const handleUpload = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['image/*', 'application/pdf'],
            });

            if (result.canceled) return;

            setIsUploading(true);

            // 1. Prepare Form Data for FastAPI
            const formData = new FormData();
            formData.append('file', {
                uri: result.assets[0].uri,
                type: result.assets[0].mimeType || 'image/jpeg',
                name: result.assets[0].name || 'bill.jpg',
            });

            // 2. Call FastAPI OCR Service
            const ocrResponse = await fetch(`${OCR_SERVICE_URL}/scan-bill`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const ocrData = await ocrResponse.json();
            console.log('OCR Results:', ocrData);

            if (!ocrData.detectedItems || ocrData.detectedItems.length === 0) {
                Alert.alert('No Plastic Found', 'We could not detect any plastic items in this bill.');
                setIsUploading(false);
                return;
            }

            const email = await AsyncStorage.getItem('userEmail');
            if (!email) {
                Alert.alert('Error', 'User email not found. Please login again.');
                setIsUploading(false);
                return;
            }

            // 3. Save detected items to Node.js Backend
            const detectedList = ocrData.detectedItems;

            for (const item of detectedList) {
                await fetch(`${API_BASE_URL}/add-debit`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email,
                        itemName: item.itemName,
                        count: item.quantity || 1, // Use detected quantity
                    }),
                });
            }

            setIsUploading(false);
            Alert.alert(
                'Success',
                `Detected and added ${detectedList.length} items:\n${detectedList.map(i => `- ${i.itemName} (${i.quantity})`).join('\n')}`
            );
            fetchUserData(); // Refresh the list

        } catch (error) {
            console.error('Error during OCR upload:', error);
            setIsUploading(false);
            Alert.alert('Error', 'Failed to process the bill. Make sure the OCR service is running.');
        }
    };

    return (
        <SafeAreaView style={authStyles.dashContainer}>
            <StatusBar style="dark" translucent={true} />
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={[authStyles.dashHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                    <View>
                        <Text style={authStyles.greetingText}>Good morning,</Text>
                        <Text style={authStyles.userName}>{userName}</Text>
                    </View>
                    <TouchableOpacity
                        style={{ padding: 10, backgroundColor: '#E8F5E9', borderRadius: 12 }}
                        onPress={() => router.push('/(tabs)/details')}
                    >
                        <MaterialCommunityIcons name="history" size={28} color="#2E7D32" />
                    </TouchableOpacity>
                </View>

                <View style={authStyles.scanContainer}>
                    <View style={authStyles.scanRow}>
                        <TouchableOpacity style={authStyles.scanCircle} onPress={handleScan}>
                            <MaterialCommunityIcons name="view-grid-plus-outline" size={50} color="#FFF" />
                            <Text style={authStyles.scanText}>SCAN ME</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={authStyles.uploadButton}
                            onPress={handleUpload}
                            disabled={isUploading}
                        >
                            {isUploading ? (
                                <ActivityIndicator color="#2E7D32" />
                            ) : (
                                <MaterialCommunityIcons name="file-upload-outline" size={30} color="#2E7D32" />
                            )}
                        </TouchableOpacity>
                    </View>
                    <Text style={authStyles.scanSubText}>Scan or upload your bill to track plastic</Text>
                </View>

                <View style={authStyles.statsRow}>
                    {/* Debit Box */}
                    <View style={[authStyles.statBox, authStyles.debitBox]}>
                        <View style={authStyles.statHeader}>
                            <View style={[authStyles.statIconBox, authStyles.debitIconBox]}>
                                <MaterialCommunityIcons name="trending-up" size={20} color="#D32F2F" />
                            </View>
                            <Text style={[authStyles.statTitle, authStyles.debitTitle]}>DEBIT</Text>
                        </View>

                        <View style={{ flex: 1 }}>
                            {isLoading ? (
                                <ActivityIndicator size="small" color="#D32F2F" style={{ marginTop: 20 }} />
                            ) : debits.length > 0 ? (
                                <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled={true}>
                                    {debits
                                        .filter(d => !d.status || d.status === 'pending')
                                        .slice().reverse().map((debit, index) => (
                                            <View key={index} style={authStyles.statItemRow}>
                                                <View style={{ flexShrink: 1 }}>
                                                    <Text>
                                                        <Text style={authStyles.statItemName}>{debit.itemName}</Text>
                                                        <Text style={{ color: '#D32F2F', fontSize: 13, fontWeight: '700' }}>
                                                            {" "}{debit.count} {debit.count > 1 ? 'items' : 'item'}
                                                        </Text>
                                                    </Text>
                                                    <Text style={authStyles.statItemDate}>
                                                        {new Date(debit.date).toLocaleDateString()}
                                                    </Text>
                                                </View>
                                            </View>
                                        ))}
                                </ScrollView>
                            ) : (
                                <View style={{ marginTop: 20, alignItems: 'center' }}>
                                    <Text style={{ color: '#888', fontSize: 12 }}>No plastic items tracked yet.</Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Credit Box */}
                    <View style={[authStyles.statBox, authStyles.creditBox]}>
                        <View style={authStyles.statHeader}>
                            <View style={[authStyles.statIconBox, authStyles.creditIconBox]}>
                                <MaterialCommunityIcons name="trending-down" size={20} color="#2E7D32" />
                            </View>
                            <Text style={[authStyles.statTitle, authStyles.creditTitle]}>CREDIT</Text>
                        </View>

                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <MaterialCommunityIcons name="leaf" size={40} color="#2E7D32" style={{ marginBottom: 10 }} />
                            <Text style={authStyles.creditItemValue}>{credit}</Text>
                            <Text style={authStyles.creditItemSub}>Plastic items saved this month</Text>
                        </View>
                    </View>
                </View>

                <View style={authStyles.weeklyCard}>
                    <Text style={authStyles.weeklyTitle}>THIS WEEK</Text>
                    <View style={authStyles.weeklyStatsRow}>

                        <View style={authStyles.weeklyStatItem}>
                            <Text style={[authStyles.weeklyStatValue, { color: '#FF5252' }]}>
                                {debits
                                    .filter(d => !d.status || d.status === 'pending')
                                    .reduce((sum, d) => sum + d.count, 0)}
                            </Text>
                            <Text style={authStyles.weeklyStatLabel}>Plastic Used</Text>
                        </View>
                        <View style={authStyles.weeklyStatItem}>
                            <Text style={[authStyles.weeklyStatValue, { color: '#2E7D32' }]}>{credit}</Text>
                            <Text style={authStyles.weeklyStatLabel}>Saved</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

export default Home
