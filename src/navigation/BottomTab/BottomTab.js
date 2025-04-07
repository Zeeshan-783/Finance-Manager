import React from 'react';
import {
    Alert,
    Animated,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { CurvedBottomBar } from 'react-native-curved-bottom-bar';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NavigationContainer } from '@react-navigation/native';
import { WP } from '@/utils';
import { useTheme } from '@/theme';
import { Icon } from 'react-native-paper';
import { Transactions } from '@/screens';
import { useEnteries } from '@/hooks/accounts/EntriesContext';
import EntryTypePopup from '@/components/atoms/EntryTypePopup/EntryTypePopup';
import Budgets from '@/screens/Budgets/Budgets';



export default function BottomTab() {
    const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();
    const { entryTypeModal, openTypeModal } = useEnteries();

    const _renderIcon = (routeName, selectedTab) => {
        let icon = '';

        switch (routeName) {
            case 'Home':
                icon = 'home';
                break;
            case 'Budgets':
                icon = 'cylinder';
                break;
        }

        return (
            <Icon
                source={icon}
                size={routeName === selectedTab ? WP(9) : WP(7)}
                color={routeName === selectedTab ? colors.primary : colors.gray50}
            />
        );
    };

    const renderTabBar = ({ routeName, selectedTab, navigate }) => {
        return (
            <TouchableOpacity
                onPress={() => navigate(routeName)}
                style={[layout.flex_1, components.centre]}>
                {_renderIcon(routeName, selectedTab)}
            </TouchableOpacity>
        );
    };

    return (
        <CurvedBottomBar.Navigator screenOptions={{ headerShown: false }}
            type="UP"
            height={WP(17)}
            circleWidth={WP(17)}
            bgColor={colors.background}
            initialRouteName="Home"
            borderTopLeftRight
            renderCircle={({ selectedTab, navigate }) => (
                <Animated.View style={[components.centre, backgrounds.primary, borders.rounded_10, styles.btnCircleUp]}>
                    <TouchableOpacity
                        style={[layout.flex_1, layout.justifyCenter]}
                        onPress={() => openTypeModal(true)}>
                        <Icon source={'plus'} color={colors.background} size={WP(14)} />
                    </TouchableOpacity>
                </Animated.View>
            )}
            tabBar={renderTabBar}>
            <CurvedBottomBar.Screen
                name="Home"
                position="LEFT"
                component={() => <Transactions />} />
            <CurvedBottomBar.Screen
                name="Budgets"
                component={() => <Budgets />}
                position="RIGHT" />
        </CurvedBottomBar.Navigator>
    );
}

export const styles = StyleSheet.create({
    btnCircleUp: {
        width: WP(17),
        height: WP(17),
        bottom: WP(5),
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        boxShadow: '0px 0px 5px 1px rgba(28, 77, 122, 0.75)',
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        elevation: 1,
    },
    screen2: {
        flex: 1,
        backgroundColor: '#FFEBCD',
    },
});