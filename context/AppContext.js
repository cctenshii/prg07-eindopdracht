import React, {createContext, useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AppContext = createContext();

export const AppProvider = ({children}) => {
    const [theme, setTheme] = useState('light');
    const [layoutMode, setLayoutMode] = useState('classic');
    const [language, setLanguage] = useState('nl');
    const [favorites, setFavorites] = useState([]);
    const [notes, setNotes] = useState({});
    const [cachedHotspots, setCachedHotspots] = useState([]);

    useEffect(() => {
        const loadStoredData = async () => {
            try {
                const [savedTheme, savedLayoutMode, savedLanguage, savedFavorites, savedNotes, savedCache] = await Promise.all([
                    AsyncStorage.getItem('theme'),
                    AsyncStorage.getItem('layoutMode'),
                    AsyncStorage.getItem('language'),
                    AsyncStorage.getItem('favorites'),
                    AsyncStorage.getItem('notes'),
                    AsyncStorage.getItem('cachedHotspots')
                ]);

                if (savedTheme) setTheme(savedTheme);
                if (savedLayoutMode) setLayoutMode(savedLayoutMode);
                if (savedLanguage) setLanguage(savedLanguage);
                if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
                if (savedNotes) setNotes(JSON.parse(savedNotes));
                if (savedCache) setCachedHotspots(JSON.parse(savedCache));
            } catch (error) {
                console.error('Fout bij het laden van lokale data:', error);
            }
        };

        loadStoredData();
    }, []);

    const toggleTheme = async (newTheme) => {
        setTheme(newTheme);
        await AsyncStorage.setItem('theme', newTheme);
    };

    const updateLayoutMode = async (newMode) => {
        setLayoutMode(newMode);
        await AsyncStorage.setItem('layoutMode', newMode);
    };

    const updateLanguage = async (newLanguage) => {
        setLanguage(newLanguage);
        await AsyncStorage.setItem('language', newLanguage);
    };

    const toggleFavorite = async (hotspotId) => {
        let updatedFavorites = [...favorites];
        if (updatedFavorites.includes(hotspotId)) {
            updatedFavorites = updatedFavorites.filter(id => id !== hotspotId);
        } else {
            updatedFavorites.push(hotspotId);
        }
        setFavorites(updatedFavorites);
        await AsyncStorage.setItem('favorites', JSON.stringify(updatedFavorites));
    };

    const saveNote = async (hotspotId, text) => {
        const updatedNotes = {...notes, [hotspotId]: text};
        setNotes(updatedNotes);
        await AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
    };

    const deleteNote = async (hotspotId) => {
        const updatedNotes = {...notes};
        delete updatedNotes[hotspotId];
        setNotes(updatedNotes);
        await AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
    };

    const updateHotspotCache = async (data) => {
        setCachedHotspots(data);
        await AsyncStorage.setItem('cachedHotspots', JSON.stringify(data));
    };

    return (
        <AppContext.Provider
            value={{
                theme,
                toggleTheme,
                layoutMode,
                updateLayoutMode,
                language,
                updateLanguage,
                favorites,
                toggleFavorite,
                notes,
                saveNote,
                deleteNote,
                cachedHotspots,
                updateHotspotCache
            }}
        >
            {children}
        </AppContext.Provider>
    );
};