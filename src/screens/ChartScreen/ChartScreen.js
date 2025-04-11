import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useTheme } from '@/theme';
import { LineChart } from 'react-native-chart-kit';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import PagerView from 'react-native-pager-view';
import { Menu, Button } from 'react-native-paper';
import { HP, WP } from '@/utils';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ChartsScreen = ({ route }) => {
  const { fonts, layout, gutters, components, colors, backgrounds, borders } = useTheme();
  const { transactions = [], bankNames = [] } = route.params || {};
  console.log('Raw transactions:', transactions);

  const [selectedBank, setSelectedBank] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null); // Selected month (e.g., "April/2025")
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [chartData, setChartData] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpense: 0,
    selectedAccountData: { income: 0, expense: 0, balance: 0 },
    dailyData: [],
    categories: [],
  });
  const [balanceVisible, setBalanceVisible] = useState(true);

  // Dynamic routes for TabBar with title and amount
  const [routes, setRoutes] = useState([
    { key: 'income', title: 'Income', amount: 'PKR 0.00' },
    { key: 'expense', title: 'Expense', amount: 'PKR 0.00' },
  ]);

  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  const formatDateFromTimestamp = (timestamp) => {
    if (!timestamp) {
      console.warn('Missing timestamp');
      return null;
    }
    try {
      const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
      if (isNaN(date.getTime())) {
        console.warn('Invalid date:', timestamp);
        return null;
      }
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch (error) {
      console.warn('Error parsing timestamp:', timestamp, error);
      return null;
    }
  };

  const extractTransactionDetails = (txn) => {
    console.log('Parsing transaction:', txn);
    if (txn?.type && txn?.amount) {
      return {
        amount: txn.amount,
        type: txn.type.toLowerCase() === 'income' ? 'debit' : 'credit',
        dateOnly: formatDateFromTimestamp(txn.date),
        category: txn.category || 'Uncategorized',
        dateObj: new Date(txn.date), // Store date object for month filtering
      };
    }

    if (txn?.body) {
      const body = txn.body;

      const receivedPatterns = [
        /Rs\s([\d,]+\.\d{2})\sreceived/i,
        /You have Received Rs (\d+) from/i,
        /You have Received Rs (\d+\.\d{2}) from/i,
        /received.*?Rs\.? ([\d,]+)/i,
        /credited.*?Rs\.? ([\d,]+)/i,
        /PKR\s([\d,]+\.?\d{0,2})\scredited/i,
      ];

      const sentPatterns = [
        /Rs\s([\d,]+\.\d{2})\ssent/i,
        /Rs\.\s(\d+)\ssent/i,
        /Rs\.\s(\d+\.\d{2})\ssent/i,
        /sent.*?Rs\.? ([\d,]+)/i,
        /PKR\.([\d,]+\.\d{2})\ssent/i,
        /debited.*?Rs\.? ([\d,]+)/i,
        /PKR\s([\d,]+\.?\d{0,2})\sdebited/i,
      ];

      for (const pattern of receivedPatterns) {
        const match = body.match(pattern);
        if (match) {
          return {
            amount: match[1].replace(/,/g, ''),
            type: 'debit', // Income
            dateOnly: formatDateFromTimestamp(txn.date),
            category: 'Received',
            dateObj: new Date(txn.date),
          };
        }
      }

      for (const pattern of sentPatterns) {
        const match = body.match(pattern);
        if (match) {
          return {
            amount: match[1].replace(/,/g, ''),
            type: 'credit', // Expense
            dateOnly: formatDateFromTimestamp(txn.date),
            category: 'Sent',
            dateObj: new Date(txn.date),
          };
        }
      }

      const feeMatch = body.match(/(?:Fee|WHT):\s*Rs\.?\s*([\d,]+\.?\d{0,2})/i);
      if (feeMatch) {
        return {
          amount: feeMatch[1].replace(/,/g, ''),
          type: 'credit', // Expense
          dateOnly: formatDateFromTimestamp(txn.date),
          category: 'Fees',
          dateObj: new Date(txn.date),
        };
      }
    }

    console.warn('Failed to parse transaction:', txn);
    return { amount: null, type: null, dateOnly: null, category: null, dateObj: null };
  };

  // Generate list of all months for a range of years
  const getAllMonths = () => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
    const currentYear = new Date().getFullYear();
    const startYear = transactions.length > 0
      ? Math.min(...transactions
          .map((txn) => extractTransactionDetails(txn).dateObj?.getFullYear())
          .filter((year) => year && !isNaN(year))) || currentYear
      : currentYear;
    const years = Array.from({ length: currentYear - startYear + 1 }, (_, i) => currentYear - i);
    
    const allMonths = [];
    years.forEach((year) => {
      months.forEach((month) => {
        allMonths.push(`${month}/${year}`);
      });
    });
    
    return allMonths;
  };

  const allMonths = getAllMonths();

  const processChartData = () => {
    if (!transactions || transactions.length === 0) {
      console.log('No transactions provided');
      setChartData({
        totalBalance: 0,
        totalIncome: 0,
        totalExpense: 0,
        selectedAccountData: { income: 0, expense: 0, balance: 0 },
        dailyData: [],
        categories: [],
      });
      setRoutes([
        { key: 'income', title: 'Income', amount: 'PKR 0.00' },
        { key: 'expense', title: 'Expense', amount: 'PKR 0.00' },
      ]);
      return;
    }

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals = {};

    // Calculate total income, expense, and all expense categories from all transactions
    transactions.forEach((txn) => {
      const { amount, type, category } = extractTransactionDetails(txn);
      if (!amount || !type || !txn.bankName) return;

      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount)) return;

      if (type === 'debit') {
        totalIncome += numericAmount;
      } else if (type === 'credit') {
        totalExpense += numericAmount;
        if (category) {
          categoryTotals[category] = (categoryTotals[category] || 0) + numericAmount;
        }
      }
    });

    // Filter transactions by selected bank and month
    const filteredTxns = transactions.filter((txn) => {
      if (!txn) return false;
      const { dateObj } = extractTransactionDetails(txn);
      let isBankMatch = true;
      let isMonthMatch = true;

      // Bank filter
      if (selectedBank) {
        const txnBankName = txn.bankName ? txn.bankName.trim().toLowerCase() : '';
        isBankMatch = txnBankName === selectedBank.toLowerCase();
      }

      // Month filter
      if (selectedMonth && dateObj && !isNaN(dateObj.getTime())) {
        const monthName = dateObj.toLocaleString('default', { month: 'long' });
        const year = dateObj.getFullYear();
        isMonthMatch = `${monthName}/${year}` === selectedMonth;
      }

      return isBankMatch && isMonthMatch;
    });

    console.log('Filtered transactions count:', filteredTxns.length);

    let selectedIncome = 0;
    let selectedExpense = 0;
    const dailyData = {};

    // Calculate selected bank and month’s income, expense, and daily data
    filteredTxns.forEach((txn) => {
      const { amount, type, dateOnly } = extractTransactionDetails(txn);
      if (!amount || !type || !dateOnly) return;

      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount)) return;

      if (type === 'debit') {
        selectedIncome += numericAmount;
      } else if (type === 'credit') {
        selectedExpense += numericAmount;
      }

      if (!dailyData[dateOnly]) {
        dailyData[dateOnly] = { income: 0, expense: 0, date: dateOnly };
      }
      if (type === 'debit') {
        dailyData[dateOnly].income += numericAmount;
      } else {
        dailyData[dateOnly].expense += numericAmount;
      }
    });

    const totalExpenseAmount = totalExpense || 1; // Use totalExpense for percentage calculation
    const categories = Object.entries(categoryTotals).map(([name, amount]) => ({
      name,
      amount,
      percentage: ((amount / totalExpenseAmount) * 100).toFixed(2),
    }));

    const result = {
      totalBalance: totalIncome - totalExpense,
      totalIncome,
      totalExpense,
      selectedAccountData: {
        income: selectedIncome,
        expense: selectedExpense,
        balance: selectedIncome - selectedExpense,
      },
      dailyData: Object.values(dailyData).sort((a, b) => {
        const dateA = new Date(a.date.split('-').reverse().join('-'));
        const dateB = new Date(b.date.split('-').reverse().join('-'));
        return dateA - dateB;
      }),
      categories,
    };

    // Update routes with selected bank and month’s income and expense
    setRoutes([
      { key: 'income', title: 'Income', amount: `PKR ${selectedIncome.toFixed(2)}` },
      { key: 'expense', title: 'Expense', amount: `PKR ${selectedExpense.toFixed(2)}` },
    ]);

    console.log('Processed chart data:', result);
    setChartData(result);
  };

  useEffect(() => {
    processChartData();
  }, [selectedBank, selectedMonth, transactions]);

  if (!transactions || transactions.length === 0) {
    return (
      <View style={[layout.flex_1, layout.itemsCenter, layout.justifyCenter]}>
        <Text style={[fonts.medium, { color: colors.text }]}>
          No transactions available to display.
        </Text>
      </View>
    );
  }

  const IncomeRoute = () => (
    <PagerView style={styles.pagerView} initialPage={0}>
      <View key="1" style={styles.page}>
        {chartData.dailyData.length > 0 ? (
          <View style={[gutters.marginBottom_6]}>
            <LineChart
              data={{
                labels: chartData.dailyData.map((item) => item?.date?.split('-')[0] || ''),
                datasets: [
                  {
                    data: chartData.dailyData.map((item) => item?.income || 0),
                    color: () => colors.success,
                    strokeWidth: 2,
                  },
                  {
                    data: chartData.dailyData.map((item) => (item?.income || 0) + 0.01),
                    color: () => 'transparent',
                    strokeWidth: 0,
                  },
                ],
                legend: ['Income'],
              }}
              width={Dimensions.get('window').width - 30}
              height={260}
              yAxisLabel="PKR "
              chartConfig={{
                backgroundGradientFrom: colors.success,
                backgroundGradientTo: '#414345',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                labelColor: () => '#fff',
                style: { borderRadius: 16 },
                propsForDots: {
                  r: '5',
                  strokeWidth: '2',
                 stroke: colors.success,
                },
              }}
              bezier
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
          </View>
        ) : (
          <Text style={[styles.noDataText, { color: colors.text }]}>
            No income data available
          </Text>
        )}
      </View>
    </PagerView>
  );

  const ExpenseRoute = () => (
    <PagerView style={styles.pagerView} initialPage={0}>
      <View key="1" style={styles.page}>
        {chartData.dailyData.length > 0 ? (
          <View style={[gutters.marginBottom_6]}>
            <LineChart
              data={{
                labels: chartData.dailyData.map((item) => item?.date?.split('-')[0] || ''),
                datasets: [
                  {
                    data: chartData.dailyData.map((item) => item?.expense || 0),
                    color: () => colors.error,
                    strokeWidth: 2,
                  },
                  {
                    data: chartData.dailyData.map((item) => (item?.expense || 0) + 0.01),
                    color: () => 'transparent',
                    strokeWidth: 0,
                  },
                ],
                legend: ['Expense'],
              }}
              width={Dimensions.get('window').width - 30}
              height={260}
              yAxisLabel="PKR "
              chartConfig={{
                backgroundGradientFrom: '#232526',
                backgroundGradientTo: colors.error,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                labelColor: () => '#fff',
                style: { borderRadius: 16 },
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: colors.error,
                },
              }}
              bezier
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
          </View>
        ) : (
          <Text style={[styles.noDataText, { color: colors.text }]}>
            No expense data available
          </Text>
        )}
      </View>
    </PagerView>
  );

  const renderScene = SceneMap({
    income: IncomeRoute,
    expense: ExpenseRoute,
  });

 
  const renderMonthItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => setSelectedMonth(item === selectedMonth ? null : item)}
      style={[
        styles.monthButton,
        backgrounds.gray100,
        selectedMonth === item && backgrounds.background,
        borders.rounded_2,
        gutters.paddingHorizontal_3,
        gutters.paddingVertical_2,
        gutters.marginRight_2,
      ]}
    >
      <Text
        style={[
          fonts.size_3,
          fonts.medium,
          selectedMonth === item ? { color: colors.primary } : { color: colors.gray200 },
         
        ]}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView contentContainerStyle={[gutters.padding_2]}>
      <View style={[layout.row, layout.justifyBetween, gutters.marginBottom_4]}>
        <View style={[layout.row, layout.itemsCenter, gutters.marginTop_3]}>
          <View>
            <Text
              style={[
                fonts.size_5,
                {
                  color: chartData.totalBalance >= 0 ? colors.success : colors.error,
                },
                gutters.marginLeft_2,
              ]}
            >
              {balanceVisible ? `PKR ${chartData.totalBalance.toFixed(2)}` : '*******'}
            </Text>
            <Text
              style={[
                fonts.size_3,
                { color: colors.gray200 },
                gutters.marginLeft_2,
                gutters.marginTop_1,
              ]}
            >
              Total Balance
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setBalanceVisible(!balanceVisible)}
            style={[gutters.marginLeft_4, gutters.marginBottom_3]}
          >
            <Ionicons
              name={balanceVisible ? 'eye-off' : 'eye'}
              size={WP(6)}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[
          backgrounds.primary,
          { elevation: 3 },
          borders.rounded_2,
          gutters.marginBottom_2,
        ]}
      >
        <Text style={[fonts.size_4, gutters.padding_3, fonts.bold]}>Accounts</Text>

        <View
          style={[
            layout.row,
            layout.justifyBetween,
            layout.itemsCenter,
            gutters.padding_3,
            backgrounds.primary,
            { borderTopWidth: 1 },
            borders.gray100,
            borders.rounded_2,
          ]}
        >
          <Menu
            visible={visible}
            onDismiss={closeMenu}
            anchor={
              <Button style={[backgrounds.primary]} mode="elevated" onPress={openMenu}>
                {selectedBank || 'Select Account'}
              </Button>
            }
            contentStyle={[fonts.error]}
          >
            <Menu.Item
              onPress={() => {
                setSelectedBank(null);
                closeMenu();
              }}
              title="All Accounts"
            />
            {bankNames.map((bank) => (
              <Menu.Item
                key={bank}
                onPress={() => {
                  setSelectedBank(bank);
                  closeMenu();
                }}
                title={bank}
              />
            ))}
          </Menu>

          <Text style={[fonts.size_5]}>
            PKR {chartData.selectedAccountData.balance.toFixed(2)}
          </Text>
        </View>

        {/* Month Filter Bar */}
        <View style={[gutters.padding_3, { borderTopWidth: 1 }, borders.gray100]}>
          <FlatList
            data={allMonths}
            renderItem={renderMonthItem}
            keyExtractor={(item) => item}
            horizontal
            showsHorizontalScrollIndicator={false}
            ListHeaderComponent={
              <TouchableOpacity
                onPress={() => setSelectedMonth(null)}
                style={[
                  styles.monthButton,
                  backgrounds.gray100,
                  selectedMonth === null && backgrounds.background,
                  borders.rounded_2,
                  gutters.paddingHorizontal_3,
                  gutters.paddingVertical_2,
                  gutters.marginRight_2,
                ]}
              >
                <Text
                  style={[
                    fonts.size_3,
                    fonts.medium,
                    selectedMonth === null ? { color: colors.primary } : { color: colors.gray200 },
                  ]}
                >
                  All
                </Text>
              </TouchableOpacity>
            }
          />
        </View>
      </View>

      <View style={[gutters.marginBottom_4, gutters.marginTop_1]}>
        <View style={[layout.row, layout.justifyBetween]}>
          <View style={[layout.flex_1, gutters.marginRight_2]}>
            <Text style={[fonts.bold, gutters.marginBottom_1]}>Income</Text>
            <Text style={[fonts.size_5, { color: colors.success }]}>
              PKR {chartData.selectedAccountData.income.toFixed(2)}
            </Text>
          </View>
          <View style={[layout.flex_1]}>
            <Text style={[fonts.bold, gutters.marginBottom_1]}>Expense</Text>
            <Text style={[fonts.size_5, { color: colors.error }]}>
              PKR {chartData.selectedAccountData.expense.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      <View style={[components.card, gutters.marginVertical_1, { height: HP(45) }]}>
        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          onIndexChange={setIndex}
          initialLayout={{ width: Dimensions.get('window').width }}
          renderTabBar={(props) => (
            <TabBar
              {...props}
              indicatorStyle={{ backgroundColor: colors.background }}
              style={[backgrounds.primary, fonts.background]}
              labelStyle={[fonts.bold]}
              inactiveColor={colors.background}
              activeColor={colors.background}
            />
          )}
        />
      </View>

      <View
        style={[
          components.card,
          gutters.marginBottom_4,
          backgrounds.primary,
          { elevation: 3 },
          borders.rounded_2,
          gutters.padding_2,
        ]}
      >
        <Text
          style={[
            fonts.size_4,
            fonts.gray200,
            fonts.bold,
            gutters.marginBottom_2,
            { borderBottomWidth: 1 },
            borders.gray100,
            gutters.padding_2,
          ]}
        >
          Top Expenses
        </Text>
        {chartData.categories.length > 0 ? (
          chartData.categories.map((cat) => (
            <View
              key={cat.name}
              style={[layout.row, layout.justifyBetween, gutters.marginBottom_1, gutters.padding_2]}
            >
              <Text style={[fonts.bold, fonts.text, fonts.size_3]}>{cat.name}</Text>
              <Text style={[fonts.medium, fonts.error]}>
                {cat.percentage}%{' '}
                <Text style={[fonts.gray200]}>(PKR {cat.amount.toFixed(2)})</Text>
              </Text>
            </View>
          ))
        ) : (
          <Text style={[fonts.medium, { color: colors.text }]}>
            No expense categories available
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  pagerView: {
    flex: 1,
  },
  page: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  noDataText: {
    fontSize: 14,
  },
  monthButton: {
    minWidth: WP(20),
    alignItems: 'center',
  },
});

export default ChartsScreen;