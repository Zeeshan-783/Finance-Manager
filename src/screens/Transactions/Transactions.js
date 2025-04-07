import React, { useEffect, useRef, useState } from 'react'
import { Text, NativeModules, View, FlatList, TouchableOpacity, ScrollView } from 'react-native'
import { SafeScreen } from '@/components/templates'
import { Header } from '@/components/atoms';
import { transactionKeywords } from '@/utils/helpers/keywords';
import { requestPermissions } from '@/utils/helpers/permission';
import { parseTransactionMessage } from '@/utils/helpers/parseMessage';
import { useTheme } from '@/theme';
import { useNavigation } from '@react-navigation/native';
import { Paths } from '@/navigation/paths';
import { useAccounts } from '@/hooks/accounts/AccountsContext';
import { Icon } from 'react-native-paper';
import { WP } from '@/utils';
import BalanceHeader from './BalanceHeader';
import EntryTypePopup from '@/components/atoms/EntryTypePopup/EntryTypePopup';
import { useEnteries } from '@/hooks/accounts/EntriesContext';
import PagerView from 'react-native-pager-view';

const Transactions = () => {
    const { SmsReader } = NativeModules;
    const { addedAccounts } = useAccounts();
    const { loadEntries, deleteAEntry, entries } = useEnteries();
    const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();
    const navigation = useNavigation();
    const [messages, setMessages] = useState([]);
    const [selectedBankCode, setSelectedBankCode] = useState(addedAccounts[0]?.bankCode);
    const [bankCodeList, setBankCodeList] = useState([]);
    const [filteredMessages, setFilteredMessages] = useState([]);
    const [netBalance, setNetBalance] = useState(0);
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);
    const [netEntryBalance, setNetEntryBalance] = useState(0);
    const [totalEntryIncome, setTotalEntryIncome] = useState(0);
    const [totalEntryExpense, setTotalEntryExpense] = useState(0);

    const pagerRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(0);
    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        pagerRef.current.setPage(pageNumber);
    };

    useEffect(() => {
        const { totalIncome, totalExpense, netBalance } = calculateNetBalance(filteredMessages);
        setTotalIncome(totalIncome);
        setTotalExpense(totalExpense);
        setNetBalance(netBalance);
    }, [filteredMessages]);

    useEffect(() => {
        const { totalIncome, totalExpense, netBalance } = calculateEntriesBalance(entries);
        setTotalEntryIncome(totalIncome);
        setTotalEntryExpense(totalExpense);
        setNetEntryBalance(netBalance);
    }, [entries]);

    // useEffect(() => {
    //     readSmsInbox();

    // }, [selectedBankCode, addedAccounts]);

    useEffect(() => {
        if (selectedBankCode) {
            const bank = addedAccounts.find(acc => acc.bankCode === selectedBankCode);
            if (bank) {
                const rules = Array.isArray(bank.parsingRule) ? bank.parsingRule : [];
                const matchedMessages = [];
                rules.forEach(rule => {
                    const regex = convertParsingRuleToRegex(rule);
                    messages.forEach(msg => {
                        if (regex.test(msg.body)) {
                            matchedMessages.push(msg);
                        }
                    });
                });
                setFilteredMessages(matchedMessages);
            }
        } else {
            setFilteredMessages([]);
        }
    }, [selectedBankCode, messages, addedAccounts]);

    useEffect(() => {
        if (addedAccounts.length > 0) {
            setSelectedBankCode(prev => prev || addedAccounts[0]?.bankCode);
        }
        readSmsInbox();
    }, [addedAccounts]);

    // useEffect(() => {
    //     console.log("Added Entries: ", entries);
    // }, [entries]);

    const calculateNetBalance = (smsList) => {
        let totalIncome = 0;
        let totalExpense = 0;

        if (!Array.isArray(smsList)) return { totalIncome, totalExpense, netBalance: 0 };

        smsList.forEach((sms) => {
            const { amount, type } = extractTransactionDetails(sms);
            if (amount) {
                const numericAmount = parseFloat(amount);
                if (type === 'credit') {
                    totalExpense += numericAmount;
                } else if (type === 'debit') {
                    totalIncome += numericAmount;
                }
            }
        });

        const netBalance = totalIncome - totalExpense;
        return { totalIncome, totalExpense, netBalance };
    };

    const calculateEntriesBalance = (list) => {
        let totalIncome = 0;
        let totalExpense = 0;

        if (!Array.isArray(list)) return { totalIncome, totalExpense, netBalance: 0 };

        list.forEach((entry) => {
            if (entry.amount) {
                const numericAmount = parseFloat(entry.amount);
                if (entry.type === 'Expense') {
                    totalExpense += numericAmount;
                } else if (entry.type === 'Income') {
                    totalIncome += numericAmount;
                }
            }
        });

        const netBalance = totalIncome - totalExpense;
        return { totalIncome, totalExpense, netBalance };
    };

    const formatDate = (dateStr) => {
        const monthMap = {
            Jan: '01', Feb: '02', Mar: '03', Apr: '04',
            May: '05', Jun: '06', Jul: '07', Aug: '08',
            Sep: '09', Oct: '10', Nov: '11', Dec: '12'
        };

        const parts = dateStr.split('-');
        if (isNaN(parts[1])) {
            const [day, monthStr, year] = parts;
            const monthNum = monthMap[monthStr];
            return ` ${day.padStart(2, '0')}-${monthNum}-${year}`;
        } else {
            const [day, month, year] = parts;
            return ` ${day.padStart(2, '0')}-${month.padStart(2, '0')}-${year}`;
        }
    };

    const dateFormatter = (date) => {
        if (!date) return "";
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const extractTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    };

    const readSmsInbox = async () => {
        try {
            const allMessages = await SmsReader.readInbox();
            setMessages(allMessages);
        } catch (error) {
            console.error('Error reading SMS inbox:', error);
        }
    };

    const filterMessagesByRule = (messages, parsingRule) => {
        const regex = convertParsingRuleToRegex(parsingRule);
        return messages.filter(msg => regex.test(msg.body));
    };

    const convertParsingRuleToRegex = (parsingRule) => {
        const escaped = parsingRule.replace(/[-[\]/{}()*+?.\\^$|]/g, '\\$&');
        const regexPattern = escaped.replace(/\\\{.*?\\\}/g, '(.*)');
        return new RegExp(regexPattern);
    };

    const extractTransactionDetails = (sms) => {
        const bank = addedAccounts.find(acc => acc.bankCode === selectedBankCode);
        if (!bank) return { amount: null, type: null, parsedDate: null, dateOnly: null, timeOnly: null };

        const rules = Array.isArray(bank.parsingRule) ? bank.parsingRule : [];
        for (const rule of rules) {
            const ruleRegexStr = rule
                .replace('{amount}', '(?<amount>[\\d,]+(?:\\.\\d{1,2})?)')
                .replace('{type}', '(?<type>\\w+)')
                .replace('{date}', '(?<parsedDate>[^.]+)')
                .replace(/{\w+}/g, '.*?');
            const regex = new RegExp(ruleRegexStr, 'i');
            const match = sms.body.match(regex);
            if (match?.groups) {
                const amount = match.groups.amount?.replace(/,/g, '') || null;
                const type = match.groups.type?.toLowerCase();
                const parsedDate = match.groups.parsedDate?.trim() || null;
                const [dateOnly, timeOnly] = parsedDate?.split(' ') || [null, null];
                console.log("Type: ", type);

                return {
                    amount,
                    type: (type === 'received' || type === 'debitted') ? 'debit' : 'credit',
                    parsedDate,
                    dateOnly,
                    timeOnly
                };
            }
        }
        return { amount: null, type: null, parsedDate: null, dateOnly: null, timeOnly: null };
    };

    const groupByDate = (smsList) => {
        const grouped = {};
        if (!Array.isArray(smsList)) return grouped;
        smsList.forEach((sms) => {
            const { amount, type, parsedDate, dateOnly, timeOnly } = extractTransactionDetails(sms);
            if (amount) {
                if (!grouped[dateOnly]) grouped[dateOnly] = [];
                grouped[dateOnly].push({
                    amount,
                    type,
                    time: timeOnly || '',
                    smsDate: sms.date,
                    smsBody: sms.body,
                    address: sms.address
                });
            }
        });
        return grouped;
    };

    const formatSmsDate = (smsTimestamp) => {
        const dateObj = new Date(Number(smsTimestamp));
        const day = String(dateObj.getDate()).padStart(2, '0');
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const year = dateObj.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const renderTransactionsSorted = (smsList) => {
        if (!Array.isArray(smsList) || smsList.length === 0) return null;

        // Extract transactions without grouping
        const transactions = smsList.map((sms) => {
            const { amount, type, parsedDate, dateOnly, timeOnly } = extractTransactionDetails(sms);
            if (amount) {
                return {
                    amount,
                    type,
                    time: timeOnly || '',
                    smsDate: sms.date,  // Used for sorting
                    formattedDate: dateOnly || formatSmsDate(sms.date),
                    smsBody: sms.body,
                    address: sms.address
                };
            }
            return null;
        }).filter(Boolean); 

        transactions.sort((a, b) => b.smsDate - a.smsDate);
        console.log(transactions);

        return (
            <FlatList
                data={transactions}
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={[gutters.paddingBottom_80]}
                renderItem={({ item }) => (
                    <View key={item.smsDate} style={[components.messageContainer]}>
                        <Text style={[fonts.size_5, fonts.secondaryText, gutters.marginBottom_1, fonts.bold]}>
                            {item.formattedDate}
                        </Text>
                        <View style={[components.rowContainer, layout.itemSelfCentre, { width: WP(80), }]}>
                            <Text style={[layout.flex_1, fonts.bold]}>{item.type === 'debit' ? "Income" : "Expense"}</Text>
                            <Text style={[layout.flex_1, fonts.bold, fonts.alignRight]}>Time</Text>
                        </View>
                        <View style={[components.rowContainer, layout.itemSelfCentre, { width: WP(80), }]}>
                            <Text style={[layout.flex_1, item.type === 'debit' ? fonts.success : fonts.error]}>
                                {item.type === 'debit' ? `PKR ${item.amount} ` : `PKR ${item.amount} `}
                            </Text>
                            <Text style={[layout.flex_1, fonts.alignRight]}>{item.time || '-'}</Text>
                        </View>

                    </View>
                )}
            />
        );
    };

    return (
        <SafeScreen>
            <View style={[layout.flex_1, backgrounds.primary]}>
                <Header label='Transaction' />
                <View style={[components.rowContainer, components.pagerViewButton]}>
                    <TouchableOpacity style={[components.pageButton, components.centre,
                    { borderBottomWidth: currentPage === 0 ? 2 : 1, borderBottomColor: currentPage === 0 ? colors.background : colors.background, }]}
                        onPress={() => handlePageChange(0)}>
                        <Text style={[fonts.size_5, fonts.secondaryText, fonts.alignCenter]}>Entries</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[components.pageButton,
                    { borderBottomWidth: currentPage === 1 ? 2 : 1, borderBottomColor: currentPage === 1 ? colors.background : colors.background, }]}
                        onPress={() => handlePageChange(1)}>
                        <Text style={[fonts.size_5, fonts.secondaryText, fonts.alignCenter]}>Messages</Text>
                    </TouchableOpacity>
                </View>
                <PagerView
                    style={[layout.flex_1]}
                    initialPage={0}
                    onPageSelected={(e) => handlePageChange(e.nativeEvent.position)}
                    ref={pagerRef}>
                    <View key="1" style={[layout.flex_1, backgrounds.primaryBackground]}>
                        <View style={[gutters.marginVertical_2]}>
                            <BalanceHeader total={netEntryBalance} income={totalEntryIncome} expense={totalEntryExpense} />
                        </View>

                        {entries.length > 0 ? (
                            <FlatList
                                data={entries}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={[gutters.paddingBottom_20]}
                                showsVerticalScrollIndicator={false}
                                renderItem={({ item }) => (
                                    <View style={[components.messageContainer]}>
                                        <View style={[components.rowContainer, layout.itemSelfCentre, gutters.paddingHorizontal_2, { width: WP(90), }]}>

                                            <Text style={[fonts.size_5, fonts.secondaryText, gutters.marginBottom_1, fonts.bold]}>
                                                {dateFormatter(item.date)}
                                            </Text>
                                            <TouchableOpacity onPress={() => deleteAEntry(item.id)}>
                                                <Icon source={"delete"} size={WP(7)} color={colors.error} />
                                            </TouchableOpacity>
                                        </View>
                                        <View style={[components.rowContainer, layout.itemSelfCentre, { width: WP(80), }]}>
                                            <Text style={[layout.flex_1, fonts.bold]}>{item.type === 'Income' ? "Income" : "Expense"}</Text>
                                            <Text style={[layout.flex_1, fonts.bold, fonts.alignCenter]}>Category</Text>
                                            <Text style={[layout.flex_1, fonts.bold, fonts.alignRight]}>Time</Text>
                                        </View>

                                        <View style={[components.rowContainer, layout.itemSelfCentre, { width: WP(80), }]}>
                                            <Text style={[layout.flex_1, item.type === 'Income' ? fonts.success : fonts.error]}>
                                                {item.type === 'Income' ? `PKR ${item.amount} ` : `PKR ${item.amount} `}
                                            </Text>
                                            <Text style={[layout.flex_1, fonts.alignCenter]}>{item.category}</Text>
                                            <Text style={[layout.flex_1, fonts.alignRight]}>{extractTime(item.date) || '-'}</Text>
                                        </View>
                                    </View>
                                )} />
                        ) : (
                            <View style={[components.centre, layout.flex_1]}>
                                <Text style={[fonts.alignCenter]}>No Transaction</Text>
                                <Text style={[fonts.alignCenter]}>Setup Bank Account to view transactions</Text>
                            </View>
                        )}
                    </View>

                    <View key="2" style={[layout.flex_1, backgrounds.primaryBackground]}>
                        <TouchableOpacity style={[components.topView, components.rowContainer, backgrounds.background, gutters.margin_1, borders.rounded_3]} onPress={() => navigation.navigate(Paths.AddTransactionAccount)}>
                            <Text style={[components.label, gutters.paddingHorizontal_2]}>Setup Transaction Account</Text>
                            <Icon source={"chevron-right"} size={WP(8)} color={colors.primary} />
                        </TouchableOpacity>
                        <View>

                            <FlatList
                                data={addedAccounts}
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
                                                isSelected && backgrounds.background]}
                                            onPress={() => setSelectedBankCode(item.bankCode)}>
                                            <Text style={[fonts.size_5, fonts.background, isSelected && fonts.primary]}>
                                                {item?.bankName}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                }} />
                        </View>

                        <BalanceHeader total={netBalance} income={totalIncome} expense={totalExpense} />

                        {filteredMessages.length > 0 ? (
                            <View>
                                {renderTransactionsSorted(filteredMessages)}
                            </View>
                        ) : (
                            <View style={[components.centre, layout.flex_1]}>
                                <Text style={[fonts.alignCenter]}>No Transaction</Text>
                                <Text style={[fonts.alignCenter]}>Setup Bank Account to view transactions</Text>
                            </View>
                        )}
                    </View>
                </PagerView>

                <EntryTypePopup />

            </View>
        </SafeScreen>
    )
}

export default Transactions;
