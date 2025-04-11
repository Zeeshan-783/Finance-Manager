import type { StackScreenProps } from '@react-navigation/stack';
import type { Paths } from '@/navigation/paths';

export type RootStackParamList = {
  [Paths.Transactions]: undefined;
  [Paths.AddTransactionAccount]: undefined;
  [Paths.FinanceScreen]:undefined;
  [Paths.BudgetScreen]:undefined;
  [Paths.TransactionForm] :undefined;
  [Paths.ChartScreen] :undefined ;
};

export type RootScreenProps<
  S extends keyof RootStackParamList = keyof RootStackParamList,
> = StackScreenProps<RootStackParamList, S>;
