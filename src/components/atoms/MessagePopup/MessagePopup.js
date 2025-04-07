import { View, Text, Modal, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { Button, TextInput } from 'react-native-paper';
import { useTheme } from '@/theme';

const MessagePopup = ({ visible, message, onClose }) => {
    const { fonts, components, gutters } = useTheme();
    const { body = '', amount = '', sender = '', recipient = '', date = '', time = '', transactionType = '' } = message || {};

    // **Single state object to store selected values**
    const [selectedDetails, setSelectedDetails] = useState({
        amount: '',
        sender: '',
        recipient: '',
        date: '',
        time: '',
        transactionType: ''
    });

    const [highlightedText, setHighlightedText] = useState('');
    const [isSelectionModalVisible, setIsSelectionModalVisible] = useState(false);

    const keywords = [amount, sender, recipient, date, time, transactionType].filter(Boolean);
    const regex = new RegExp(`(${keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
    const parts = body.split(regex);

    const handleHighlightPress = (text) => {
        if (keywords.includes(text)) {
            setHighlightedText(text);
            setIsSelectionModalVisible(true);
        }
    };

    const handleSaveToState = (field) => {
        setSelectedDetails(prevState => ({
            ...prevState,
            [field]: highlightedText
        }));
        setIsSelectionModalVisible(false);
    };

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={[components.modalBackground, components.centre]}>
                <View style={[components.modalContainer]}>
                    <Text style={[fonts.size_6, fonts.bold, gutters.marginBottom_4, fonts.alignCenter]}>
                        Transaction Details
                    </Text>

                    {/* Message Display with Highlighted Text */}
                    <Text style={[fonts.size_5, gutters.marginBottom_4]} selectable={true}>
                        {parts.map((part, index) => (
                            <Text
                                key={index}
                                style={keywords.includes(part) ? { color: 'blue', fontWeight: 'bold' } : {}}
                                onPress={keywords.includes(part) ? () => handleHighlightPress(part) : null} // ✅ Prevent non-highlighted selection
                            >
                                {part}
                            </Text>
                        ))}
                    </Text>

                    {/* Editable Text Inputs */}
                    <TextInput
                        mode="outlined"
                        label="Amount"
                        value={selectedDetails.amount}
                        onChangeText={(text) => setSelectedDetails(prev => ({ ...prev, amount: text }))}
                    />
                    <TextInput
                        mode="outlined"
                        label="Sender"
                        value={selectedDetails.sender}
                        onChangeText={(text) => setSelectedDetails(prev => ({ ...prev, sender: text }))}
                    />
                    <TextInput
                        mode="outlined"
                        label="Recipient"
                        value={selectedDetails.recipient}
                        onChangeText={(text) => setSelectedDetails(prev => ({ ...prev, recipient: text }))}
                    />
                    <TextInput
                        mode="outlined"
                        label="Date"
                        value={selectedDetails.date}
                        onChangeText={(text) => setSelectedDetails(prev => ({ ...prev, date: text }))}
                    />
                    <TextInput
                        mode="outlined"
                        label="Time"
                        value={selectedDetails.time}
                        onChangeText={(text) => setSelectedDetails(prev => ({ ...prev, time: text }))}
                    />
                    <TextInput
                        mode="outlined"
                        label="Transaction Type"
                        value={selectedDetails.transactionType}
                        onChangeText={(text) => setSelectedDetails(prev => ({ ...prev, transactionType: text }))}
                    />

                    {/* Modal for Selecting Category */}
                    <Modal visible={isSelectionModalVisible} transparent>
                        <View style={[components.modalBackground, components.centre]}>
                            <View style={[components.modalContainer]}>
                                <Text style={[fonts.bold, gutters.marginBottom_2]}>Save "{highlightedText}" as:</Text>
                                {Object.keys(selectedDetails).map((field) => (
                                    <TouchableOpacity
                                        key={field}
                                        onPress={() => handleSaveToState(field)}
                                        style={[components.button, gutters.marginBottom_2]}>
                                        <Text>{field}</Text>
                                    </TouchableOpacity>
                                ))}
                                <Button onPress={() => setIsSelectionModalVisible(false)}>Cancel</Button>
                            </View>
                        </View>
                    </Modal>
                </View>
            </View>
        </Modal>
    );
};

export default MessagePopup;
