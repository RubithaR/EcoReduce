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
    const [userPhoneNumber, setUserPhoneNumber] = useState(null);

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

            // Load user phone number
            (async () => {
                const phone = await AsyncStorage.getItem('userPhoneNumber');
                setUserPhoneNumber(phone);
            })();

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
            let qrPhone;
            try {
                const parsed = JSON.parse(data);
                qrCount = parsed.count || parsed.bottles;
                qrPhone = parsed.phone || parsed.phoneNumber;
            } catch (e) {
                // Parse count
                const regexCount1 = /(?:count.*?bott[le|el]*s?|count)\s*[:=]?\s*(\d+)/i;
                const regexCount2 = /(\d+)\s*bott[le|el]*s?/i;
                const matchCount1 = data.match(regexCount1);
                const matchCount2 = data.match(regexCount2);

                if (matchCount1) qrCount = parseInt(matchCount1[1]);
                else if (matchCount2) qrCount = parseInt(matchCount2[1]);
                else {
                    const endMatch = data.match(/[:\s](\d+)\s*$/);
                    if (endMatch) qrCount = parseInt(endMatch[1]);
                }

                // Parse phone
                const regexPhone = /(?:phone|phoneNumber|mobile)\s*[:=]?\s*(\d{10})/i;
                const matchPhone = data.match(regexPhone);
                if (matchPhone) qrPhone = matchPhone[1];
            }

            if (qrCount === undefined || isNaN(qrCount)) {
                Alert.alert("Invalid QR", `Could not detect bottle count.\n\nScanned Data:\n"${data}"`, [
                    { text: "OK", onPress: () => setScanned(false) }
                ]);
                return;
            }

            if (!qrPhone) {
                Alert.alert("Invalid QR", `Could not detect user phone number.\n\nScanned Data:\n"${data}"`, [
                    { text: "OK", onPress: () => setScanned(false) }
                ]);
                return;
            }

            console.log(`Scanned Phone: ${qrPhone}, User Phone: ${userPhoneNumber}`);
            console.log(`Scanned Count: ${qrCount}, Trip Count: ${tripBottles}`);

            // 1. Verify User (Phone Number)
            if (qrPhone !== userPhoneNumber) {
                Alert.alert("Mismatch User!", `This QR code belongs to another phone number (${qrPhone}).\n\nPlease ensure you are using your own account.`, [
                    { text: "Try Again", onPress: () => setScanned(false) }
                ]);
                return;
            }

            // 2. Verify Count
            if (qrCount !== tripBottles) {
                const adjustedCredits = Math.round((tripDistance * 3) + qrCount);
                Alert.alert(
                    "Mismatch Count!",
                    `App Count: ${tripBottles}\nRVM Count: ${qrCount}\n\nDo you want to accept the RVM count? Your credits will be adjusted to ${adjustedCredits}.`,
                    [
                        { text: "Try Again", onPress: () => setScanned(false), style: "cancel" },
                        {
                            text: "Accept RVM Count",
                            onPress: () => completeTrip(qrCount, adjustedCredits)
                        }
                    ]
                );
                return;
            }

            // Verification Success!
            await completeTrip();

        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to process QR code.", [{ text: "OK", onPress: () => setScanned(false) }]);
        }
    };

    const completeTrip = async (finalBottles = tripBottles, finalCredits = tripCredits) => {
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
                    bottles: finalBottles,
                    credits: finalCredits
                }),
            });
            const data = await response.json();

            if (data.status === 'ok') {
                Alert.alert("Success!", `Trip Completed.\nYou earned ${finalCredits} Credits!`, [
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
