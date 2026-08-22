import React from 'react';
import {StyleSheet, View, Text, TouchableOpacity, Share, Alert, Platform} from 'react-native';
import {getText} from '../i18n/translations';

export default function BubbleTeaCard({
                                          item,
                                          onPress,
                                          onFavoritePress,
                                          isFavorite,
                                          isDark,
                                          layoutMode,
                                          note,
                                          onSaveNote,
                                          onDeleteNote,
                                          language = 'nl'
                                      }) {
    const strings = {
        deleteTip: getText(language, 'deleteTip'),
        areYouSure: getText(language, 'areYouSure'),
        addTip: getText(language, 'addTip'),
        editTip: getText(language, 'editTip'),
        share: getText(language, 'share'),
        remove: getText(language, 'remove'),
        noteLabel: getText(language, 'noteLabel')
    };

    const layout = layoutMode === 'compact'
        ? {padding: 14, titleSize: 16, textSize: 13, noteSize: 12, chipFont: 11}
        : layoutMode === 'large'
            ? {padding: 22, titleSize: 20, textSize: 16, noteSize: 14, chipFont: 13}
            : {padding: 20, titleSize: 18, textSize: 14, noteSize: 13, chipFont: 12};

    const handleShare = async () => {
        try {
            const noteText = note ? `\nMijn persoonlijke boba-tip: "${note}"` : '';

            await Share.share({
                message: `🧋 Check deze Bubble Tea hotspot: ${item.title}!\n📌 Omschrijving: ${item.description}${noteText}\n\nVerstuurd via de Boba Hotspot App!`,
            });
        } catch (error) {
            console.error('Fout bij delen:', error);
        }
    };

    const handleEditNote = () => {
        if (Platform.OS === 'ios') {
            Alert.prompt(
                'Boba Tip Toevoegen',
                `Wat is je favoriete bestelling bij ${item.title}?`,
                [
                    {text: 'Annuleren', style: 'cancel'},
                    {text: 'Opslaan', onPress: (text) => onSaveNote(item.id, text)}
                ],
                'plain-text',
                note || ''
            );
        } else {
            Alert.alert(
                'Tip Toevoegen',
                'Typ je tip in het invoerveld (Werkt via iOS prompt, voeg hier eventueel een invoer-modal toe)',
                [{text: 'OK'}]
            );
        }
    };

    const handleDeleteConfirmation = () => {
        Alert.alert(
            strings.deleteTip,
            strings.areYouSure,
            [
                {text: 'Annuleren', style: 'cancel'},
                {
                    text: strings.remove,
                    style: 'destructive',
                    onPress: () => onDeleteNote(item.id)
                }
            ]
        );
    };

    return (
        <View style={[styles.card, isDark ? styles.darkCard : styles.lightCard]}>
            <View style={[styles.mainContent, {padding: layout.padding}]}>
                <TouchableOpacity style={styles.cardContent} onPress={onPress}>
                    <Text style={[styles.hotspotName, isDark ? styles.darkText : styles.lightText, {fontSize: layout.titleSize}]}>
                        🧋 {item.title}
                    </Text>
                    <Text style={[styles.hotspotDescription, isDark ? styles.darkSubText : styles.lightSubText, {fontSize: layout.textSize}]}>
                        {item.description}
                    </Text>

                    {note ? (
                        <View style={[styles.noteContainer, isDark ? styles.darkNote : styles.lightNote]}>
                            <Text style={[styles.noteText, isDark ? styles.darkText : styles.lightText, {fontSize: layout.noteSize}]}>
                                📝 <Text style={{fontWeight: '600'}}>{strings.noteLabel}:</Text> {note}
                            </Text>
                        </View>
                    ) : null}
                </TouchableOpacity>

                <TouchableOpacity style={styles.favoriteButton} onPress={onFavoritePress}>
                    <Text style={[styles.favoriteIcon, {fontSize: layout.titleSize + 8}]}>{isFavorite ? '❤️' : '🤎'}</Text>
                </TouchableOpacity>
            </View>

            <View style={[styles.actionRow, {borderTopColor: isDark ? '#3d3430' : '#E8DDD5'}]}>
                <TouchableOpacity style={[styles.chip, isDark ? styles.darkChip : styles.lightChip]}
                                  onPress={handleEditNote}>
                    <Text style={[styles.chipText, isDark ? styles.darkChipText : styles.lightChipText, {fontSize: layout.chipFont}]}>
                        {note ? `✍️ ${strings.editTip}` : `➕ ${strings.addTip}`}
                    </Text>
                </TouchableOpacity>

                {note ? (
                    <TouchableOpacity style={[styles.chip, styles.dangerChip]} onPress={handleDeleteConfirmation}>
                        <Text style={[styles.dangerChipText, {fontSize: layout.chipFont}]}>🗑️ {strings.remove}</Text>
                    </TouchableOpacity>
                ) : null}

                <TouchableOpacity style={[styles.chip, isDark ? styles.darkChip : styles.lightChip]}
                                  onPress={handleShare}>
                    <Text style={[styles.chipText, isDark ? styles.darkChipText : styles.lightChipText, {fontSize: layout.chipFont}]}>🔗 {strings.share}</Text>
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
    mainContent: {flexDirection: 'row'},
    cardContent: {flex: 1},
    hotspotName: {fontWeight: '700', letterSpacing: -0.3},
    lightText: {color: '#4A3E3D'},
    darkText: {color: '#F7F1EC'},
    lightSubText: {color: '#8A766F', marginTop: 6, lineHeight: 18},
    darkSubText: {color: '#C4B4AE', marginTop: 6, lineHeight: 18},
    favoriteButton: {justifyContent: 'center', alignItems: 'center', paddingLeft: 16},
    favoriteIcon: {fontWeight: '700'},
    noteContainer: {marginTop: 12, padding: 12, borderRadius: 12},
    lightNote: {backgroundColor: '#FDFBF9', borderLeftWidth: 3, borderLeftColor: '#B87D4B'},
    darkNote: {backgroundColor: '#2c2523', borderLeftWidth: 3, borderLeftColor: '#E5C1A3'},
    noteText: {fontStyle: 'italic'},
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
    chipText: {fontWeight: '600'},
    lightChipText: {color: '#B87D4B'},
    darkChipText: {color: '#E5C1A3'},
    dangerChip: {backgroundColor: '#FFEBEA'},
    dangerChipText: {color: '#FF3B30', fontWeight: '600'}
});