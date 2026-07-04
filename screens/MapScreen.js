import React, {useEffect, useState, useRef, useContext} from 'react';
import {StyleSheet, View, Text, ActivityIndicator, TouchableOpacity, Linking, Platform} from 'react-native';
import MapView, {Polyline} from "react-native-maps";
import * as Location from 'expo-location';
import {AppContext} from '../context/AppContext';
import CustomMarker from '../components/CustomMarker';

export default function MapScreen({route}) {
    const [location, setLocation] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [hotspots, setHotspots] = useState([]);
    const [loadingHotspots, setLoadingHotspots] = useState(true);

    const {theme, cachedHotspots} = useContext(AppContext);

    const mapRef = useRef(null);
    const watchRef = useRef(null);
    const zoomRef = useRef({latitudeDelta: 0.01, longitudeDelta: 0.01});

    const targetLocation = route.params?.targetLocation;

    useEffect(() => {
        const url = 'https://gist.githubusercontent.com/cctenshii/201ef5dab9b07a8dc6d05c1e692b1706/raw/bubbletea.json' + `?t=${Date.now()}`;
        fetch(url)
            .then((response) => response.json())
            .then((data) => {
                setHotspots(data);
                setLoadingHotspots(false);
            })
            .catch((error) => {
                console.log('Fout bij laden hotspots op kaart, gebruik cache:', error);
                if (cachedHotspots && cachedHotspots.length > 0) {
                    setHotspots(cachedHotspots);
                }
                setLoadingHotspots(false);
            });
    }, [cachedHotspots]);

    useEffect(() => {
        const startTracking = async () => {
            let {status} = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Geen toestemming tot locatie.');
                return;
            }

            watchRef.current = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    distanceInterval: 5,
                    timeInterval: 2000,
                },
                (newLocation) => {
                    setLocation(newLocation);
                    if (!targetLocation && mapRef.current && !location) {
                        mapRef.current.animateToRegion({
                            latitude: newLocation.coords.latitude,
                            longitude: newLocation.coords.longitude,
                            latitudeDelta: zoomRef.current.latitudeDelta,
                            longitudeDelta: zoomRef.current.longitudeDelta,
                        }, 1000);
                    }
                }
            );
        };

        startTracking();

        return () => {
            if (watchRef.current) watchRef.current.remove();
        };
    }, [targetLocation]);

    useEffect(() => {
        if (targetLocation && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: Number(targetLocation.latitude),
                longitude: Number(targetLocation.longitude),
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            }, 1500);
        }
    }, [targetLocation]);

    const handleStartNavigation = () => {
        if (!targetLocation) return;
        const lat = Number(targetLocation.latitude);
        const lng = Number(targetLocation.longitude);
        const label = encodeURIComponent(targetLocation.title);

        const webUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
        const nativeUrl = Platform.select({
            ios: `maps:0,0?q=${label}@${lat},${lng}`,
            android: `geo:0,0?q=${lat},${lng}(${label})`
        });

        Linking.canOpenURL(nativeUrl).then((supported) => {
            if (supported) {
                Linking.openURL(nativeUrl);
            } else {
                Linking.openURL(webUrl);
            }
        }).catch(() => Linking.openURL(webUrl));
    };

    const isDark = theme === 'dark';

    return (
        <View style={[styles.container, isDark ? styles.darkContainer : styles.lightContainer]}>
            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
            {loadingHotspots &&
                <ActivityIndicator style={styles.loader} size="large" color={isDark ? '#E5C1A3' : '#B87D4B'}/>}

            <MapView
                ref={mapRef}
                style={styles.map}
                showsUserLocation={true}
                userInterfaceStyle={theme}
                onRegionChangeComplete={(region) => {
                    zoomRef.current = {
                        latitudeDelta: region.latitudeDelta,
                        longitudeDelta: region.longitudeDelta
                    };
                }}
            >
                {hotspots.map((hotspot) => (
                    <CustomMarker key={hotspot.id.toString()} hotspot={hotspot}/>
                ))}

                {location && targetLocation && (
                    <Polyline
                        coordinates={[
                            {latitude: location.coords.latitude, longitude: location.coords.longitude},
                            {latitude: Number(targetLocation.latitude), longitude: Number(targetLocation.longitude)}
                        ]}
                        strokeColor={isDark ? '#E5C1A3' : '#B87D4B'}
                        strokeWidth={4}
                        lineDashPattern={[5, 5]}
                    />
                )}
            </MapView>

            {targetLocation && (
                <View style={[styles.navigationOverlay, isDark ? styles.darkOverlay : styles.lightOverlay]}>
                    <Text style={[styles.overlayTitle, isDark ? styles.darkText : styles.lightText]}>
                        Route naar: {targetLocation.title}
                    </Text>
                    <TouchableOpacity
                        style={[styles.routeButton, {backgroundColor: isDark ? '#E5C1A3' : '#B87D4B'}]}
                        onPress={handleStartNavigation}
                    >
                        <Text style={[styles.routeButtonText, {color: isDark ? '#2c2523' : '#ffffff'}]}>🧋 Start
                            Navigatie</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1},
    lightContainer: {backgroundColor: '#FDFBF9'},
    darkContainer: {backgroundColor: '#2c2523'},
    lightText: {color: '#4A3E3D'},
    darkText: {color: '#F7F1EC'},
    map: {width: '100%', height: '100%'},
    errorText: {
        position: 'absolute', top: 50, left: 20, right: 20,
        backgroundColor: 'rgba(217, 83, 79, 0.9)', color: 'white',
        padding: 10, borderRadius: 8, textAlign: 'center', zIndex: 10,
    },
    loader: {position: 'absolute', top: 20, right: 20, zIndex: 10},
    navigationOverlay: {
        position: 'absolute', bottom: 20, left: 20, right: 20,
        padding: 16, borderRadius: 20, elevation: 5, alignItems: 'center',
        shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.1, shadowRadius: 8,
    },
    lightOverlay: {backgroundColor: '#ffffff', shadowColor: '#B87D4B'},
    darkOverlay: {backgroundColor: '#3d3430', shadowColor: '#000'},
    overlayTitle: {fontSize: 15, fontWeight: '700', marginBottom: 12, textAlign: 'center'},
    routeButton: {paddingVertical: 12, paddingHorizontal: 24, borderRadius: 14, width: '100%', alignItems: 'center'},
    routeButtonText: {fontSize: 15, fontWeight: '700'}
});