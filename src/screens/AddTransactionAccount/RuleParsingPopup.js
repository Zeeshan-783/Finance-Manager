import { View, Text, Modal, TouchableOpacity, ScrollView, KeyboardAvoidingView, Keyboard } from 'react-native';
import React, { useEffect, useState } from 'react';
import { TextInput } from 'react-native-paper';
import { WP } from '@/utils';
import { useTheme } from '@/theme';
import { Header, TextInputView } from '@/components/atoms';
import { FlatList } from 'react-native-gesture-handler';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const INITIAL_PLACEHOLDERS = [
    { label: "Currency", value: "{currency}" },
    { label: "Amount", value: "{amount}" },
    { label: "Account", value: "{account}" },
    { label: "Type", value: "{type}" },
    { label: "Sender Name", value: "{senderName}" },
    { label: "Recipient Name", value: "{recipientName}" },
    { label: "Sender Account", value: "{senderAcc}" },
    { label: "Recipient Account", value: "{recipientAcc}" },
    { label: "Transaction ID", value: "{transactionId}" },
    { label: "Date", value: "{date}" },
    { label: "Time", value: "{time}" },
    { label: "IBAN", value: "{iban}" },
    { label: "Reference", value: "{ref}" },
    { label: "Sender Bank", value: "{senderBank}" },
    { label: "Recipient Bank", value: "{recipientBank}" },
    { label: "Payment Method", value: "{method}" },
    { label: "Service", value: "{service}" },
    { label: "Location", value: "{location}" },
]

const RuleParsingPopup = ({ visible, onClose, heading, onChangeText, value, onCancel, onSave, onDelete, onParse, messages, ruleIndex, bank }) => {
    const { fonts, layout, backgrounds, components, gutters, borders } = useTheme();
    const [selection, setSelection] = useState({ start: 0, end: 0 });
    const [availablePlaceholders, setAvailablePlaceholders] = useState([]);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);

    const insertPlaceholder = (placeholderObj) => {
        if (!value) {
            onChangeText(placeholderObj.value);
        } else {
            const start = selection.start;
            const end = selection.end;
            const newText = value.substring(0, start) + placeholderObj.value + value.substring(end);
            onChangeText(newText);
            setSelection({ start: start + placeholderObj.value.length, end: start + placeholderObj.value.length });
        }
        setAvailablePlaceholders(availablePlaceholders.filter(item => item.value !== placeholderObj.value));
    };

    const removePlaceholder = (placeholderValue) => {
        const newText = value.replace(placeholderValue, '');
        onChangeText(newText);
        const restoredPlaceholder = INITIAL_PLACEHOLDERS.find(item => item.value === placeholderValue);
        if (restoredPlaceholder) {
            setAvailablePlaceholders([...availablePlaceholders, restoredPlaceholder]);
        }
    };

    const highlightPlaceholders = () => {
        let highlightedText = value || "";
        INITIAL_PLACEHOLDERS.forEach(({ value }) => {
            if (highlightedText.includes(value)) {
                highlightedText = highlightedText.replace(
                    new RegExp(value, "g"),
                    `**${value}**`
                );
            }
        });
        return highlightedText;
    };

    useEffect(() => {
        if (visible) {
            const usedPlaceholders = INITIAL_PLACEHOLDERS.filter(ph => value?.includes(ph.value));
            setAvailablePlaceholders(INITIAL_PLACEHOLDERS.filter(ph => !usedPlaceholders.includes(ph)));
        }
    }, [visible, value]);


    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
            setKeyboardVisible(true);
        });

        const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
            setKeyboardVisible(false);
        });

        return () => {
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        };
    }, []);

    const matchedMessages = messages.filter(msg =>
        msg.address === bank?.bankCode && !msg.body.includes("OTP")
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={() => {
                onClose()
                setAvailablePlaceholders([...INITIAL_PLACEHOLDERS])
            }} >
            <View style={[components.modalBackground, components.centre]}>
                <Header label='Setup Rule' showBack={true} onBackPress={() => {
                    onCancel()
                    setAvailablePlaceholders([...INITIAL_PLACEHOLDERS])
                }} />
                <View style={[layout.flex_1, backgrounds.primary, gutters.padding_2]}>
                    <KeyboardAwareScrollView
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <TextInputView
                            heading={heading}
                            headingStyle={[fonts.text,fonts.bold,fonts.size_5]}
                            onChangeText={onChangeText}
                            value={value}
                            multiline
                            onSelectionChange={(event) => setSelection(event.nativeEvent.selection)}
                            style={[borders.rounded_1, gutters.marginTop_2, { minHeight: WP(25), width: WP(88) }]} />

                        <View style={[layout.row, layout.wrap, gutters.marginTop_2, gutters.paddingHorizontal_2]}>
                            {availablePlaceholders.map((item, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => insertPlaceholder(item)}
                                    style={[borders.rounded_1, gutters.margin_1, backgrounds.background, { padding: 5 }]}>
                                    <Text style={[fonts.size_4, fonts.primary]}>{item.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        {INITIAL_PLACEHOLDERS.filter(item => (value || "").includes(item.value)).length > 0 && (
                            <View style={[gutters.marginTop_2, gutters.paddingHorizontal_2]}>
                                <Text style={[fonts.size_5, fonts.secondaryText]}>Added Placeholders:</Text>
                                <FlatList
                                    data={INITIAL_PLACEHOLDERS.filter(item => (value || "").includes(item.value))}
                                    horizontal
                                    keyExtractor={(item, index) => index.toString()}
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={{ flexGrow: 1 }}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            onPress={() => removePlaceholder(item.value)}
                                            style={[borders.rounded_1, gutters.margin_1, backgrounds.error, { padding: 5 }]}
                                        >
                                            <Text style={[fonts.size_4, fonts.primary]}>{item.label} ✖</Text>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                    <View style={[layout.row, layout.justifyBetween, gutters.marginTop_4, gutters.paddingHorizontal_2]}>
                        <View>
                            {ruleIndex !== null && ruleIndex !== undefined && (
                                <TouchableOpacity onPress={onDelete} style={[gutters.marginRight_4, layout.itemSelfStart]}>
                                    <Text style={[fonts.size_4, fonts.error]}>Delete</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        <View style={[layout.row]}>
                            <TouchableOpacity onPress={() => {
                                onCancel()
                            }} style={[gutters.marginRight_4]}>
                                <Text style={[fonts.size_4, fonts.error]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => {
                                onSave()
                            }}
                                style={[gutters.marginRight_4]}>
                                <Text style={[fonts.size_4, fonts.success]}>Save</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={onParse}>
                                <Text style={[fonts.size_4, fonts.secondaryText]}>Parse</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    </KeyboardAwareScrollView>

                    {!isKeyboardVisible && (
                        <View style={[ gutters.paddingHorizontal_2]}>
                            <Text style={[fonts.secondaryText, gutters.marginBottom_2]}>
                                {matchedMessages.length > 0 ? 'Matched Messages:' : 'No Matching Messages'}
                            </Text>
                            {matchedMessages.length > 0 && (
                                <FlatList
                                    data={matchedMessages}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={({ item }) => (
                                        <View style={[borders.b_1, borders.gray200, gutters.padding_2]}>
                                            <Text style={[fonts.size_4, fonts.gray400, fonts.italic]}>
                                                {item.body}
                                            </Text>
                                        </View>
                                    )}
                                    style={{ maxHeight: WP(70) }}
                                    showsVerticalScrollIndicator={false}
                                />
                            )}
                        </View>
                    )}

                </View>
            </View>
        </Modal >
    );
};

export default RuleParsingPopup;
