import { View, Text, TouchableOpacity, Modal, NativeModules, ScrollView } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import { SafeScreen } from '@/components/templates'
import { useTheme } from '@/theme';
import { AddAccount, Header } from '@/components/atoms';
import { Icon, TextInput } from 'react-native-paper';
import { WP } from '@/utils';
import { addParsingRule, createBankInfoTable, deleteParsingRule, getAccountInfo, updateParsingRule, } from '@/storage/database/AccountInfo';
import { FlatList } from 'react-native-gesture-handler';
import { useAccounts } from '@/hooks/accounts/AccountsContext';
import RuleParsingPopup from './RuleParsingPopup';
import { useNavigation } from '@react-navigation/native';

const AddTransactionAccount = () => {
    const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();
    const { addedAccounts, loadAccounts } = useAccounts();
    const { SmsReader } = NativeModules;
    const navigation = useNavigation();
    const [showAccountAdd, setShowAccountAdd] = useState(false);
    const [accounts, setAccounts] = useState({});
    const [parsingModalVisible, setParsingModalVisible] = useState(false);
    const [selectedBank, setSelectedBank] = useState(null);
    const [messages, setMessages] = useState([]);
    const [editingRule, setEditingRule] = useState(null);
    const [editingRuleIndex, setEditingRuleIndex] = useState(null);
    const [expandedAccounts, setExpandedAccounts] = useState({});

    const toggleExpand = (bankCode) => {
        setExpandedAccounts((prev) => ({
            ...prev,
            [bankCode]: !prev[bankCode],
        }));
    };

    const openParsingRuleModal = (bank, rule = null, index = null, smsBody = '') => {
        setSelectedBank(bank);
        setEditingRule(rule ? rule : smsBody);
        setEditingRuleIndex(index);
        setParsingModalVisible(true);
    };

    const saveParsingRule = () => {
        if (editingRule.trim() === '' || !selectedBank) return;

        if (editingRuleIndex !== null) {
            updateParsingRule(selectedBank.id, editingRuleIndex, editingRule)
                .then(() => {
                    console.log('Parsing rule updated');
                    resetParsingModal();
                    loadAccounts();
                })
                .catch(err => console.log('Error updating rule', err));
        } else {
            console.log(selectedBank, "  Rule  ", editingRule);

            addParsingRule(selectedBank.id, editingRule)
                .then(() => {
                    console.log('Parsing rule added');
                    resetParsingModal();
                    loadAccounts();
                })
                .catch(err => console.log('Error adding rule', err));
        }
    };

    const handleDeleteRule = useCallback(() => {
        deleteParsingRule(selectedBank.id, editingRuleIndex)
            .then(() => {
                loadAccounts()
                resetParsingModal();
            })
            .catch(err => console.log('Error deleting rule', err));
    }, [editingRuleIndex]);


    const resetParsingModal = () => {
        setEditingRule('');
        setEditingRuleIndex(null);
        setParsingModalVisible(false);
    };


    useEffect(() => {
        createBankInfoTable()
        readSmsInbox();
    }, [parsingModalVisible])

    const convertParsingRuleToRegex = (parsingRule) => {
        const escaped = parsingRule.replace(/[-[\]/{}()*+?.\\^$|]/g, '\\$&');
        const regexPattern = escaped.replace(/\\\{.*?\\\}/g, '(.*)');
        return new RegExp(regexPattern);
    };

    const filterMessagesByRule = (messages, parsingRule) => {
        const regex = convertParsingRuleToRegex(parsingRule);
        return messages.filter(msg => regex.test(msg.body));
    };

    const readSmsInbox = async () => {
        try {
            const messages = await SmsReader.readInbox();
            setMessages(messages);
            return messages;
        } catch (error) {
            console.error('Error reading SMS inbox:', error);
            return [];
        }
    };

    const filterInbox = async () => {
        if (!selectedBank || editingRule.trim('') === '') return;
        try {
            const messages = await SmsReader.readInbox();
            const filteredMessages = filterMessagesByRule(messages, editingRule);
            console.log("Rule: ", filteredMessages[0]?.address, "==", selectedBank.bankCode);
            if (filteredMessages[0]?.address === selectedBank.bankCode) {
                setMessages(filteredMessages);
            } else {
                setMessages([]);
            }
            return filteredMessages;
        } catch (error) {
            console.error('Error reading SMS inbox:', error);
            return [];
        }
    };

    const renderAccounts = (item) => {
        const rules = Array.isArray(item.parsingRule) ? item.parsingRule : [];
        const bankMessages = messages.filter(msg => msg.address === item.bankCode);

        const matchedMessages = bankMessages.filter(msg =>
            rules.some(rule => {
                const regex = convertParsingRuleToRegex(rule);
                return regex.test(msg.body);
            })
        );
        const unmatchedMessages = bankMessages.filter(msg => !matchedMessages.includes(msg));
        const cleanUnmatchedMessages = unmatchedMessages.filter(msg => !msg.body.includes("OTP"));

        const isExpanded = expandedAccounts[item.bankCode] || false;

        return (
            <View style={[components.accountContainer]}>
                <View style={[components.rowContainer, layout.itemSelfCentre, { width: WP(88) }]}>
                    <Text style={[fonts.size_6, fonts.secondaryText, gutters.paddingLeft_2]}>
                        {item.bankName}
                    </Text>
                    <Text style={[fonts.size_5, fonts.secondaryText, gutters.paddingRight_4]}>
                        Balance
                    </Text>
                </View>
                <View style={[components.rowContainer, gutters.paddingHorizontal_2, layout.itemSelfCentre, { width: WP(88) }]}>
                    <Text style={[fonts.size_4, fonts.secondaryText]}>{item.bankCode}</Text>
                    <Text style={[fonts.size_4, fonts.success]}>{item.bankBalance}</Text>
                </View>

                {rules.length > 0 && (
                    <Text style={[fonts.size_5, fonts.secondaryText, gutters.paddingLeft_2]}>Rules:</Text>
                )}
                {rules.length > 0 ? (
                    rules.map((rule, index) => (
                        <TouchableOpacity key={index} onPress={() => openParsingRuleModal(item, rule, index)}>
                            <Text selectable style={[fonts.text, gutters.margin_1, gutters.marginHorizontal_2]}>
                                {rule}
                            </Text>
                        </TouchableOpacity>
                    ))
                ) : (
                    <Text style={[fonts.error, gutters.margin_1, gutters.paddingHorizontal_2]}>No Rule Added</Text>
                )}

                {cleanUnmatchedMessages.length > 0 && (
                    <TouchableOpacity
                        style={[components.rowContainer, layout.itemSelfCentre, gutters.paddingHorizontal_1, { width: WP(90) }]}
                        onPress={() => toggleExpand(item.bankCode)}>
                        <Text style={[fonts.size_5, fonts.secondaryText,]}>
                            Add rules for Transactions
                        </Text>
                        <Icon
                            source={isExpanded ? "chevron-up" : "chevron-down"}
                            size={WP(7)}
                            color={colors.background} />
                    </TouchableOpacity>
                )}

                {isExpanded && cleanUnmatchedMessages.length > 0 && (
                    cleanUnmatchedMessages.map((sms, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => openParsingRuleModal(item, null, null, sms.body)}
                            style={[components.messageContainer, { width: WP(88) }]}
                        >
                            <Text style={[fonts.italic, fonts.gray400, { fontSize: WP(3.5) }]}>{sms.body}</Text>
                        </TouchableOpacity>
                    ))
                )}
            </View>
        );
    };

    return (
        <SafeScreen>
            <Header
                label='Accounts'
                showBack={true}
                onBackPress={() => navigation.goBack()}
                showAdd={true}
                onAddPress={() => setShowAccountAdd(true)} />
            <View style={[layout.flex_1, backgrounds.primary]}>
                {addedAccounts.length > 0 ? (
                    <FlatList
                        data={addedAccounts}
                        renderItem={({ item }) => renderAccounts(item)} />
                ) : (
                    <View style={[components.centre, layout.flex_1]}>
                        <Text style={[fonts.alignCenter]}>No Accounts Added</Text>
                    </View>
                )}
                <AddAccount visible={showAccountAdd} onClose={() => setShowAccountAdd(false)} />
            </View>

            <RuleParsingPopup
                visible={parsingModalVisible}
                onClose={() => setParsingModalVisible(false)}
                heading={`Add Parsing Rule for ${selectedBank?.bankName}:`}
                value={editingRule}
                onChangeText={setEditingRule}
                onCancel={() => {
                    setParsingModalVisible(false)
                    setEditingRule('')
                    setMessages([])
                }}
                ruleIndex={editingRuleIndex}
                onSave={saveParsingRule}
                onParse={filterInbox}
                onDelete={handleDeleteRule}
                bank={selectedBank}
                messages={messages} />
        </SafeScreen>
    )
}

export default AddTransactionAccount