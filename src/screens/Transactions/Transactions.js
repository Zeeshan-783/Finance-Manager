import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { SafeScreen } from '@/components/templates';
import { Header } from '@/components/atoms';
import { useTheme } from '@/theme';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Paths } from '@/navigation/paths';
import { Icon } from 'react-native-paper';
import { WP } from '@/utils';
import BalanceHeader from './BalanceHeader';
import TransactionList from '@/components/Transactions/TransactionList';
import CodeSelector from '@/components/Transactions/CodeSelector';
import { useAccounts } from '@/hooks/accounts/AccountsContext';
import EntryTypePopup from '@/components/atoms/EntryTypePopup/EntryTypePopup';

const Transactions = () => {
    const { addedAccounts } = useAccounts();
    const { backgrounds, layout, gutters, borders, components, colors, fonts } = useTheme();
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const [selectedCode, setSelectedCode] = useState(null);
    const [netBalance, setNetBalance] = useState(0);
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);
    const [availableCodes, setAvailableCodes] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);

   
    useEffect(() => {
        if (isFocused) {
            setRefreshKey(prev => prev + 1);
        }
    }, [isFocused, addedAccounts]);

    const handleBalanceUpdate = (income, expense, balance) => {
        setTotalIncome(income);
        setTotalExpense(expense);
        setNetBalance(balance);
    };

    return (
        <SafeScreen>
            <View style={[layout.flex_1, backgrounds.primary]}>
                <Header label='Transactions' />
                
                <TouchableOpacity 
                    style={[components.topView, components.rowContainer, backgrounds.background, gutters.margin_1, borders.rounded_3]} 
                    onPress={() => navigation.navigate(Paths.AddTransactionAccount, {
                        onGoBack: () => setRefreshKey(prev => prev + 1)
                    })}
                >
                    <Text style={[components.label, gutters.paddingHorizontal_2]}>Setup Transaction Account</Text>
                    <Icon source={"chevron-right"} size={WP(8)} color={colors.primary} />
                </TouchableOpacity>

                <CodeSelector 
                    key={`code-selector-${refreshKey}`}
                    selectedCode={selectedCode} 
                    onSelectCode={setSelectedCode}
                    availableCodes={availableCodes}
                />

                <BalanceHeader 
                    total={netBalance} 
                    income={totalIncome} 
                    expense={totalExpense} 
                />

                <TransactionList 
                    key={`transaction-list-${refreshKey}`}
                    selectedCode={selectedCode} 
                    onBalanceUpdate={handleBalanceUpdate}
                    onCodesUpdate={setAvailableCodes}
                    refreshTrigger={refreshKey}
                />
                  <EntryTypePopup />
            </View>
        </SafeScreen>
    );
};

export default Transactions;