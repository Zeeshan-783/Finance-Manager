import React from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@/theme';
import { Picker } from '@react-native-picker/picker';
import { TextInputView } from '@/components/atoms';
import { WP } from '@/utils';
import { Icon, TextInput } from 'react-native-paper';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

const FinanceModal = ({
  visible,
  entryType,
  amount,
  date,
  category,
  categories,
  bankName,
  bankCode,
  onChangeAmount, 
  onChangeDate,
  onChangeCategory,
  onChangeBankName,
  onChangeBankCode,
  onSave,
  onCancel,
  datePickerVisible,
  onOpenDatePicker,
  onCloseDatePicker,
}) => {
  const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[components.modalBackground, components.centre]}>
        <View style={[components.modalContainer]}>
          <Text style={[fonts.size_6, fonts.bold, gutters.marginBottom_2]}>
            Add {entryType} Entry
          </Text>

          <ScrollView>
            <TextInputView
              label="Amount"
              placeholder="Enter an amount e.g., 5000"
              heading={`Enter ${entryType} Amount:`}
              headingStyle={[gutters.paddingLeft_4, gutters.margin_1]}
              value={amount}
              onChangeText={onChangeAmount}
              keyboardType="number-pad"
              left={<TextInput.Icon icon="cash" size={WP(10)} color={colors.background} />}
            />

            <TextInputView
              label="Bank Name"
              placeholder="Enter bank name"
              heading="Bank Name:"
              headingStyle={[gutters.paddingLeft_4, gutters.margin_1]}
              value={bankName}
              onChangeText={onChangeBankName}
              left={<TextInput.Icon icon="bank" size={WP(7)} color={colors.background} />}
            />

            <TextInputView
              label="Bank Code"
              placeholder="Enter bank code"
              heading="Bank Code:"
              headingStyle={[gutters.paddingLeft_4, gutters.margin_1]}
              value={bankCode}
              onChangeText={onChangeBankCode}
              // keyboardType="number-pad"
              left={<TextInput.Icon icon="credit-card" size={WP(7)} color={colors.background} />}
            />

            <TextInputView
              label="Date"
              placeholder="Select Date"
              heading={`Enter Date for ${entryType} Amount:`}
              headingStyle={[gutters.paddingLeft_4, gutters.margin_1]}
              value={date.toISOString().split('T')[0]}
              onFocus={onOpenDatePicker}
              left={
                <TextInput.Icon
                  icon="calendar-month"
                  size={WP(7)}
                  color={colors.background}
                  onPress={onOpenDatePicker}
                />
              }
            />

            <DateTimePickerModal
              isVisible={datePickerVisible}
              date={date}
              mode="datetime"
              accentColor={colors.background}
              textColor={colors.background}
              onConfirm={(selectedDate) => {
                onCloseDatePicker();
                onChangeDate(selectedDate);
              }}
              onCancel={onCloseDatePicker}
            />

            <Text style={[fonts.size_4, fonts.gray800, gutters.paddingLeft_1, gutters.marginTop_4]}>
              Category
            </Text>
            <View style={[components.input, borders.rounded_1, backgrounds.primary]}>
              <Picker
                selectedValue={category}
                onValueChange={onChangeCategory}
              >
                <Picker.Item label="Select a category" value="" />
                {categories.map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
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
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default FinanceModal;