import type { RootStackParamList } from '@/navigation/types';

import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';
import { Paths } from '@/navigation/paths';

import { AddTransactionAccount, Transactions ,TransactionForm, ChartScreen } from '@/screens';
import { requestPermissions } from '@/utils/helpers/permission';
import { useEffect } from 'react';
import BottomTab from './BottomTab/BottomTab';
import Finance from '@/screens/Finance/Finance';

const Stack = createStackNavigator<RootStackParamList>();

function ApplicationNavigator() {
  const { navigationTheme, variant } = useTheme();

  useEffect(() => {
    const permission = async () => {
      await requestPermissions();
    }
    permission();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator key={variant} screenOptions={{ headerShown: false }}>
          <Stack.Screen component={BottomTab} name={Paths.Transactions} />
          <Stack.Screen component={AddTransactionAccount} name={Paths.AddTransactionAccount} />
          <Stack.Screen component={Finance} name={Paths.FinanceScreen} />
          <Stack.Screen component={TransactionForm} name={Paths.TransactionForm} />
          <Stack.Screen component={ChartScreen} name={Paths.ChartScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default ApplicationNavigator;
