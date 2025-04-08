import { deleteEntry, fetchEntries, saveEntry } from '@/storage/database/FinanceEntries';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';

const EnteriesContext = createContext();

export const EnteriesProvider = ({ children }) => {
    const [entryTypeModal, setEntryTypeModal] = useState(false);
    const [entryType, setEntryType] = useState("");
    const [entries, setEntries] = useState([]);

    const openTypeModal = (bool) => {
        setEntryTypeModal(bool);
    }

    useEffect(() => {
        loadEntries();
    }, []);

    const saveEntries = async (entryType, amount, date, category, bankName = '', bankCode = '') => {
        // Input validation
        if (!entryType || !amount || !date || !category) {
            Alert.alert("Warning", "All fields (Entry Type, Amount, Date, and Category) are required.");
            return false;
        }

        if (isNaN(amount) || Number(amount) <= 0) {
            Alert.alert("Warning", "Please enter a valid amount.");
            return false;
        }

        if (!(date instanceof Date) && isNaN(Date.parse(date))) {
            Alert.alert("Warning", "Invalid date format. Please select a valid date.");
            return false;
        }

        try {
            await saveEntry(
                entryType.trim(), 
                amount.trim(), 
                date, 
                category.trim() || "Others",
                bankName.trim(),
                bankCode.trim()
            );
            await loadEntries();
            return true;
        } catch (error) {
            console.error('Error saving entry:', error);
            Alert.alert("Error", "Failed to save the entry. Please try again.");
            return false;
        }
    };

    const deleteAEntry = async (id) => {
        try {
            await deleteEntry(id);
            const newEntries = entries.filter((entry) => entry.id !== id);
            setEntries(newEntries);
            return true;
        } catch (error) {
            console.error('Error deleting entry:', error);
            Alert.alert("Error", "Failed to delete the entry. Please try again.");
            return false;
        }
    };

    const loadEntries = async () => {
        try {
            const entries = await fetchEntries();
            // Sort entries by date (newest first)
            const sortedEntries = entries.sort((a, b) => 
                new Date(b.date) - new Date(a.date)
            );
            setEntries(sortedEntries);
        } catch (error) {
            console.error("Error loading entries:", error);
            Alert.alert("Error", "Failed to load entries. Please try again.");
        }
    };

    return (
        <EnteriesContext.Provider 
            value={{ 
                entryTypeModal, 
                openTypeModal, 
                entryType, 
                setEntryType, 
                saveEntries, 
                loadEntries,
                deleteAEntry, 
                entries 
            }}
        >
            {children}
        </EnteriesContext.Provider>
    );
};

export const useEnteries = () => useContext(EnteriesContext);