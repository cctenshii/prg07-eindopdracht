import React, {useEffect, useState, useContext} from 'react';
import {StyleSheet, View, Text, FlatList, ActivityIndicator} from 'react-native';
import {AppContext} from '../context/AppContext';
import BubbleTeaCard from '../components/BubbleTeaCard';
import {getText} from '../i18n/translations';

export default function ListScreen({navigation}) {
    const [hotspots, setHotspots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isOffline, setIsOffline] = useState(false);

    const {
        theme,
        layoutMode,
        language,
        favorites,
        toggleFavorite,
        notes,
        saveNote,
        deleteNote,
        cachedHotspots,
        updateHotspotCache
    } = useContext(AppContext);

    const strings = {
        offlineBanner: getText(language, 'offlineBanner'),
        hotspotsTitle: getText(language, 'hotspotsTitle')
    };

    const layoutPadding = layoutMode === 'compact' ? 10 : layoutMode === 'large' ? 20 : 16;

    useEffect(() => {
        const url = 'https://gist.githubusercontent.com/cctenshii/201ef5dab9b07a8dc6d05c1e692b1706/raw/bubbletea.json' + `?t=${Date.now()}`;

        fetch(url)
            .then((response) => response.json())
            .then((data) => {
                setHotspots(data);
                updateHotspotCache(data);
                setIsOffline(false);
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
    const containerStyle = [styles.container, isDark ? styles.darkContainer : styles.lightContainer, {padding: layoutPadding}];
    const textStyle = isDark ? styles.darkText : styles.lightText;

    if (loading) {
        return (
            <View style={[styles.container, styles.center, isDark ? styles.darkContainer : styles.lightContainer, {padding: layoutPadding}]}>
                <ActivityIndicator size="large" color={isDark ? '#E5C1A3' : '#B87D4B'}/>
            </View>
        );
    }

    return (
        <View style={containerStyle}>
            {isOffline && (
                <View style={styles.offlineBanner}>
                    <Text style={styles.offlineText}>🍂 {strings.offlineBanner}</Text>
                </View>
            )}

            <Text style={[styles.title, textStyle, layoutMode === 'large' && styles.largeTitle]}>{strings.hotspotsTitle}</Text>

            <FlatList
                data={hotspots}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{paddingBottom: 20}}
                renderItem={({item}) => (
                    <BubbleTeaCard
                        item={item}
                        isDark={isDark}
                        layoutMode={layoutMode}
                        isFavorite={favorites.includes(item.id)}
                        note={notes[item.id]}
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
    container: {flex: 1},
    center: {justifyContent: 'center', alignItems: 'center'},
    lightContainer: {backgroundColor: '#FDFBF9'},
    darkContainer: {backgroundColor: '#2c2523'},
    title: {fontSize: 22, fontWeight: 'bold', marginBottom: 16, textAlign: 'center'},
    largeTitle: {fontSize: 28},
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