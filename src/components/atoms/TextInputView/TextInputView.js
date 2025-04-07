import { View, Text } from 'react-native'
import React from 'react'
import { TextInput } from 'react-native-paper'
import { useTheme } from '@/theme';

const TextInputView = ({ heading, headingStyle, style, ...props }) => {
    const { fonts, layout, colors, backgrounds, components, gutters } = useTheme();

    return (
        <View>
            <Text style={[fonts.size_4, fonts.gray800, gutters.paddingLeft_1, gutters.marginTop_4, headingStyle]}>{heading}</Text>
            <TextInput
                mode='outlined'
                textColor={colors.gray400}
                outlineColor={colors.gray400}
                placeholderTextColor={colors.gray200}
                activeOutlineColor={colors.secondaryText}
                style={[components.input, style]}
                {...props} />
        </View>
    )
}

export default TextInputView