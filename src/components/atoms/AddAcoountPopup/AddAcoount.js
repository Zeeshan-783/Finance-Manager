import { View, Text, Modal, TouchableOpacity, ScrollView, Alert } from 'react-native'
import React, { useState } from 'react'
import { TextInput } from 'react-native-paper'
import { useTheme } from '@/theme';
import TextInputView from '../TextInputView/TextInputView';
import { saveBankInfo } from '@/storage/database/AccountInfo';
import { useAccounts } from '@/hooks/accounts/AccountsContext';

const AddAccount = ({ visible, onClose, }) => {
    const { fonts, layout, colors, backgrounds, components, gutters } = useTheme();
    const { addedAccounts, saveAccounts } = useAccounts();
    const [bankName, setBankName] = useState();
    const [bankCode, setBankCode] = useState();
    const [bankBalance, setBankBalance] = useState();

    const saveBankDetails = async () => {
        await saveAccounts(bankName, bankCode, bankBalance);
        setBankCode('');
        setBankName('');
        setBankBalance('');
        onClose();
    };

    return (
        <Modal visible={visible} transparent onRequestClose={onClose}>
            <View style={[components.modalBackground, components.centre]}>
                <View style={[components.modalContainer, layout.itemSelfCentre]}>
                    <Text style={[components.label, fonts.secondaryText]}>Setup Account</Text>
                    <TextInputView
                        heading={'Add Bank/Wallet Name:'}
                        label={'Name'}
                        value={bankName}
                        onChangeText={(t) => setBankName(t)} />
                    <TextInputView
                        heading={'Add Bank/Wallet Code:'}
                        label={'Code'}
                        value={bankCode}
                        keyboardType='numeric'
                        onChangeText={(t) => setBankCode(t)} />
                    <TextInputView
                        heading={'Add Account Balance:'}
                        label={'Balance'}
                        value={bankBalance}
                        onChangeText={(t) => setBankBalance(t)} />
                    <TouchableOpacity style={[components.centre, components.button, backgrounds.background]}
                        onPress={saveBankDetails}>
                        <Text style={[components.label, fonts.primary]}>SAVE</Text>
                    </TouchableOpacity>
                </View>
            </View>

        </Modal >
    )
}

export default AddAccount