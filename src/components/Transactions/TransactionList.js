import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { NativeModules } from 'react-native';
import { useTheme } from '@/theme';
import AwesomeIcon from 'react-native-vector-icons/FontAwesome';
import { Paths } from '@/navigation/paths';
import { useNavigation } from '@react-navigation/native';
import { HP, WP } from '@/utils';
import { useAccounts } from '@/hooks/accounts/AccountsContext';
// import { fetchEntries } from '@/storage/database/FinanceRepository'; 
import { fetchEntries , deleteEntry } from '@/storage/database/FinanceEntries';
import { Alert } from 'react-native';

const { SmsReader } = NativeModules;

const TransactionList = ({ selectedCode, onBalanceUpdate, onCodesUpdate, refreshTrigger }) => {
    const { components, layout, fonts, colors, gutters, borders, backgrounds } = useTheme();
    const navigation = useNavigation();
    const { addedAccounts } = useAccounts();
    const [messages, setMessages] = useState([]);
    const [dbTransactions, setDbTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [availableCodes, setAvailableCodes] = useState([]);

    useEffect(() => {
        fetchDbTransactions();
        readSmsInbox();
    }, [refreshTrigger]);

    useEffect(() => {
        if (messages.length > 0 || dbTransactions.length > 0) {
            filterTransactions();
            extractTransactionCodes();
        }
    }, [selectedCode, messages, dbTransactions]);

    useEffect(() => {
        const { totalIncome, totalExpense, netBalance } = calculateNetBalance(filteredTransactions);
        onBalanceUpdate(totalIncome, totalExpense, netBalance);
    }, [filteredTransactions]);

    const fetchDbTransactions = async () => {
        try {
            const transactions = await fetchEntries(); // Use fetchEntries instead of getTransactions
            setDbTransactions(transactions || []);
        } catch (error) {
            console.error('Error fetching DB transactions:', error);
            setDbTransactions([]);
        }
    };
    const handleDeleteTransaction = async (id) => {
        try {
            await deleteEntry(id);
            // Refresh transactions after deletion
            await fetchDbTransactions();
            // Re-filter to update the UI
            filterByCode(selectedCode || availableCodes[0]);
        } catch (error) {
            console.error('Error deleting transaction:', error);
            Alert.alert('Error', 'Failed to delete transaction');
        }
    };
    const readSmsInbox = async () => {
        try {
            const allMessages = await SmsReader.readInbox();
            setMessages(Array.isArray(allMessages) ? allMessages : []);
        } catch (error) {
            console.error('Error reading SMS inbox:', error);
            setMessages([]);
        }
    };

    const extractTransactionCodes = () => {
        const bankPatterns = addedAccounts.flatMap(acc => 
            Array.isArray(acc.parsingRule) ? acc.parsingRule : []
        );

        const validSms = messages.filter(msg => 
            bankPatterns.some(pattern => {
                try {
                    const regex = convertParsingRuleToRegex(pattern);
                    return regex.test(msg.body);
                } catch {
                    return false;
                }
            })
        );

        const smsCodes = [...new Set(validSms.map(msg => msg.address))].filter(Boolean);
        const dbCodes = [...new Set(dbTransactions.map(txn => txn.bankCode))].filter(Boolean); // Changed from addressCode to bankCode
        const allCodes = [...new Set([...smsCodes, ...dbCodes])];

        setAvailableCodes(allCodes);
        onCodesUpdate(allCodes);

        if (!selectedCode && allCodes.length > 0) {
            filterByCode(allCodes[0]);
        }
    };

    const filterTransactions = () => {
        if (selectedCode) {
            filterByCode(selectedCode);
        } else if (availableCodes.length > 0) {
            filterByCode(availableCodes[0]);
        } else {
            setFilteredTransactions([]);
        }
    };

    const filterByCode = (code) => {
        if (!code) {
            setFilteredTransactions([]);
            return;
        }
    
        // Normalize code for comparison (remove any non-numeric characters)
        const normalizedCode = code.replace(/\D/g, '');
    
        const filteredSms = messages
            .filter(msg => {
                // Normalize the message address for comparison
                const msgCode = msg.address?.replace(/\D/g, '');
                return msgCode === normalizedCode;
            })
            .map(sms => ({
                ...sms,
                id: null,
                source: 'sms',
                code: sms.address,
                date: new Date(parseInt(sms.date))
            }));
    
        const filteredDb = dbTransactions.filter(txn => {
            const txnCode = txn.bankCode?.replace(/\D/g, '');
            return txnCode === normalizedCode;
        });
    
        const combined = [...filteredSms, ...filteredDb];
        setFilteredTransactions(combined);
    };

    const convertParsingRuleToRegex = (parsingRule) => {
        const escaped = parsingRule.replace(/[-[\]/{}()*+?.\\^$|]/g, '\\$&');
        const regexPattern = escaped.replace(/\\\{.*?\\\}/g, '(.*)');
        return new RegExp(regexPattern);
    };

    const calculateNetBalance = (transactions) => {
        let totalIncome = 0;
        let totalExpense = 0;

        if (!Array.isArray(transactions)) {
            return { totalIncome, totalExpense, netBalance: 0 };
        }

        transactions.forEach((txn) => {
            const { amount, type } = extractTransactionDetails(txn);
            if (amount) {
                const numericAmount = parseFloat(amount);
                if (type === 'credit') {
                    totalExpense += numericAmount;
                } else if (type === 'debit') {
                    totalIncome += numericAmount;
                }
            }
        });

        return { totalIncome, totalExpense, netBalance: totalIncome - totalExpense };
    };

    const extractTransactionDetails = (txn) => {
        // First check if it's a database transaction with our new structure
        if (txn.type && txn.amount) {
            return {
                amount: txn.amount,
                type: txn.type.toLowerCase() === 'income' ? 'debit' : 'credit', // Adjust based on your type values
                dateOnly: formatDateFromTimestamp(txn.date),
                timeOnly: formatTimeFromTimestamp(txn.date),
                bankName: txn.bankName,
                bankCode: txn.bankCode
            };
        }

        // Otherwise, try to parse from SMS
        const bank = addedAccounts.find(acc => 
            acc.parsingRule?.some(rule => {
                try {
                    const regex = convertParsingRuleToRegex(rule);
                    return regex.test(txn.body);
                } catch {
                    return false;
                }
            })
        );

        if (!bank) return { amount: null, type: null };

        for (const rule of bank.parsingRule || []) {
            try {
                const safeRule = rule.replace(/[\(\)]/g, '');
                const ruleRegexStr = safeRule
                    .replace(/\{amount\}/g, '(?<amount>[\\d,]+(?:\\.\\d{1,2})?)')
                    .replace('{type}', '(?<type>\\b(?:received|sent|debit|credit)\\b)')
                    .replace(/\{date\}/g, '(?<parsedDate>[^\\n]+)')
                    .replace(/\{\w+\}/g, '.*?');

                const regex = new RegExp(ruleRegexStr, 'i');
                const match = txn.body.match(regex);

                if (match?.groups) {
                    const amount = match.groups.amount?.replace(/,/g, '') || null;
                    const type = match.groups.type?.toLowerCase();
                    return {
                        amount,
                        type: (type === 'received' || type === 'debitted') ? 'debit' : 'credit',
                        dateOnly: formatDateFromTimestamp(txn.date),
                        timeOnly: formatTimeFromTimestamp(txn.date)
                    };
                }
            } catch (error) {
                console.error("Regex Error:", error.message);
            }
        }
        return { amount: null, type: null };
    };

    const formatDateFromTimestamp = (timestamp) => {
        if (!timestamp) return null;
        const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const formatTimeFromTimestamp = (timestamp) => {
        if (!timestamp) return null;
        const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        return `${hours}:${minutes} ${ampm}`;
    };

    const groupByDate = (transactions) => {
        const grouped = {};
        if (!Array.isArray(transactions)) return grouped;

        transactions.forEach((txn) => {
            const { dateOnly } = extractTransactionDetails(txn);
            if (dateOnly) {
                if (!grouped[dateOnly]) grouped[dateOnly] = [];
                grouped[dateOnly].push(txn);
            }
        });

        return grouped;
    };

    const renderGroupedTransactions = () => {
        const groupedData = groupByDate(filteredTransactions);
        const sortedDates = Object.keys(groupedData).sort((a, b) => {
            if (a === 'null') return 1;
            if (b === 'null') return -1;
            const [dayA, monthA, yearA] = a.split('-');
            const [dayB, monthB, yearB] = b.split('-');
            return new Date(`${yearB}-${monthB}-${dayB}`) - new Date(`${yearA}-${monthA}-${dayA}`);
        });
    
        return sortedDates.map((date) => {
            const transactions = groupedData[date];
            const hasDbTransaction = transactions.some(txn => txn.id !== undefined && txn.id !== null);
            
            return (
                <View key={date} style={[components.messageContainer, gutters.marginBottom_2]}>
                    <View style={[layout.row, layout.justifyBetween, layout.itemsCenter, gutters.marginBottom_1]}>
                        <Text style={[fonts.size_5, fonts.bold]}>
                            {date}
                        </Text>
                        {hasDbTransaction && (
                        <TouchableOpacity 
                            onPress={() => {
                                const dbTxn = transactions.find(txn => txn.id);
                                if (dbTxn) {
                                    Alert.alert(
                                        "Delete Transaction",
                                        "Are you sure you want to delete this transaction?",
                                        [
                                            {
                                                text: "Cancel",
                                                style: "cancel"
                                            },
                                            { 
                                                text: "Delete", 
                                                onPress: () => handleDeleteTransaction(dbTxn.id),
                                                style: "destructive"
                                            }
                                        ]
                                    );
                                }
                            }}
                        >
                            <AwesomeIcon name="trash" size={WP(6)} color={colors.error} />
                        </TouchableOpacity>
                    )}
                    </View>
    
                    <View style={[components.rowContainer]}>
                        <Text style={[layout.flex_1, fonts.bold]}>Income</Text>
                        <Text style={[layout.flex_1, fonts.bold, fonts.alignCenter]}>Time</Text>
                        <Text style={[layout.flex_1, fonts.bold, fonts.alignRight]}>Expense</Text>
                    </View>
    
                    {transactions.map((txn, index) => {
                        const { amount, type, timeOnly, bankName } = extractTransactionDetails(txn);
                        return (
                            <View key={index} style={[components.rowContainer, gutters.paddingVertical_1]}>
                                <Text style={[layout.flex_1, type === 'debit' ? fonts.success : fonts.warning]}>
                                    {type === 'debit' ? `PKR ${amount}` : '-'}
                                </Text>
                                <Text style={[layout.flex_1, fonts.alignCenter]}>
                                    {timeOnly || '-'}
                                </Text>
                                <Text style={[layout.flex_1, fonts.alignRight, type === 'credit' ? fonts.error : fonts.warning]}>
                                    {type === 'credit' ? `PKR ${amount}` : '-'}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            );
        });
    };

    return (
        <View style={[layout.flex_1]}>
            {filteredTransactions.length > 0 ? (
                <ScrollView contentContainerStyle={[gutters.padding_2]}>
                    {renderGroupedTransactions()}
                </ScrollView>
            ) : (
                <View style={[layout.flex_1, layout.center]}>
                    <Text style={[fonts.alignCenter]}>No transactions found</Text>
                </View>
            )}
        </View>
    );
};

export default TransactionList;