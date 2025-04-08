import React from 'react';
import { FlatList, TouchableOpacity, View ,Text} from 'react-native';
import { useTheme } from '@/theme';
import { WP } from '@/utils';

const BankSelector = ({ accounts, selectedBankCode, onSelectBank }) => {
    const { backgrounds, layout, gutters, borders, fonts, colors } = useTheme();

    return (
        <View>
            <FlatList
                data={accounts}
                horizontal
                contentContainerStyle={[layout.itemSelfCentre, gutters.paddingHorizontal_2, gutters.marginVertical_1]}
                renderItem={({ item }) => {
                    const isSelected = selectedBankCode === item.bankCode;
                    return (
                        <TouchableOpacity
                            style={[
                                gutters.margin_1,
                                backgrounds.primary,
                                gutters.padding_2,
                                borders.rounded_1,
                                borders.background,
                                { borderWidth: WP(0.2) },
                                isSelected && backgrounds.background
                            ]}
                            onPress={() => onSelectBank(item.bankCode)}
                        >
                            <Text style={[fonts.size_5, fonts.background, isSelected && fonts.primary]}>
                                {item?.bankName}
                            </Text>
                        </TouchableOpacity>
                    );
                }}
            />
        </View>
    );
};

export default BankSelector;