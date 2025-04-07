import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { WP } from '@/utils';
import { TextInputView } from '@/components/atoms';
import { Modal, Portal } from 'react-native-paper';
import { useTheme } from '@/theme';

const BudgetModal = ({
    visible,
    editMode,
    budget,
    categories,
    onChange,
    onSave,
    onCancel,
}) => {
    const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();

    return (
        <Portal>
            <Modal visible={visible} onDismiss={onCancel} contentContainerStyle={[layout.flex_1]}>
                <View style={[components.modalBackground, components.centre]}>
                    <View style={[components.modalContainer]}>
                        <Text style={[fonts.size_6, fonts.bold, gutters.marginBottom_2]}>
                            {editMode ? 'Edit Budget' : 'Create Budget'}
                        </Text>

                        <Text style={[fonts.size_4, fonts.gray800, gutters.paddingLeft_1, gutters.marginTop_4]}>
                            Category
                        </Text>
                        <View style={[components.input, borders.rounded_1, backgrounds.primary]}>
                            <Picker
                                selectedValue={budget.category}
                                onValueChange={(value) => onChange({ ...budget, category: value })}
                            >
                                <Picker.Item label="Select a category" value="" />
                                {categories.map((category) => (
                                    <Picker.Item key={category} label={category} value={category} />
                                ))}
                            </Picker>
                        </View>

                        <TextInputView
                            heading="Amount (PKR)"
                            label="Amount"
                            placeholder="Enter budget amount"
                            value={budget.amount}
                            onChangeText={(text) => onChange({ ...budget, amount: text })}
                            keyboardType="number-pad"
                        />

                        <Text style={[fonts.size_4, fonts.gray800, gutters.paddingLeft_1, gutters.marginTop_4]}>
                            Period
                        </Text>
                        <View style={[components.input, borders.rounded_1, backgrounds.primary]}>
                            <Picker
                                selectedValue={budget.period}
                                onValueChange={(value) => onChange({ ...budget, period: value })}
                            >
                                <Picker.Item label="Weekly" value="weekly" />
                                <Picker.Item label="Monthly" value="monthly" />
                            </Picker>
                        </View>

                        <View style={[components.rowContainer, gutters.marginTop_2, layout.itemSelfCentre]}>
                            <TouchableOpacity
                                style={[components.button, backgrounds.background, gutters.padding_2, borders.rounded_1, components.centre, { width: WP(40) }]}
                                onPress={onCancel}
                            >
                                <Text style={[fonts.size_4, fonts.primary]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[components.button, backgrounds.background, gutters.padding_2, borders.rounded_1, components.centre, { width: WP(40) }]}
                                onPress={onSave}
                            >
                                <Text style={[fonts.size_4, fonts.primary]}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </Portal>
    );
};


export default BudgetModal;