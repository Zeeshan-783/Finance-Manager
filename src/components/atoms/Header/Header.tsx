import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { Icon } from 'react-native-paper'
import { WP } from '@/utils'
import { useTheme } from '@/theme'

interface HeaderProps {
    label: string;
    onAddPress?: () => void;
    showAdd: Boolean;
    onBackPress?: () => void;
    showBack: Boolean;
}

const Header: React.FC<HeaderProps> = ({ label, showAdd = false, showBack = false, onBackPress, onAddPress }) => {
    const { fonts, layout, colors, gutters, backgrounds, components } = useTheme();
    return (
        <View style={[components.header, components.rowContainer, backgrounds.background]}>
            <View style={[layout.row, components.centre]}>
                {showBack && (
                    <TouchableOpacity onPress={onBackPress}>
                        <Icon source="chevron-left" size={WP(10)} color={colors.primary} />
                    </TouchableOpacity>)}
                <Text style={[fonts.size_6, fonts.primary, gutters.paddingHorizontal_2]}>{label}</Text>
            </View>
            {showAdd && (
                <TouchableOpacity onPress={onAddPress} style={[gutters.marginHorizontal_2]}>
                    <Icon source={'plus-circle'} size={WP(6)} color={colors.primary} />
                </TouchableOpacity>)}
        </View>
    )
}

export default Header