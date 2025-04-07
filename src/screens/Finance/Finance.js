import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useTheme } from '@/theme';
import FinanceHeader from './FinanceHeader';
import { Header } from '@/components/atoms';
import { useEnteries } from '@/hooks/accounts/EntriesContext';
import { WP } from '@/utils';
import { createFinanceTable } from '@/storage/database/FinanceEntries';
import { useNavigation } from '@react-navigation/native';
import { SafeScreen } from '@/components/templates';
import FinanceModal from './FinanceModal';

const Finance = () => {
  const navigation = useNavigation();
  const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();
  const { entryType, saveEntries } = useEnteries();

  const [modalVisible, setModalVisible] = useState(false);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date());
  const [category, setCategory] = useState('');
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  // Predefined categories (same as in BudgetScreen)
  const categories = ['Food', 'Bills', 'Entertainment', 'Transportation', 'Shopping', 'Other'];

  useEffect(() => {
    createFinanceTable();
  }, []);

  const handleSave = () => {
    if (!amount || !category) {
      alert('Please fill in all required fields (Amount and Category)');
      return;
    }
    saveEntries(entryType, amount, date, category);
    setModalVisible(false);
    navigation.goBack();
  };

  return (
    <SafeScreen>
      <Header label="Entries" showBack={true} onBackPress={() => navigation.goBack()} />
      <View style={[components.main]}>
        <FinanceHeader />
        <TouchableOpacity
          style={{
            backgroundColor: colors.background,
            padding: 15,
            borderRadius: 10,
            alignItems: 'center',
            margin: 20,
          }}
          onPress={() => setModalVisible(true)}
        >
          <Text style={{ color: 'white', fontSize: 16 }}>Add {entryType} Entry</Text>
        </TouchableOpacity>

        <FinanceModal
          visible={modalVisible}
          entryType={entryType}
          amount={amount}
          date={date}
          category={category}
          categories={categories}
          onChangeAmount={setAmount}
          onChangeDate={setDate}
          onChangeCategory={setCategory}
          onSave={handleSave}
          onCancel={() => setModalVisible(false)}
          datePickerVisible={datePickerVisible}
          onOpenDatePicker={() => setDatePickerVisible(true)}
          onCloseDatePicker={() => setDatePickerVisible(false)}
        />
      </View>
    </SafeScreen>
  );
};

export default Finance;