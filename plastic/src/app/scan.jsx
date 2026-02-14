import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import React, { useState, useRef } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, OCR_SERVICE_URL } from '../constants/api';

const Scan = () => {
    const [permission, requestPermission] = useCameraPermissions();
    const [isScanning, setIsScanning] = useState(false);
    const [scannedItems, setScannedItems] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const cameraRef = useRef(null);
    const router = useRouter();

    if (!permission) {
        return <View style={styles.container}><ActivityIndicator size="large" color="#2E7D32" /></View>;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.message}>We need your permission to show the camera</Text>
                <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
                    <Text style={styles.permissionButtonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const handleBack = () => {
        router.back();
    };

    const takePicture = async () => {
        if (!cameraRef.current) return;

        try {
            setIsScanning(true);
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.7,
                base64: false,
            });

            // Prepare Form Data for FastAPI
            const formData = new FormData();
            formData.append('file', {
                uri: photo.uri,
                type: 'image/jpeg',
                name: 'scan.jpg',
            });

            // Call FastAPI OCR Service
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
                setIsScanning(false);
                return;
            }

            // Map API response to local state structure
            const items = ocrData.detectedItems.map(item => ({
                itemName: item.itemName,
                count: item.quantity || 1
            }));

            setScannedItems(items);
            setIsScanning(false);

        } catch (error) {
            console.error('Error during OCR scan:', error);
            setIsScanning(false);
            Alert.alert('Error', 'Failed to process the bill. Make sure the OCR service is running.');
        }
    };

    const handleSave = async () => {
        if (scannedItems.length === 0) return;

        setIsSaving(true);
        try {
            const email = await AsyncStorage.getItem('userEmail');
            if (!email) {
                Alert.alert('Error', 'User email not found. Please login again.');
                return;
            }

            // Save each item to the backend
            // In a real app, you might want a bulk update endpoint, but we'll use /add-debit individually for now or just one call if we update the backend
            // Our backend currently accepts one itemName and count.

            for (const item of scannedItems) {
                const response = await fetch(`${API_BASE_URL}/add-debit`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: email,
                        itemName: item.itemName,
                        count: item.count,
                    }),
                });
                const data = await response.json();
                if (data.status !== 'ok') {
                    throw new Error(data.data || 'Failed to save item');
                }
            }

            Alert.alert('Success', 'Plastic items tracked successfully!');
            router.back();
        } catch (error) {
            console.error('Error saving debits:', error);
            Alert.alert('Error', 'Failed to save items to your account.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={28} color="#2E7D32" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Scan Bill</Text>
                <View style={{ width: 28 }} />
            </View>

            {!scannedItems.length ? (
                <View style={styles.cameraContainer}>
                    <CameraView style={styles.camera} ref={cameraRef} facing="back">
                    </CameraView>
                    <TouchableOpacity
                        style={styles.scanButton}
                        onPress={takePicture}
                        disabled={isScanning}
                    >
                        {isScanning ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <>
                                <MaterialCommunityIcons name="camera" size={32} color="#FFF" />
                                <Text style={styles.scanButtonText}>Analyze Bill</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.resultContainer}>
                    <Text style={styles.resultTitle}>Detected Plastic Items</Text>
                    <ScrollView style={styles.itemList}>
                        {scannedItems.map((item, index) => (
                            <View key={index} style={styles.itemRow}>
                                <Text style={styles.itemName}>{item.itemName}</Text>
                                <Text style={styles.itemCount}>{item.count} items</Text>
                            </View>
                        ))}
                    </ScrollView>

                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.retakeButton} onPress={() => setScannedItems([])}>
                            <Text style={styles.retakeButtonText}>Retake</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={handleSave}
                            disabled={isSaving}
                        >
                            {isSaving ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.saveButtonText}>Track Items</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
};

export default Scan;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7F9',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFF',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A1A',
    },
    backButton: {
        padding: 5,
    },
    cameraContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingBottom: Platform.OS === 'android' ? 20 : 0,
    },
    camera: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanTarget: {
        width: 220,
        height: 320,
        borderWidth: 2,
        borderColor: '#2E7D32',
        borderRadius: 20,
        backgroundColor: 'transparent',
    },
    scanButton: {
        backgroundColor: '#2E7D32',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
        margin: 20,
        borderRadius: 15,
        position: 'absolute',
        bottom: Platform.OS === 'android' ? 40 : 20,
        left: 20,
        right: 20,
    },
    scanButtonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 10,
    },
    resultContainer: {
        flex: 1,
        padding: 20,
        paddingBottom: Platform.OS === 'android' ? 40 : 20,
    },
    resultTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1A1A1A',
        marginBottom: 20,
    },
    itemList: {
        flex: 1,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    itemCount: {
        fontSize: 16,
        color: '#D32F2F',
        fontWeight: '700',
    },
    footer: {
        flexDirection: 'row',
        marginTop: 20,
    },
    retakeButton: {
        flex: 1,
        paddingVertical: 15,
        marginRight: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2E7D32',
        alignItems: 'center',
    },
    retakeButtonText: {
        color: '#2E7D32',
        fontSize: 16,
        fontWeight: '600',
    },
    saveButton: {
        flex: 2,
        backgroundColor: '#2E7D32',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    message: {
        textAlign: 'center',
        fontSize: 16,
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    permissionButton: {
        backgroundColor: '#2E7D32',
        padding: 15,
        borderRadius: 10,
    },
    permissionButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
