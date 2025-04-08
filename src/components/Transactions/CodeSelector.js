import React, { useEffect } from 'react';
import { FlatList, TouchableOpacity, View, Text } from 'react-native';
import { useTheme } from '@/theme';
import { WP } from '@/utils';

const CODE_DISPLAY_NAMES = {
  '3737': 'EasyPaisa',
  '8558': 'JazzCash'
};

const CodeSelector = ({ selectedCode, onSelectCode, availableCodes = [] }) => {
    const { backgrounds, layout, gutters, borders, fonts, colors } = useTheme();

   
    useEffect(() => {
        if (!selectedCode && availableCodes.length > 0) {
            onSelectCode(availableCodes[0]);
        }
    }, [availableCodes, selectedCode]);

    const getDisplayName = (code) => CODE_DISPLAY_NAMES[code] || code;

    const renderItem = ({ item }) => {
        const isSelected = selectedCode === item;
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
                onPress={() => onSelectCode(item)}
            >
                <Text style={[
                    fonts.size_5,
                    {
                        color: isSelected ? colors.primary : colors.text,
                        fontWeight: isSelected ? 'bold' : 'normal',
                    }
                ]}>
                    {getDisplayName(item)}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[gutters.marginVertical_2]}>
            <FlatList
                data={availableCodes}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item}
                renderItem={renderItem}
                contentContainerStyle={[gutters.paddingHorizontal_2]}
            />
        </View>
    );
};

export default CodeSelector;
