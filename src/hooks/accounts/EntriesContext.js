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
    }, [])
    const saveEntries = (entryType, amount, date, category) => {
        if (!entryType || !amount || !date || !category) {
            Alert.alert("Warning", "All fields (Entry Type, Amount, and Date) are required.");
            return;
        }

        if (isNaN(amount) || Number(amount) <= 0) {
            Alert.alert("Warning", "Please enter a valid amount.");
            return;
        }

        if (!(date instanceof Date) && isNaN(Date.parse(date))) {
            Alert.alert("Warning", "Invalid date format. Please select a valid date.");
            return;
        }

        saveEntry(entryType.trim(), amount.trim(),  date, category.trim() || "Others");
        loadEntries();

    };

    const deleteAEntry = async (id) => {
        try {
            await deleteEntry(id)
            const newEntries = entries.filter((entry) => entry.id !== id);
            setEntries(newEntries);
        } catch (error) {
            console.error('Error deleting entry:', error);
        }
    };

    const loadEntries = async () => {
        try {
            const entries = await fetchEntries();
            setEntries(entries);
        } catch (error) {
            console.log("Error Occured while loading Entries");

        }

    }

    return (
        <EnteriesContext.Provider value={{ entryTypeModal, openTypeModal, entryType, setEntryType, saveEntries, loadEntries,deleteAEntry, entries }}>
            {children}
        </EnteriesContext.Provider>
    );
};

export const useEnteries = () => useContext(EnteriesContext);