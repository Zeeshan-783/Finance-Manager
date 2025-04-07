import { createBankInfoTable, getAccountInfo, saveBankInfo } from '@/storage/database/AccountInfo';
import { createTable } from '@/storage/database/AuditMessagesRepository';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';

const AccountsContext = createContext();

export const AccountsProvider = ({ children }) => {
    const [addedAccounts, setAddedAccounts] = useState([]);

    useEffect(() => {
        const setupDatabase = async () => {
            await initializeDatabase();
        };
        setupDatabase();
        loadAccounts();
    }, []);

    const saveAccounts = async (bankName, bankCode, bankBalance) => {
        try {
            if (bankCode && bankCode.length === 4) {
                await saveBankInfo(bankName, bankCode, bankBalance);
                Alert.alert('Bank Code', `Your bank code ${bankCode} is added Successfully`)
                loadAccounts();
            } else {
                Alert.alert('Invalid Bank Code', 'Please enter a 4-digit bank code')
            }
        } catch (error) {
            console.log("Error occured while saving accounts", error);
        }
    }

    const loadAccounts = async () => {
        try {
            const accounts = await getAccountInfo();
            setAddedAccounts(accounts)
            console.log("Added Accounts: ", accounts);

            return accounts;
        } catch (error) {
            console.log('Error fetching accounts', error);
            return null;
        }
    };

    const initializeDatabase = async () => {
        try {
            await createTable();
            await createBankInfoTable();
        } catch (error) {
            console.log('Error initializing database:', error);
        }
    };


    return (
        <AccountsContext.Provider value={{ addedAccounts, saveAccounts, loadAccounts }}>
            {children}
        </AccountsContext.Provider>
    );
};

export const useAccounts = () => useContext(AccountsContext);
