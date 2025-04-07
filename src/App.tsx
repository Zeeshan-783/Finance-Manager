import 'react-native-gesture-handler';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MMKV } from 'react-native-mmkv';

import { ThemeProvider } from '@/theme';
import ApplicationNavigator from '@/navigation/Application';

import '@/translations';
import { AccountsProvider } from './hooks/accounts/AccountsContext';
import { EnteriesProvider } from './hooks/accounts/EntriesContext';
import { PaperProvider } from 'react-native-paper';
import { BudgetsProvider } from './hooks/accounts/BudgetContext';

export const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      retry: false,
    },
    queries: {
      retry: false,
    },
  },
});

export const storage = new MMKV();

function App() {
  return (
    <GestureHandlerRootView>
      <QueryClientProvider client={queryClient}>
        <BudgetsProvider>
          <EnteriesProvider>
            <AccountsProvider>
                <ThemeProvider storage={storage}>
              <PaperProvider>
                  <ApplicationNavigator />
              </PaperProvider>
                </ThemeProvider>
            </AccountsProvider>
          </EnteriesProvider>
        </BudgetsProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

export default App;
