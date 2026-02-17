import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, Dimensions, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../constants/api';
import authStyles from '../../styles/authStyles';

const { width, height } = Dimensions.get('window');

// Real RVM Data for Sri Lanka (Keells Supermarkets)
const REAL_RVMS = [
    {
        id: 1,
        name: 'Keells Union Place',
        address: '199 Union Place, Colombo 00200',
        latitude: 6.9213,
        longitude: 79.8557,
    },
    {
        id: 2,
        name: 'Keells Darley Road',
        address: '281 T. B. Jayah Mawatha, Colombo 01000',
        latitude: 6.9270,
        longitude: 79.8619,
    },
    {
        id: 3,
        name: 'Keells Duplication Road',
        address: '5 Lauries Place, Colombo 00400',
        latitude: 6.8967,
        longitude: 79.8567,
    },
    {
        id: 4,
        name: 'Keells Thalahena',
        address: '427 Kaduwela Road, Thalahena',
        latitude: 6.8830,
        longitude: 79.9071,
    },
    {
        id: 5,
        name: 'Keells Thalawathugoda',
        address: '158 Pannipitiya Road, Thalawathugoda',
        latitude: 6.8704,
        longitude: 79.9407,
    },
    {
        id: 6,
        name: 'Keells Maharagama',
        address: 'Maharagama',
        latitude: 6.8495,
        longitude: 79.9251,
    },
    {
        id: 7,
        name: 'Keells Kohuwala',
        address: '71 Sunethradevi Rd, Nugegoda',
        latitude: 6.8635,
        longitude: 79.8882,
    },
];

const Map = () => {
    const router = useRouter();
    const [location, setLocation] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [rvms, setRvms] = useState([]);
    const [nearbyRVMs, setNearbyRVMs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [bottleCount, setBottleCount] = useState(0);

    useEffect(() => {
        (async () => {
            await fetchBottleCount();
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                Alert.alert('Permission Denied', 'Allow location access to find nearby RVMs.');
                setLoading(false);
                return;
            }

            let userLocation = await Location.getCurrentPositionAsync({});
            setLocation(userLocation.coords);
            setRvms(REAL_RVMS);

            // Calculate distances for ALL RVMs
            const sortedRVMs = REAL_RVMS.map(rvm => {
                const distance = getDistanceFromLatLonInKm(
                    userLocation.coords.latitude,
                    userLocation.coords.longitude,
                    rvm.latitude,
                    rvm.longitude
                );
                return { ...rvm, distance: parseFloat(distance.toFixed(2)) };
            }).sort((a, b) => a.distance - b.distance);

            setNearbyRVMs(sortedRVMs);
            setLoading(false);
        })();
    }, []);

    const fetchBottleCount = async () => {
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
                    const total = data.data.recycledItems.reduce((sum, item) => sum + (item.count || 0), 0);
                    setBottleCount(total);
                }
            }
        } catch (error) {
            console.error('Error fetching bottle count:', error);
        }
    };

    const handleSelectRVM = (rvm) => {
        if (bottleCount === 0) {
            Alert.alert("No Bottles", "Scan some bottles first to earn rewards!");
            return;
        }

        const points = Math.round((rvm.distance * 3) + bottleCount);

        Alert.alert(
            "Confirm Trip",
            `Destination: ${rvm.name}\nDistance: ${rvm.distance} km\nBottles: ${bottleCount}\n\nRewards: ${points} Credits`,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Confirm Trip", onPress: () => confirmTrip(rvm, points) }
            ]
        );
    };

    const confirmTrip = async (rvm, credits) => {
        // Navigate to Active Trip Screen
        router.push({
            pathname: '/(tabs)/trip',
            params: {
                rvmName: rvm.name,
                distance: rvm.distance,
                bottles: bottleCount,
                rvmId: rvm.id
            }
        });
    };

    const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
        var R = 6371; // Radius of the earth in km
        var dLat = deg2rad(lat2 - lat1);
        var dLon = deg2rad(lon2 - lon1);
        var a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        var d = R * c; // Distance in km
        return d;
    }

    const deg2rad = (deg) => {
        return deg * (Math.PI / 180)
    }

    if (loading) {
        return (
            <SafeAreaView style={[authStyles.dashContainer, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#2E7D32" />
                <Text>Finding nearby RVMs...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={authStyles.dashContainer}>
            <StatusBar style="dark" translucent={true} />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                <Text style={authStyles.screenTitle}>Nearby Centers</Text>
                <Text style={authStyles.screenSubtitle}>Select an RVM to start your trip</Text>

                <View style={styles.mapContainer}>
                    {location ? (
                        <MapView
                            style={styles.map}
                            provider={PROVIDER_GOOGLE}
                            initialRegion={{
                                latitude: location.latitude,
                                longitude: location.longitude,
                                latitudeDelta: 0.15, // Zoom out to see more
                                longitudeDelta: 0.15,
                            }}
                            showsUserLocation={true}
                            showsMyLocationButton={true}
                        >
                            {rvms.map((rvm) => (
                                <Marker
                                    key={rvm.id}
                                    coordinate={{
                                        latitude: rvm.latitude,
                                        longitude: rvm.longitude,
                                    }}
                                    title={rvm.name}
                                    description={rvm.address}
                                >
                                    <View style={styles.markerContainer}>
                                        <MaterialCommunityIcons name="recycle" size={20} color="white" />
                                    </View>
                                </Marker>
                            ))}
                        </MapView>
                    ) : (
                        <View style={styles.errorContainer}>
                            <Text>{errorMsg || "Loading Map..."}</Text>
                        </View>
                    )}
                </View>

                <Text style={authStyles.historySectionTitle}>AVAILABLE RVMS ({nearbyRVMs.length})</Text>

                {nearbyRVMs.map((center) => (
                    <TouchableOpacity key={center.id} style={authStyles.card} onPress={() => handleSelectRVM(center)}>
                        <View style={authStyles.cardIconBox}>
                            <MaterialCommunityIcons name="map-marker-outline" size={24} color="#2E7D32" />
                        </View>
                        <View style={authStyles.cardContent}>
                            <Text style={authStyles.cardTitle}>{center.name}</Text>
                            <Text style={authStyles.cardDescription}>{center.address}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={authStyles.distanceText}>{center.distance} km</Text>
                            <Text style={{ fontSize: 10, color: '#666' }}>Tap to Select</Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
};

export default Map;

const styles = StyleSheet.create({
    mapContainer: {
        height: 350,
        width: '100%',
        borderRadius: 20,
        overflow: 'hidden',
        marginVertical: 20,
        elevation: 5,
        backgroundColor: '#fff',
        borderColor: '#E0E0E0',
        borderWidth: 1,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    markerContainer: {
        backgroundColor: '#2E7D32',
        padding: 5,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'white',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});

