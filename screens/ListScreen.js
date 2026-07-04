import React, {useEffect, useState, useContext} from 'react';
import {StyleSheet, View, Text, FlatList, ActivityIndicator} from 'react-native';
import {AppContext} from '../context/AppContext';
import BubbleTeaCard from '../components/BubbleTeaCard';

export default function ListScreen({navigation}) {
    const [hotspots, setHotspots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isOffline, setIsOffline] = useState(false);

    const {
        theme,
        favorites,
        toggleFavorite,
        notes,
        saveNote,
        deleteNote,
        cachedHotspots,
        updateHotspotCache
    } = useContext(AppContext);

    useEffect(() => {
        const url = 'https://gist.githubusercontent.com/cctenshii/201ef5dab9b07a8dc6d05c1e692b1706/raw/bubbletea.json' + `?t=${Date.now()}`;

        fetch(url)
            .then((response) => response.json())
            .then((data) => {
                setHotspots(data);
                updateHotspotCache(data);
                setLoading(false);
            })
            .catch((error) => {
                console.log('Netwerkfout, data laden uit cache:', error);
                setIsOffline(true);
                if (cachedHotspots && cachedHotspots.length > 0) {
                    setHotspots(cachedHotspots);
                }
                setLoading(false);
            });
    }, []);

    const handleSelectHotspot = (hotspot) => {
        navigation.navigate('Kaart', {
            targetLocation: {
                latitude: hotspot.latitude,
                longitude: hotspot.longitude,
                title: hotspot.title
            }
        });
    };

    const isDark = theme === 'dark';
    const containerStyle = [styles.container, isDark ? styles.darkContainer : styles.lightContainer];
    const textStyle = isDark ? styles.darkText : styles.lightText;

    if (loading) {
        return (
            <View style={[styles.container, styles.center, isDark ? styles.darkContainer : styles.lightContainer]}>
                <ActivityIndicator size="large" color={isDark ? '#E5C1A3' : '#B87D4B'}/>
            </View>
        );
    }

    return (
        <View style={containerStyle}>
            {isOffline && (
                <View style={styles.offlineBanner}>
                    <Text style={styles.offlineText}>🍂 Je bent offline. Opgeslagen hotspots worden getoond.</Text>
                </View>
            )}

            <Text style={[styles.title, textStyle]}>Den Haag Bubble Tea Hotspots</Text>

            <FlatList
                data={hotspots}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{paddingBottom: 20}}
                renderItem={({item}) => (
                    <BubbleTeaCard
                        item={item}
                        isDark={isDark}
                        isFavorite={favorites.includes(item.id)}
                        note={notes[item.id]} // Zorgt dat de opgeslagen tip getoond wordt!
                        onPress={() => handleSelectHotspot(item)}
                        onFavoritePress={() => toggleFavorite(item.id)}
                        onSaveNote={saveNote}
                        onDeleteNote={deleteNote}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, padding: 16},
    center: {justifyContent: 'center', alignItems: 'center'},
    lightContainer: {backgroundColor: '#FDFBF9'},
    darkContainer: {backgroundColor: '#2c2523'},
    title: {fontSize: 22, fontWeight: 'bold', marginBottom: 16, textAlign: 'center'},
    lightText: {color: '#4A3E3D'},
    darkText: {color: '#F7F1EC'},
    offlineBanner: {
        backgroundColor: '#E29C68',
        padding: 10,
        borderRadius: 12,
        marginBottom: 16
    },
    offlineText: {color: '#ffffff', textAlign: 'center', fontWeight: '600', fontSize: 13}
});