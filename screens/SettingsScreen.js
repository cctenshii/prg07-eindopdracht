import React, {useContext, useEffect, useState} from 'react';
import {StyleSheet, View, Text, Switch, ScrollView, TouchableOpacity, Alert} from 'react-native';
import {AppContext} from '../context/AppContext';

export default function SettingsScreen() {
    const {theme, toggleTheme, notes, deleteNote, cachedHotspots} = useContext(AppContext);
    const [savedTips, setSavedTips] = useState([]);

    const isDark = theme === 'dark';

    useEffect(() => {
        const tipsLijst = [];
        for (const hotspotId in notes) {
            const hotspot = cachedHotspots.find(h => h.id.toString() === hotspotId.toString());
            if (notes[hotspotId] && notes[hotspotId].trim() !== '') {
                tipsLijst.push({
                    id: hotspotId,
                    hotspotName: hotspot ? hotspot.title : `Hotspot #${hotspotId}`,
                    text: notes[hotspotId]
                });
            }
        }
        setSavedTips(tipsLijst);
    }, [notes, cachedHotspots]);

    const handleConfirmDelete = (id, name) => {
        Alert.alert(
            "Tip wissen",
            `Weet je zeker dat je jouw tip voor ${name} wilt verwijderen?`,
            [
                {text: "Annuleren", style: "cancel"},
                {text: "Wis tip", style: "destructive", onPress: () => deleteNote(id)}
            ]
        );
    };

    return (
        <ScrollView style={[styles.container, isDark ? styles.darkContainer : styles.lightContainer]}>
            <View style={[styles.section, isDark ? styles.darkSection : styles.lightSection]}>
                <Text style={[styles.sectionTitle, isDark ? styles.darkText : styles.lightText]}>🎨 Vibe & Thema</Text>
                <View style={styles.row}>
                    <Text style={[styles.rowText, isDark ? styles.darkText : styles.lightText]}>Dark Mode</Text>
                    <Switch
                        value={isDark}
                        onValueChange={(value) => toggleTheme(value ? 'dark' : 'light')}
                        trackColor={{false: '#E8DDD5', true: '#B87D4B'}}
                        thumbColor={isDark ? '#E5C1A3' : '#F7F1EC'}
                    />
                </View>
            </View>

            <View style={[styles.section, isDark ? styles.darkSection : styles.lightSection]}>
                <Text style={[styles.sectionTitle, isDark ? styles.darkText : styles.lightText]}>📝 Mijn Boba Tips
                    ({savedTips.length})</Text>

                {savedTips.length === 0 ? (
                    <Text style={[styles.emptyText, isDark ? styles.darkSubText : styles.lightSubText]}>
                        Je hebt nog geen persoonlijke boba-tips toegevoegd. Ga naar de Hotspotlijst om een tip toe te
                        voegen!
                    </Text>
                ) : (
                    savedTips.map((tip) => (
                        <View key={tip.id} style={[styles.tipCard, isDark ? styles.darkTipCard : styles.lightTipCard]}>
                            <View style={styles.tipHeader}>
                                <Text
                                    style={[styles.tipTitle, isDark ? styles.darkText : styles.lightText]}>🧋 {tip.hotspotName}</Text>
                                <TouchableOpacity onPress={() => handleConfirmDelete(tip.id, tip.hotspotName)}>
                                    <Text style={styles.deleteButton}>🗑️</Text>
                                </TouchableOpacity>
                            </View>
                            <Text style={[styles.tipText, isDark ? styles.darkSubText : styles.lightSubText]}>
                                "{tip.text}"
                            </Text>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, padding: 20},
    lightContainer: {backgroundColor: '#FDFBF9'},
    darkContainer: {backgroundColor: '#2c2523'},

    section: {
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#B87D4B',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    lightSection: {backgroundColor: '#ffffff'},
    darkSection: {backgroundColor: '#3d3430'},

    sectionTitle: {fontSize: 16, fontWeight: '700', marginBottom: 16, letterSpacing: -0.2},
    lightText: {color: '#4A3E3D'},
    darkText: {color: '#F7F1EC'},
    lightSubText: {color: '#8A766F'},
    darkSubText: {color: '#C4B4AE'},

    row: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
    rowText: {fontSize: 15, fontWeight: '500'},
    emptyText: {fontSize: 14, fontStyle: 'italic', textAlign: 'center', marginTop: 10, lineHeight: 20},

    // Mini cards voor de opgeslagen tips
    tipCard: {padding: 14, borderRadius: 14, marginTop: 12},
    lightTipCard: {backgroundColor: '#FDFBF9', borderLeftWidth: 3, borderLeftColor: '#B87D4B'},
    darkTipCard: {backgroundColor: '#2c2523', borderLeftWidth: 3, borderLeftColor: '#E5C1A3'},
    tipHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6},
    tipTitle: {fontSize: 14, fontWeight: '600'},
    tipText: {fontSize: 13, fontStyle: 'italic'},
    deleteButton: {fontSize: 16, padding: 4}
});