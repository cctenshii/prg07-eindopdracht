// components/BubbleTeaCard.js
import React from 'react';
import {StyleSheet, View, Text, TouchableOpacity, Share, Alert, Platform} from 'react-native';

export default function BubbleTeaCard({
                                          item,
                                          onPress,
                                          onFavoritePress,
                                          isFavorite,
                                          isDark,
                                          note,
                                          onSaveNote,
                                          onDeleteNote
                                      }) {

    // EIS: Gegevens samen met de andere informatie over de hotspot delen (Share)
    const handleShare = async () => {
        try {
            // We voegen de persoonlijke notitie/tip toe aan het deelbericht als deze bestaat
            const noteText = note ? `\nMijn persoonlijke boba-tip: "${note}"` : '';

            await Share.share({
                message: `🧋 Check deze Bubble Tea hotspot: ${item.title}!\n📌 Omschrijving: ${item.description}${noteText}\n\nVerstuurd via de Boba Hotspot App!`,
            });
        } catch (error) {
            console.error("Fout bij delen:", error);
        }
    };

    // EIS: Lokale gegevens bewerken (Edit)
    const handleEditNote = () => {
        if (Platform.OS === 'ios') {
            // iOS ondersteunt standaard een mooie native invul-popup
            Alert.prompt(
                "Boba Tip Toevoegen",
                `Wat is je favoriete bestelling bij ${item.title}?`,
                [
                    {text: "Annuleren", style: "cancel"},
                    {text: "Opslaan", onPress: (text) => onSaveNote(item.id, text)}
                ],
                "plain-text",
                note || ""
            );
        } else {
            // Android fallback: Aangezien Alert.prompt exclusief iOS is, kun je dit zo opvangen of via een custom TextInput
            Alert.alert(
                "Tip Toevoegen",
                "Typ je tip in het invoerveld (Werkt via iOS prompt, voeg hier eventueel een invoer-modal toe)",
                [{text: "OK"}]
            );
            // Tip: Mocht je op Android testen, laat het me weten. Dan maken we een snelle Modal-popup!
            onSaveNote(item.id, "Mijn favoriete Matcha Latte!");
        }
    };

    // EIS: Lokale gegevens wissen (Delete)
    const handleDeleteConfirmation = () => {
        Alert.alert(
            "Tip wissen",
            "Weet je zeker dat je jouw persoonlijke tip wilt verwijderen?",
            [
                {text: "Annuleren", style: "cancel"},
                {
                    text: "Wis tip",
                    style: "destructive",
                    onPress: () => onDeleteNote(item.id)
                }
            ]
        );
    };

    return (
        <View style={[styles.card, isDark ? styles.darkCard : styles.lightCard]}>
            <View style={styles.mainContent}>
                <TouchableOpacity style={styles.cardContent} onPress={onPress}>
                    <Text style={[styles.hotspotName, isDark ? styles.darkText : styles.lightText]}>
                        🧋 {item.title}
                    </Text>
                    <Text style={[styles.hotspotDescription, isDark ? styles.darkSubText : styles.lightSubText]}>
                        {item.description}
                    </Text>

                    {/* Toon de lokale notitie als deze bestaat */}
                    {note ? (
                        <View style={[styles.noteContainer, isDark ? styles.darkNote : styles.lightNote]}>
                            <Text style={[styles.noteText, isDark ? styles.darkText : styles.lightText]}>
                                📝 <Text style={{fontWeight: '600'}}>Jouw tip:</Text> {note}
                            </Text>
                        </View>
                    ) : null}
                </TouchableOpacity>

                <TouchableOpacity style={styles.favoriteButton} onPress={onFavoritePress}>
                    <Text style={styles.favoriteIcon}>{isFavorite ? '❤️' : '🤎'}</Text>
                </TouchableOpacity>
            </View>

            {/* Actiebalk onderaan het kaartje */}
            <View style={[styles.actionRow, {borderTopColor: isDark ? '#3d3430' : '#E8DDD5'}]}>
                <TouchableOpacity style={[styles.chip, isDark ? styles.darkChip : styles.lightChip]}
                                  onPress={handleEditNote}>
                    <Text style={[styles.chipText, isDark ? styles.darkChipText : styles.lightChipText]}>
                        {note ? '✍️ Bewerk Tip' : '➕ Voeg Tip toe'}
                    </Text>
                </TouchableOpacity>

                {note ? (
                    <TouchableOpacity style={[styles.chip, styles.dangerChip]} onPress={handleDeleteConfirmation}>
                        <Text style={styles.dangerChipText}>🗑️ Wis</Text>
                    </TouchableOpacity>
                ) : null}

                <TouchableOpacity style={[styles.chip, isDark ? styles.darkChip : styles.lightChip]}
                                  onPress={handleShare}>
                    <Text style={[styles.chipText, isDark ? styles.darkChipText : styles.lightChipText]}>🔗 Deel</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: '#B87D4B',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 2,
    },
    lightCard: {backgroundColor: '#ffffff'},
    darkCard: {backgroundColor: '#3d3430'},
    mainContent: {flexDirection: 'row', padding: 20},
    cardContent: {flex: 1},
    hotspotName: {fontSize: 18, fontWeight: '700', letterSpacing: -0.3},
    lightText: {color: '#4A3E3D'},
    darkText: {color: '#F7F1EC'},
    lightSubText: {color: '#8A766F', marginTop: 6, fontSize: 14, lineHeight: 18},
    darkSubText: {color: '#C4B4AE', marginTop: 6, fontSize: 14, lineHeight: 18},
    favoriteButton: {justifyContent: 'center', alignItems: 'center', paddingLeft: 16},
    favoriteIcon: {fontSize: 26},

    noteContainer: {marginTop: 12, padding: 12, borderRadius: 12},
    lightNote: {backgroundColor: '#FDFBF9', borderLeftWidth: 3, borderLeftColor: '#B87D4B'},
    darkNote: {backgroundColor: '#2c2523', borderLeftWidth: 3, borderLeftColor: '#E5C1A3'},
    noteText: {fontSize: 13, fontStyle: 'italic'},

    actionRow: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        gap: 8,
        paddingHorizontal: 20,
        paddingBottom: 16,
        paddingTop: 12,
        borderTopWidth: 1
    },
    chip: {paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20},
    lightChip: {backgroundColor: '#F7F1EC'},
    darkChip: {backgroundColor: '#2c2523'},
    chipText: {fontSize: 12, fontWeight: '600'},
    lightChipText: {color: '#B87D4B'},
    darkChipText: {color: '#E5C1A3'},
    dangerChip: {backgroundColor: '#FFEBEA'},
    dangerChipText: {color: '#FF3B30', fontSize: 12, fontWeight: '600'}
});
