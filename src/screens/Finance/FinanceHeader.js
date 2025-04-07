import { View, Text, TouchableOpacity, Modal } from 'react-native';
import React, { useState } from 'react';
import { useTheme } from '@/theme';
import { useEnteries } from '@/hooks/accounts/EntriesContext';
import { Icon } from 'react-native-paper';
import { WP } from '@/utils';
import EntryTypePopup from '@/components/atoms/EntryTypePopup/EntryTypePopup';

const FinanceHeader = () => {
    const { fonts, layout, colors, gutters, backgrounds, components, borders } = useTheme();
    const { entryType, setEntryType, openTypeModal } = useEnteries();
    const [isModalVisible, setModalVisible] = useState(false);

    const toggleModal = () => openTypeModal(true);

    const handleSelectType = (type) => {
        setEntryType(type);
        toggleModal();
    };

    return (
        <View style={[gutters.padding_2, gutters.margin_4, gutters.paddingHorizontal_2, components.rowContainer, { height: WP(15) }]}>
            <EntryTypePopup />

            <TouchableOpacity style={[components.rowContainer, layout.itemSelfCentre, { width: WP(90) }]} onPress={toggleModal}>
                <Text style={[components.typeText, fonts.background, gutters.marginLeft_2]}>{entryType}</Text>
                <Icon source={"chevron-right"} size={WP(9)} color={colors.background} />
            </TouchableOpacity>
        </View>
    );
};

export default FinanceHeader;
