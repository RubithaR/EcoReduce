import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Image, Modal } from 'react-native';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, OCR_SERVICE_URL } from '../../constants/api';
import authStyles from '../../styles/authStyles';

const RecycleTips = () => {
    const [permission, requestPermission] = useCameraPermissions();
    const [cameraVisible, setCameraVisible] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [recycledCount, setRecycledCount] = useState(0);
    const [scannedImage, setScannedImage] = useState(null);
    const [bottleCount, setBottleCount] = useState(0);
    const [detectedItems, setDetectedItems] = useState([]);
    const [itemBreakdown, setItemBreakdown] = useState({});
    const cameraRef = useRef(null);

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
    ];

    useFocusEffect(
        useCallback(() => {
            fetchUserData();
        }, [])
    );

    const fetchUserData = async () => {
        try {
            const email = await AsyncStorage.getItem('userEmail');
            if (email) {
                const response = await fetch(`${API_BASE_URL}/userData`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                });
                const data = await response.json();
                if (data.status === 'ok' && data.data.recycledItems) {
                    const items = data.data.recycledItems;
                    const total = items.reduce((sum, item) => sum + (item.count || 0), 0);
                    setRecycledCount(total);

                    // Calculate Breakdown
                    const breakdown = items.reduce((acc, item) => {
                        const name = item.itemName || 'Plastic Bottle';
                        acc[name] = (acc[name] || 0) + (item.count || 1);
                        return acc;
                    }, {});
                    setItemBreakdown(breakdown);
                }
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        }
    };

    const handleStartScan = async () => {
        if (!permission?.granted) {
            const { granted } = await requestPermission();
            if (!granted) {
                Alert.alert('Permission required', 'Camera permission is needed to scan bottles.');
                return;
            }
        }
        setCameraVisible(true);
    };

    const processImage = async (uri) => {
        setProcessing(true);
        try {
            // Prepare Form Data
            const formData = new FormData();
            formData.append('file', {
                uri: uri,
                type: 'image/jpeg',
                name: 'bottle.jpg',
            });

            // Call YOLO Service
            const response = await fetch(`${OCR_SERVICE_URL}/detect-plastic`, {
                method: 'POST',
                body: formData,
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const data = await response.json();

            if (data.status === 'ok') {
                if (data.bottleCount > 0) {
                    setBottleCount(data.bottleCount);
                    setDetectedItems(data.details || []); // Store details with labels
                    setScannedImage(data.image); // Base64 image
                    setCameraVisible(false); // Close camera if open
                } else {
                    Alert.alert('No Bottles', 'No plastic bottles or cups detected.');
                }
            } else {
                Alert.alert('Error', data.message || 'Detection failed.');
            }

        } catch (error) {
            console.error('Error processing image:', error);
            Alert.alert('Error', 'Failed to process image. Check server connection.');
        } finally {
            setProcessing(false);
        }
    };

    const takePicture = async () => {
        if (!cameraRef.current) return;
        try {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.5,
                base64: false,
            });
            await processImage(photo.uri);
        } catch (error) {
            console.error('Error taking picture:', error);
            setProcessing(false);
        }
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.7,
        });

        if (!result.canceled) {
            await processImage(result.assets[0].uri);
        }
    };

    const saveRecycledItem = async () => {
        if (bottleCount === 0) return;
        setProcessing(true);
        try {
            const email = await AsyncStorage.getItem('userEmail');
            if (!email) return;

            // If we have specific detected items, save them individually
            if (detectedItems && detectedItems.length > 0) {
                for (const item of detectedItems) {
                    const itemName = item.label || 'Plastic Bottle';
                    await fetch(`${API_BASE_URL}/add-recycled`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            email,
                            itemName: itemName,
                            count: 1, // Save 1 by 1 for specific names
                        }),
                    });
                }
                Alert.alert('Success', `Recycled ${detectedItems.map(i => i.label).join(', ')}!`);
            } else {
                // Fallback for just count
                const response = await fetch(`${API_BASE_URL}/add-recycled`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email,
                        itemName: 'Plastic Bottle',
                        count: bottleCount,
                    }),
                });
            }

            fetchUserData(); // Refresh count
            // Reset state
            setScannedImage(null);
            setBottleCount(0);
            setDetectedItems([]);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save recycled items.');
        } finally {
            setProcessing(false);
        }
    };

    const handleRetake = () => {
        setScannedImage(null);
        setBottleCount(0);
        setDetectedItems([]);
    };

    if (cameraVisible) {
        return (
            <SafeAreaView style={styles.cameraContainer}>
                <CameraView style={styles.camera} ref={cameraRef} facing="back">
                    <View style={styles.cameraControls}>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setCameraVisible(false)}>
                            <MaterialCommunityIcons name="close" size={30} color="#FFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.captureButton}
                            onPress={takePicture}
                            disabled={processing}
                        >
                            {processing ? (
                                <ActivityIndicator color="#FFF" size="large" />
                            ) : (
                                <MaterialCommunityIcons name="camera" size={40} color="#FFF" />
                            )}
                        </TouchableOpacity>
                    </View>
                </CameraView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={authStyles.dashContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={authStyles.screenTitle}>Recycle Center</Text>

                {/* Scan & Upload Section - Always Visible */}
                <View style={styles.actionContainer}>
                    <Text style={styles.actionLabel}>Scan or Upload</Text>
                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={styles.circularBtn} onPress={handleStartScan}>
                            <MaterialCommunityIcons name="camera-iris" size={32} color="#FFF" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.circularBtnSecondary} onPress={pickImage}>
                            <MaterialCommunityIcons name="image-plus" size={32} color="#2E7D32" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.helperText}>Tap camera to scan or image to upload</Text>
                </View>

                {/* Stats Card */}
                <View style={styles.statsCard}>
                    <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <View>
                                <Text style={styles.statsLabel}>Total Bottles Recycled</Text>
                                <Text style={styles.statsValue}>{recycledCount}</Text>
                            </View>
                            <MaterialCommunityIcons name="bottle-soda" size={50} color="#2E7D32" />
                        </View>

                        {/* Breakdown List */}
                        {Object.keys(itemBreakdown).length > 0 && (
                            <View style={styles.breakdownContainer}>
                                <Text style={styles.breakdownTitle}>Your Impact:</Text>
                                {Object.entries(itemBreakdown).map(([name, count], index) => (
                                    <Text key={index} style={styles.breakdownText}>• {name}: {count}</Text>
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                {/* Results View - Shows below keys if scanned */}
                {scannedImage && (
                    <View style={styles.resultContainer}>
                        <Text style={styles.resultTitle}>Detection Results</Text>
                        <Image source={{ uri: scannedImage }} style={styles.resultImage} contentFit="contain" />
                        <Text style={styles.countText}>{bottleCount} Bottle{bottleCount !== 1 ? 's' : ''} Detected</Text>

                        {/* List detected names */}
                        <View style={styles.detectedList}>
                            {detectedItems.map((item, index) => (
                                <Text key={index} style={styles.detectedItemText}>• {item.label || 'Plastic Bottle'}</Text>
                            ))}
                        </View>

                        <View style={styles.resultActions}>
                            <TouchableOpacity style={styles.retakeBtn} onPress={handleRetake}>
                                <Text style={styles.retakeBtnText}>Retake</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.recycleBtn} onPress={saveRecycledItem} disabled={processing}>
                                {processing ? <ActivityIndicator color="#FFF" /> : <Text style={styles.recycleBtnText}>Recycle Item</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                <Text style={[authStyles.screenSubtitle, { marginTop: 20 }]}>Recycle Tips</Text>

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
    );
};

export default RecycleTips;

const styles = StyleSheet.create({
    statsCard: {
        backgroundColor: '#E8F5E9',
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#A5D6A7'
    },
    statsLabel: {
        fontSize: 14,
        color: '#2E7D32',
        fontWeight: '600'
    },
    statsValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1B5E20',
        marginTop: 5
    },
    actionContainer: {
        alignItems: 'center',
        marginVertical: 20,
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 16,
        elevation: 2,
    },
    actionLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 15,
        color: '#333'
    },
    buttonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20
    },
    circularBtn: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#2E7D32',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#2E7D32',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5
    },
    circularBtnSecondary: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#E8F5E9',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#2E7D32'
    },
    helperText: {
        marginTop: 15,
        fontSize: 12,
        color: '#666'
    },
    cameraContainer: {
        flex: 1,
        backgroundColor: '#000'
    },
    camera: {
        flex: 1,
    },
    cameraControls: {
        flex: 1,
        backgroundColor: 'transparent',
        flexDirection: 'row',
        justifyContent: 'center',
        margin: 20,
    },
    captureButton: {
        alignSelf: 'flex-end',
        alignItems: 'center',
        backgroundColor: '#2E7D32',
        padding: 20,
        borderRadius: 50,
        marginBottom: 30
    },
    closeButton: {
        position: 'absolute',
        top: 40,
        right: 20,
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20
    },
    resultContainer: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        marginBottom: 20,
        elevation: 2
    },
    resultTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1A1A1A',
        marginBottom: 15
    },
    resultImage: {
        width: '100%',
        height: 250,
        borderRadius: 12,
        backgroundColor: '#F5F5F5',
        marginBottom: 15
    },
    countText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2E7D32',
        marginBottom: 20
    },
    resultActions: {
        flexDirection: 'row',
        width: '100%',
        gap: 10
    },
    retakeBtn: {
        flex: 1,
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2E7D32',
        alignItems: 'center'
    },
    retakeBtnText: {
        color: '#2E7D32',
        fontWeight: '600'
    },
    recycleBtn: {
        flex: 2,
        padding: 15,
        borderRadius: 12,
        backgroundColor: '#2E7D32',
        alignItems: 'center'
    },
    recycleBtnText: {
        color: '#FFF',
        fontWeight: '600'
    },
    detectedList: {
        width: '100%',
        marginBottom: 20,
        paddingHorizontal: 10
    },
    detectedItemText: {
        fontSize: 16,
        color: '#333',
        marginBottom: 5,
        textTransform: 'capitalize'
    },
    breakdownContainer: {
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#C8E6C9',
        paddingTop: 10
    },
    breakdownTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#2E7D32',
        marginBottom: 5
    },
    breakdownText: {
        fontSize: 14,
        color: '#1B5E20',
        marginBottom: 2
    }
});
