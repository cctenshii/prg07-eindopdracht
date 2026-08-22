import React, {useEffect, useState, useRef, useContext, useMemo} from 'react';
import {StyleSheet, View, Text, ActivityIndicator, TouchableOpacity} from 'react-native';
import MapView, {Polyline} from 'react-native-maps';
import * as Location from 'expo-location';
import {AppContext} from '../context/AppContext';
import CustomMarker from '../components/CustomMarker';
import {getText} from '../i18n/translations';

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const earthRadius = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return earthRadius * c * 1000;
};

export default function MapScreen({route}) {
    const [location, setLocation] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [hotspots, setHotspots] = useState([]);
    const [loadingHotspots, setLoadingHotspots] = useState(true);
    const [routeMode, setRouteMode] = useState(false);
    const [selectedTarget, setSelectedTarget] = useState(route.params?.targetLocation ?? null);

    const {theme, layoutMode, language, cachedHotspots} = useContext(AppContext);
    const mapRef = useRef(null);
    const watchRef = useRef(null);
    const zoomRef = useRef({latitudeDelta: 0.01, longitudeDelta: 0.01});
    const strings = {
        routeTo: getText(language, 'routeTo'),
        startNavigation: getText(language, 'startNavigation'),
        routeDistance: getText(language, 'routeDistance')
    };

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
        setSelectedTarget(route.params?.targetLocation ?? null);
    }, [route.params?.targetLocation]);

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
                    if (!selectedTarget && mapRef.current && !location) {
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
    }, [selectedTarget]);

    useEffect(() => {
        if (selectedTarget && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: Number(selectedTarget.latitude),
                longitude: Number(selectedTarget.longitude),
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            }, 1500);
        }
    }, [selectedTarget]);

    const routeDistance = useMemo(() => {
        if (!location || !selectedTarget) return null;

        const meters = calculateDistance(
            location.coords.latitude,
            location.coords.longitude,
            Number(selectedTarget.latitude),
            Number(selectedTarget.longitude)
        );

        return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
    }, [location, selectedTarget]);

    const handleRouteFocus = () => {
        if (!location || !selectedTarget || !mapRef.current) return;

        setRouteMode(true);
        mapRef.current.fitToCoordinates(
            [
                {latitude: location.coords.latitude, longitude: location.coords.longitude},
                {latitude: Number(selectedTarget.latitude), longitude: Number(selectedTarget.longitude)}
            ],
            {
                edgePadding: {
                    top: 120,
                    right: 70,
                    bottom: 220,
                    left: 70,
                },
                animated: true,
            }
        );
    };

    const handleExitRouteMode = () => {
        setRouteMode(false);
        setSelectedTarget(null);

        if (!mapRef.current || !location) return;

        mapRef.current.animateToRegion({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
        }, 1000);
    };

    const isDark = theme === 'dark';
    const overlayPadding = layoutMode === 'compact' ? 10 : layoutMode === 'large' ? 20 : 16;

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

                {location && selectedTarget && (
                    <Polyline
                        coordinates={[
                            {latitude: location.coords.latitude, longitude: location.coords.longitude},
                            {latitude: Number(selectedTarget.latitude), longitude: Number(selectedTarget.longitude)}
                        ]}
                        strokeColor={isDark ? '#E5C1A3' : '#B87D4B'}
                        strokeWidth={4}
                        lineDashPattern={[5, 5]}
                    />
                )}
            </MapView>

            {selectedTarget && (
                <View style={[styles.navigationOverlay, isDark ? styles.darkOverlay : styles.lightOverlay, {padding: overlayPadding}]}>
                    <Text style={[styles.overlayTitle, isDark ? styles.darkText : styles.lightText, layoutMode === 'large' && styles.largeOverlayText]}>
                        {strings.routeTo}: {selectedTarget.title}
                    </Text>
                    {routeDistance && (
                        <Text style={[styles.distanceText, isDark ? styles.darkText : styles.lightText]}>
                            {strings.routeDistance}: {routeDistance}
                        </Text>
                    )}
                    {routeMode ? (
                        <TouchableOpacity
                            style={[styles.routeButton, {backgroundColor: '#8A766F'}]}
                            onPress={handleExitRouteMode}
                        >
                            <Text style={[styles.routeButtonText, {color: '#ffffff'}]}>
                                ↩️ Terug naar kaart
                            </Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            style={[styles.routeButton, {backgroundColor: isDark ? '#E5C1A3' : '#B87D4B'}]}
                            onPress={handleRouteFocus}
                        >
                            <Text style={[styles.routeButtonText, {color: isDark ? '#2c2523' : '#ffffff'}]}>
                                🧋 {strings.startNavigation}
                            </Text>
                        </TouchableOpacity>
                    )}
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
    largeOverlayText: {fontSize: 18},
    map: {width: '100%', height: '100%'},
    errorText: {
        position: 'absolute', top: 50, left: 20, right: 20,
        backgroundColor: 'rgba(217, 83, 79, 0.9)', color: 'white',
        padding: 10, borderRadius: 8, textAlign: 'center', zIndex: 10,
    },
    loader: {position: 'absolute', top: 20, right: 20, zIndex: 10},
    navigationOverlay: {
        position: 'absolute', bottom: 20, left: 20, right: 20,
        borderRadius: 20, elevation: 5, alignItems: 'center',
        shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.1, shadowRadius: 8,
    },
    lightOverlay: {backgroundColor: '#ffffff', shadowColor: '#B87D4B'},
    darkOverlay: {backgroundColor: '#3d3430', shadowColor: '#000'},
    overlayTitle: {fontSize: 15, fontWeight: '700', marginBottom: 8, textAlign: 'center'},
    distanceText: {fontSize: 13, fontWeight: '600', marginBottom: 12, textAlign: 'center'},
    routeButton: {paddingVertical: 12, paddingHorizontal: 24, borderRadius: 14, width: '100%', alignItems: 'center'},
    routeButtonText: {fontSize: 15, fontWeight: '700'}
});