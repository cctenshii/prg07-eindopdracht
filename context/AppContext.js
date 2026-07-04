import React, {createContext, useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AppContext = createContext();

export const AppProvider = ({children}) => {
    const [theme, setTheme] = useState('light');
    const [favorites, setFavorites] = useState([]);
    const [notes, setNotes] = useState({});
    const [cachedHotspots, setCachedHotspots] = useState([]);

    useEffect(() => {
        const loadStoredData = async () => {
            try {
                const savedTheme = await AsyncStorage.getItem('theme');
                if (savedTheme) setTheme(savedTheme);

                const savedFavorites = await AsyncStorage.getItem('favorites');
                if (savedFavorites) setFavorites(JSON.parse(savedFavorites));

                const savedNotes = await AsyncStorage.getItem('notes');
                if (savedNotes) setNotes(JSON.parse(savedNotes));

                const savedCache = await AsyncStorage.getItem('cachedHotspots');
                if (savedCache) setCachedHotspots(JSON.parse(savedCache));
            } catch (error) {
                console.error("Fout bij het laden van lokale data:", error);
            }
        };
        loadStoredData();
    }, []);

    const toggleTheme = async (newTheme) => {
        setTheme(newTheme);
        await AsyncStorage.setItem('theme', newTheme);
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