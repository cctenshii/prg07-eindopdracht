import React, {useContext, useEffect, useState} from 'react';
import {StyleSheet, View, Text, Switch, ScrollView, TouchableOpacity, Alert} from 'react-native';
import {AppContext} from '../context/AppContext';
import {getText} from '../i18n/translations';

export default function SettingsScreen() {
    const {
        theme,
        toggleTheme,
        layoutMode,
        updateLayoutMode,
        language,
        updateLanguage,
        notes,
        deleteNote,
        cachedHotspots
    } = useContext(AppContext);
    const [savedTips, setSavedTips] = useState([]);

    const isDark = theme === 'dark';
    const strings = {
        theme: getText(language, 'theme'),
        darkMode: getText(language, 'darkMode'),
        layout: getText(language, 'layout'),
        classic: getText(language, 'classic'),
        compact: getText(language, 'compact'),
        large: getText(language, 'large'),
        language: getText(language, 'language'),
        myTips: getText(language, 'myTips'),
        noSavedTips: getText(language, 'noSavedTips'),
        deleteTip: getText(language, 'deleteTip'),
        areYouSure: getText(language, 'areYouSure')
    };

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
            strings.deleteTip,
            `${strings.areYouSure} (${name})`,
            [
                {text: 'Annuleren', style: 'cancel'},
                {text: 'Verwijderen', style: 'destructive', onPress: () => deleteNote(id)}
            ]
        );
    };

    return (
        <ScrollView style={[styles.container, isDark ? styles.darkContainer : styles.lightContainer]}>
            <View style={[styles.section, isDark ? styles.darkSection : styles.lightSection]}>
                <Text style={[styles.sectionTitle, isDark ? styles.darkText : styles.lightText]}>{strings.theme}</Text>
                <View style={styles.row}>
                    <Text style={[styles.rowText, isDark ? styles.darkText : styles.lightText]}>{strings.darkMode}</Text>
                    <Switch
                        value={isDark}
                        onValueChange={(value) => toggleTheme(value ? 'dark' : 'light')}
                        trackColor={{false: '#E8DDD5', true: '#B87D4B'}}
                        thumbColor={isDark ? '#E5C1A3' : '#F7F1EC'}
                    />
                </View>
            </View>

            <View style={[styles.section, isDark ? styles.darkSection : styles.lightSection]}>
                <Text style={[styles.sectionTitle, isDark ? styles.darkText : styles.lightText]}>{strings.layout}</Text>
                <View style={styles.buttonGrid}>
                    {['classic', 'compact', 'large'].map((mode) => (
                        <TouchableOpacity
                            key={mode}
                            style={[
                                styles.choiceButton,
                                (layoutMode === mode) ? styles.activeChoice : (isDark ? styles.darkChoice : styles.lightChoice)
                            ]}
                            onPress={() => updateLayoutMode(mode)}
                        >
                            <Text style={[
                                styles.choiceText,
                                layoutMode === mode ? styles.choiceTextActive : (isDark ? styles.darkText : styles.lightText)
                            ]}>
                                {getText(language, mode)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={[styles.section, isDark ? styles.darkSection : styles.lightSection]}>
                <Text style={[styles.sectionTitle, isDark ? styles.darkText : styles.lightText]}>{strings.language}</Text>
                <View style={styles.buttonGrid}>
                    {['nl', 'en', 'de'].map((option) => (
                        <TouchableOpacity
                            key={option}
                            style={[
                                styles.choiceButton,
                                (language === option) ? styles.activeChoice : (isDark ? styles.darkChoice : styles.lightChoice)
                            ]}
                            onPress={() => updateLanguage(option)}
                        >
                            <Text style={[
                                styles.choiceText,
                                language === option ? styles.choiceTextActive : (isDark ? styles.darkText : styles.lightText)
                            ]}>
                                {option.toUpperCase()}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={[styles.section, isDark ? styles.darkSection : styles.lightSection]}>
                <Text style={[styles.sectionTitle, isDark ? styles.darkText : styles.lightText]}>{strings.myTips} ({savedTips.length})</Text>

                {savedTips.length === 0 ? (
                    <Text style={[styles.emptyText, isDark ? styles.darkSubText : styles.lightSubText]}>
                        {strings.noSavedTips}
                    </Text>
                ) : (
                    savedTips.map((tip) => (
                        <View key={tip.id} style={[styles.tipCard, isDark ? styles.darkTipCard : styles.lightTipCard]}>
                            <View style={styles.tipHeader}>
                                <Text style={[styles.tipTitle, isDark ? styles.darkText : styles.lightText]}>🧋 {tip.hotspotName}</Text>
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
    buttonGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4},
    choiceButton: {paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, marginRight: 8, marginBottom: 8},
    activeChoice: {backgroundColor: '#B87D4B'},
    lightChoice: {backgroundColor: '#F7F1EC'},
    darkChoice: {backgroundColor: '#2c2523'},
    choiceText: {fontWeight: '600'},
    choiceTextActive: {color: '#ffffff'},
    emptyText: {fontSize: 14, fontStyle: 'italic', textAlign: 'center', marginTop: 10, lineHeight: 20},
    tipCard: {padding: 14, borderRadius: 14, marginTop: 12},
    lightTipCard: {backgroundColor: '#FDFBF9', borderLeftWidth: 3, borderLeftColor: '#B87D4B'},
    darkTipCard: {backgroundColor: '#2c2523', borderLeftWidth: 3, borderLeftColor: '#E5C1A3'},
    tipHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6},
    tipTitle: {fontSize: 14, fontWeight: '600'},
    tipText: {fontSize: 13, fontStyle: 'italic'},
    deleteButton: {fontSize: 16, padding: 4}
});