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
import BankSelector from '@/components/Transactions/BankSelector';  // Import BankSelector
import { useAccounts } from '@/hooks/accounts/AccountsContext';
import EntryTypePopup from '@/components/atoms/EntryTypePopup/EntryTypePopup';

const Transactions = () => {
    const { addedAccounts } = useAccounts();
    const { backgrounds, layout, gutters, borders, components, colors, fonts } = useTheme();
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const [selectedBankName, setSelectedBankName] = useState(null);  // Track selected bank name
    const [netBalance, setNetBalance] = useState(0);
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);
    const [availableBankNames, setAvailableBankNames] = useState([]);  // Track available bank names
    const [refreshKey, setRefreshKey] = useState(0);

    const [combinedTransactions, setCombinedTransactions] = useState([])

    // Update the refresh key when the screen is focused
    useEffect(() => {
        if (isFocused) {
            setRefreshKey(prev => prev + 1);
        }
    }, [isFocused, addedAccounts]);

    // Handle balance update when filtered transactions change
    const handleBalanceUpdate = (income, expense, balance) => {
        setTotalIncome(income);
        setTotalExpense(expense);
        setNetBalance(balance);
    };

    const handleCombinedTransactions = (transactions) => {
        setCombinedTransactions(transactions)
    }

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

                {/* BankSelector for selecting the bank */}
                <BankSelector 
                    selectedBankName={selectedBankName} 
                    onSelectBankName={setSelectedBankName} 
                    availableBankNames={availableBankNames} 
                />

                <BalanceHeader 
                    total={netBalance} 
                    income={totalIncome} 
                    expense={totalExpense} 
                    combinedTransactions={combinedTransactions}
                    availableBankNames={availableBankNames}

                />

                {/* TransactionList filtered by selectedBankName */}
                <TransactionList 
                    selectedBankName={selectedBankName}  // Pass selectedBankName to filter transactions
                    onBalanceUpdate={handleBalanceUpdate}
                    onBankNamesUpdate={setAvailableBankNames}
                    onCombinedTransactions={handleCombinedTransactions}
                    refreshTrigger={refreshKey}
                />
                
                <EntryTypePopup />
            </View>
        </SafeScreen>
    );
};

export default Transactions;
