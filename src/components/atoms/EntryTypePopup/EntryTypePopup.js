import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { useEnteries } from '@/hooks/accounts/EntriesContext'
import { useTheme } from '@/theme';
import { WP } from '@/utils';
import { useNavigation } from '@react-navigation/native';
import { Modal, Portal } from 'react-native-paper';

const EntryTypePopup = () => {
    const { fonts, layout, colors, gutters, backgrounds, components, borders } = useTheme();
    const { entryTypeModal, openTypeModal, setEntryType } = useEnteries();
    const navigation = useNavigation()

    const handleType = (type) => {
        navigation.navigate("FinanceScreen");
        setEntryType(type)
        openTypeModal(false)
    }

    return (
        <Portal>
            <Modal visible={entryTypeModal}
                onDismiss={() => openTypeModal(false)}>
                <View style={[components.modalBackground]}>
                    <View style={[layout.absolute, components.rowContainer, layout.itemSelfCentre, { top: WP(50) }]}>
                        <TouchableOpacity style={[components.typeButton, backgrounds.success, components.centre, { width: WP(40), }]}
                            onPress={() => handleType("Income")}>
                            <Text style={[components.typeText]}>Income</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[components.typeButton, backgrounds.error, components.centre, { width: WP(40), }]}
                            onPress={() => handleType("Expense")}>
                            <Text style={[components.typeText]}>Expense</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </Portal>
    )
}

export default EntryTypePopup