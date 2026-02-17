import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import React, { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../constants/api';
import authStyles from '../../styles/authStyles';

const Trip = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { rvmName, distance, bottles, rvmId } = params;

    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);
    const [tripData, setTripData] = useState(null);

    // Initialize/Update tripData from params
    useEffect(() => {
        if (rvmName && bottles) {
            setTripData({
                rvmName,
                distance: parseFloat(distance) || 0,
                bottles: parseInt(bottles) || 0,
                rvmId
            });
        }
    }, [rvmName, distance, bottles, rvmId]);

    // Derived values from tripData
    const tripDistance = tripData?.distance || 0;
    const tripBottles = tripData?.bottles || 0;
    const tripCredits = Math.round((tripDistance * 3) + tripBottles);

    useFocusEffect(
        React.useCallback(() => {
            // Reset state when entering the screen
            setScanned(false);
            setProcessing(false);
            setCameraActive(false);

            return () => {
                // Optional: cleanup when leaving
                setCameraActive(false);
            };
        }, [])
    );

    useEffect(() => {
        (async () => {
            const { granted } = await requestPermission();
            if (!granted) {
                Alert.alert("Permission", "Camera permission is required to scan QR code.");
            }
        })();
    }, []);

    const handleBarCodeScanned = async ({ type, data }) => {
        setScanned(true);
        try {
            // Try parsing as JSON first
            let qrCount;
            try {
                const parsed = JSON.parse(data);
                qrCount = parsed.count || parsed.bottles;
            } catch (e) {
                // More permissive regex: 
                // 1. "count...bottle...X" 
                // 2. "count...X"
                // 3. "X...bottle"
                const regex1 = /(?:count.*?bott[le|el]*s?|count)\s*[:=]?\s*(\d+)/i;
                const regex2 = /(\d+)\s*bott[le|el]*s?/i;

                const match1 = data.match(regex1);
                const match2 = data.match(regex2);

                if (match1) {
                    qrCount = parseInt(match1[1]);
                } else if (match2) {
                    qrCount = parseInt(match2[1]);
                } else {
                    // Final fallback: any number that looks like it's the count at the end
                    const endMatch = data.match(/[:\s](\d+)\s*$/);
                    if (endMatch) {
                        qrCount = parseInt(endMatch[1]);
                    }
                }
            }

            if (qrCount === undefined || isNaN(qrCount)) {
                // DEBUG: Show the raw data so we can see what's wrong
                Alert.alert("Invalid QR", `Could not detect bottles.\n\nScanned Data:\n"${data}"\n\nTip: Your QR code must be a "TEXT" QR, not a "URL" or "LINK".`, [
                    { text: "OK", onPress: () => setScanned(false) }
                ]);
                return;
            }

            console.log(`Scanned Count: ${qrCount}, Trip Count: ${tripBottles}`);

            if (qrCount !== tripBottles) {
                Alert.alert("Mismatch!", `App Count: ${tripBottles}\nRVM Count: ${qrCount}\n\nPlease ensure you deposited all bottles.`, [
                    { text: "Try Again", onPress: () => setScanned(false) }
                ]);
                return;
            }

            // Verification Success!
            await completeTrip();

        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to process QR code.", [{ text: "OK", onPress: () => setScanned(false) }]);
        }
    };

    const completeTrip = async () => {
        setProcessing(true);
        try {
            const email = await AsyncStorage.getItem('userEmail');
            const response = await fetch(`${API_BASE_URL}/complete-trip`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    rvmName,
                    distance: tripDistance,
                    bottles: tripBottles,
                    credits: tripCredits
                }),
            });
            const data = await response.json();

            if (data.status === 'ok') {
                Alert.alert("Success!", `Trip Completed.\nYou earned ${tripCredits} Credits!`, [
                    {
                        text: "Awesome", onPress: () => {
                            setTripData(null); // Clear local trip state
                            router.push('/(tabs)/details');
                        }
                    }
                ]);
            } else {
                Alert.alert("Error", data.data || "Failed to complete trip.", [
                    { text: "OK", onPress: () => setScanned(false) }
                ]);
            }
        } catch (error) {
            Alert.alert("Error", "Network error.", [{ text: "OK", onPress: () => setScanned(false) }]);
        } finally {
            setProcessing(false);
        }
    };

    if (!tripData) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <StatusBar style="light" translucent={true} />
                <MaterialCommunityIcons name="map-marker-off" size={80} color="#AAA" />
                <Text style={[styles.headerTitle, { marginTop: 20 }]}>No Active Trip</Text>
                <Text style={styles.headerSubtitle}>Start a new trip from the map.</Text>
                <TouchableOpacity
                    style={[styles.scanButton, { marginTop: 30 }]}
                    onPress={() => router.push('/(tabs)')}
                >
                    <MaterialCommunityIcons name="map" size={24} color="#FFF" />
                    <Text style={styles.scanButtonText}>Go to Map</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" translucent={true} />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Active Trip</Text>
                <Text style={styles.headerSubtitle}>Navigate to {tripData.rvmName}</Text>
            </View>

            {/* Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                    <MaterialCommunityIcons name="map-marker-distance" size={24} color="#2E7D32" />
                    <Text style={styles.statValue}>{tripDistance} km</Text>
                    <Text style={styles.statLabel}>Distance</Text>
                </View>
                <View style={styles.statBox}>
                    <MaterialCommunityIcons name="bottle-soda-classic" size={24} color="#2E7D32" />
                    <Text style={styles.statValue}>{tripBottles}</Text>
                    <Text style={styles.statLabel}>Bottles</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: '#E8F5E9', borderRadius: 12 }]}>
                    <MaterialCommunityIcons name="star" size={24} color="#FFD700" />
                    <Text style={styles.statValue}>~{tripCredits}</Text>
                    <Text style={styles.statLabel}>Credits</Text>
                </View>
            </View>

            {/* Scanner Section */}
            <View style={styles.scannerSection}>
                <Text style={styles.instructionText}>
                    Upon arrival, deposit bottles in RVM and scan the generated QR code to verify.
                </Text>

                {cameraActive ? (
                    <View style={styles.cameraContainer}>
                        <CameraView
                            style={StyleSheet.absoluteFillObject}
                            facing="back"
                            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                            barcodeScannerSettings={{
                                barcodeTypes: ["qr", "pdf417"],
                            }}
                        />
                        <View style={styles.overlay}>
                            <View style={styles.scanBox} />
                        </View>
                        <TouchableOpacity
                            style={styles.closeCameraButton}
                            onPress={() => setCameraActive(false)}
                        >
                            <MaterialCommunityIcons name="close-circle" size={30} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity style={styles.scanButton} onPress={() => setCameraActive(true)}>
                        <MaterialCommunityIcons name="qrcode-scan" size={24} color="#FFF" />
                        <Text style={styles.scanButtonText}>Scan QR Code</Text>
                    </TouchableOpacity>
                )}

                {processing && (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color="#FFF" />
                        <Text style={{ color: '#FFF', marginTop: 10 }}>Verifying...</Text>
                    </View>
                )}
            </View>

            <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
                <Text style={styles.cancelText}>Cancel Trip</Text>
            </TouchableOpacity>

        </SafeAreaView>
    );
};

export default Trip;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1E1E1E',
    },
    header: {
        marginTop: 50,
        paddingHorizontal: 20,
        marginBottom: 20
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFF'
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#AAA',
        marginTop: 5
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 10,
        marginBottom: 30
    },
    statBox: {
        alignItems: 'center',
        backgroundColor: '#333',
        padding: 15,
        borderRadius: 12,
        width: '30%'
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFF',
        marginTop: 5
    },
    statLabel: {
        fontSize: 12,
        color: '#CCC',
        marginTop: 2
    },
    scannerSection: {
        flex: 1,
        backgroundColor: '#FFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 30,
        alignItems: 'center'
    },
    instructionText: {
        textAlign: 'center',
        color: '#666',
        marginBottom: 20,
        fontSize: 14
    },
    cameraContainer: {
        width: 250,
        height: 250,
        borderRadius: 20,
        overflow: 'hidden',
        position: 'relative'
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#2E7D32',
        borderRadius: 20
    },
    scanBox: {
        width: 200,
        height: 200,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
        borderRadius: 10
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20
    },
    cancelButton: {
        position: 'absolute',
        bottom: 30,
        alignSelf: 'center',
        padding: 15
    },
    cancelText: {
        color: '#FF6B6B',
        fontSize: 16,
        fontWeight: '600'
    },
    scanButton: {
        backgroundColor: '#2E7D32',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 30,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        elevation: 5,
        marginTop: 20
    },
    scanButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16
    },
    closeCameraButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        padding: 5
    }
});
