import React from 'react';
import { FlatList, TouchableOpacity, View, Text } from 'react-native';
import { useTheme } from '@/theme';
import { WP } from '@/utils';

const BankSelector = ({ selectedBankName, onSelectBankName, availableBankNames = [] }) => {
    const { backgrounds, layout, gutters, borders, fonts, colors } = useTheme();

    const renderItem = ({ item }) => {
        const isSelected = selectedBankName === item;
        return (
            <TouchableOpacity
                style={[
                    gutters.marginRight_2,
                    gutters.paddingHorizontal_3,
                    gutters.paddingVertical_1,
                    borders.rounded_2,
                    {
                        backgroundColor: isSelected ? colors.background : colors.primary,
                        borderColor: isSelected ? colors.background : colors.background,
                        borderWidth: 1,
                    },
                ]}
                onPress={() => onSelectBankName(item)}
            >
                <Text style={[
                    fonts.size_5,
                    {
                        color: isSelected ? colors.primary : colors.text,
                        fontWeight: isSelected ? 'bold' : 'normal',
                    }
                ]}>
                    {item}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[gutters.marginVertical_2]}>
            <FlatList
                data={availableBankNames}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item}
                renderItem={renderItem}
                contentContainerStyle={[gutters.paddingHorizontal_2]}
            />
        </View>
    );
};

export default BankSelector;