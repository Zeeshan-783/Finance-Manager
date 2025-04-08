import {
    View, Text, TextInput, TouchableOpacity, ActivityIndicator, ToastAndroid
} from "react-native";
import React, { useState, useEffect } from "react";
import { getTransactionById, updateTransaction, deleteTransaction, saveTransaction } from "@/storage/database/AuditMessagesRepository";
import { useTheme } from "@/theme";
import { HP } from "@/utils";
import DropDownPicker from 'react-native-dropdown-picker';
import DateTimePicker from '@react-native-community/datetimepicker';

const TransactionForm = ({ route, navigation }) => {
    const { transactionId, type: initialType } = route.params || {};
    const type = initialType ;

    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [date, setDate] = useState("");
    const [loadingType, setLoadingType] = useState(null);

    const [accounts, setAccounts] = useState([]);
    const [accountName, setaccountName] = useState(null);
    const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

    const [categoryOptions, setCategoryOptions] = useState([]);
    const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());

    const { fonts, layout, colors, backgrounds, gutters, borders } = useTheme();

    useEffect(() => {
        if (transactionId) fetchTransactionDetails();
        fetchAccounts();
    }, [transactionId]);

    useEffect(() => {
        console.log(type)
        updateCategoryOptions(type);
    }, [type]);

    const fetchTransactionDetails = async () => {
        try {
            const transaction = await getTransactionById(transactionId);
            if (transaction) {
                setAmount(transaction.amount.toString());
                setCategory(transaction.body);
                setDate(transaction.date);
                setaccountName(transaction.accountName);
            }
        } catch (error) {
            console.error("Error fetching transaction:", error);
        }
    };

    const fetchAccounts = async () => {
        setAccounts([
            { label: 'JazzCash', value: '8558' },
            { label: 'EasyPaisa', value: '3737' },
            { label: 'Cash', value: 'cash' },
            { label: 'Credit Card', value: 'credit_card' }
        ]);
    };

    const updateCategoryOptions = (transactionType) => {
        if (transactionType === "spent") {
            setCategoryOptions([
                { label: "💡 Bills & Utilities", value: "Bills & Utilities" },
                { label: "⚡ Electricity Bills", value: "Electricity Bills" },
                { label: "🔥 Gas Bills", value: "Gas Bills" },
                { label: "📚 Education", value: "Education" },
                { label: "🎮 Entertainment", value: "Entertainment" },
                { label: "🎉 Fun Money", value: "Fun Money" },
                { label: "📺 Streaming Services", value: "Streaming Services" },
                { label: "👨‍👩‍👧‍👦 Family", value: "Family" },
                { label: "🔧 Home Maintenance", value: "Home Maintenance" },
                { label: "🛠️ Home Service", value: "Home Service" },
                { label: "🍕 Food", value: "Food" },
                { label: "🎁 Gifts", value: "Gifts" },
                { label: "🩺 Health", value: "Health" },
                { label: "🏋️ Fitness", value: "Fitness" },
                { label: "🏥 Medical", value: "Medical" },
            ]);
        } else {
            setCategoryOptions([
                { label: "💰 Collected Interest", value: "Collected Interest" },
                { label: "💸 Incoming Transfer", value: "Incoming Transfer" },
                { label: "💼 Salary", value: "Salary" },
                { label: "🎊 Bonus", value: "Bonus" },
            ]);
        }
    };
    const onChangeDate = (event, selected) => {
        setShowDatePicker(false);
        if (selected) {
            const formattedDate = selected.toISOString().split("T")[0];
            setDate(formattedDate);
            setSelectedDate(selected);
        }
    };

    const showToast = (message) => {
        ToastAndroid.showWithGravity(message, ToastAndroid.SHORT, ToastAndroid.BOTTOM);
    };

    const getCurrentTime = () => {
        const currentTime = new Date();
        let hours = currentTime.getHours();
        const minutes = String(currentTime.getMinutes()).padStart(2, "0");
        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
        return `${hours}:${minutes} ${ampm}`;
    };

    const handleSaveTransaction = async () => {
        if (!amount || !category || !date || !accountName) {
            showToast("Please fill all fields");
            return;
        }
        if (loadingType) return;

        setLoadingType("save");
        try {
            const formattedTime = getCurrentTime();
            await saveTransaction(category, type, "User", amount, accountName, date, formattedTime);
            showToast("Transaction saved successfully!");
            navigation.navigate("Transactions");
        } catch (error) {
            console.error("Error saving transaction:", error);
            showToast("Failed to save transaction");
        } finally {
            setLoadingType(null);
        }
    };

    const handleUpdateTransaction = async () => {
        if (!transactionId || !amount || !category || !date || !accountName) {
            showToast("Please fill all fields");
            return;
        }
        if (loadingType) return;

        setLoadingType("update");
        try {
            const formattedTime = getCurrentTime();
            await updateTransaction(transactionId, category, type, "User", amount, accountName, date, formattedTime);
            showToast("Transaction updated successfully!");
            navigation.navigate("Transactions");
        } catch (error) {
            console.error("Error updating transaction:", error);
            showToast("Failed to update transaction");
        } finally {
            setLoadingType(null);
        }
    };

    const handleDeleteTransaction = async () => {
        if (!transactionId || loadingType) return;

        setLoadingType("delete");
        try {
            await deleteTransaction(transactionId);
            showToast("Transaction deleted successfully!");
            navigation.navigate("Transactions");
        } catch (error) {
            console.error("Error deleting transaction:", error);
            showToast("Failed to delete transaction");
        } finally {
            setLoadingType(null);
        }
    };

    return (
        <View style={[layout.flex_1, gutters.padding_5]}>
            <View style={[layout.row, layout.justifyAround, gutters.marginBottom_8]}>
                <Text style={[fonts.background, fonts.size_6, fonts.bold]}>
                    {transactionId ? "Edit Transaction" : "New Transaction"}
                </Text>
                <Text style={[fonts.size_4, fonts.bold, borders.rounded_2,{borderWidth:1} , gutters.paddingVertical_2, gutters.paddingHorizontal_4, type === "received" ? [borders.success , fonts.success] :[ borders.error, fonts.error]]}>
                    {type === "received" ? "Income" : "Expense"}
                </Text>
            </View>

            <TextInput
                placeholder="Amount"
                style={[backgrounds.primary, gutters.padding_4, gutters.marginBottom_6, borders.rounded_2, { height: HP(6), borderWidth: 1 }, borders.background]}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
            />

            <DropDownPicker
                open={categoryDropdownOpen}
                value={category}
                items={categoryOptions}
                setOpen={setCategoryDropdownOpen}
                setValue={setCategory}
                setItems={setCategoryOptions}
                placeholder="Select or type category"
                searchable={true}
                searchPlaceholder="Search or type category"
                style={[backgrounds.primary, borders.rounded_2, borders.background , { borderWidth: 1 , height:HP(6)  }]}
                containerStyle={[gutters.marginBottom_6, { height: HP(6) }]}
                dropDownDirection="BOTTOM"
                listMode="MODAL"
                mode="BADGE"
                addCustomItem={true}
            />

            <TouchableOpacity
                style={[backgrounds.primary, gutters.padding_4, gutters.marginBottom_6, borders.rounded_2, { height: HP(6), justifyContent: 'center', borderWidth: 1 }, borders.background]}
                onPress={() => setShowDatePicker(true)}
            >
                <Text style={{ color: date ? colors.text : colors.muted }}>
                    {date || "Select Date"}
                </Text>
            </TouchableOpacity>

            {showDatePicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="default"
                    onChange={onChangeDate}
                />
            )}

            <DropDownPicker
                open={accountDropdownOpen}
                value={accountName}
                items={accounts}
                setOpen={setAccountDropdownOpen}
                setValue={setaccountName}
                setItems={setAccounts}
                placeholder="Select Account"
                containerStyle={[gutters.marginBottom_6, { height: HP(6) }]}
                style={[backgrounds.primary, borders.rounded_2,borders.background , { borderWidth: 1,height:HP(6) }]}
            />

            <View style={gutters.marginTop_6}>
                <TouchableOpacity
                    style={[backgrounds.background, gutters.paddingVertical_4, borders.rounded_2, layout.itemsCenter, layout.justifyCenter, loadingType ? backgrounds.muted : null]}
                    onPress={transactionId ? handleUpdateTransaction : handleSaveTransaction}
                    disabled={loadingType !== null}
                >
                    {loadingType === "save" || loadingType === "update" ? (
                        <ActivityIndicator color={colors.success} />
                    ) : (
                        <Text style={[fonts.primary, fonts.size_4]}>
                            {transactionId ? "Update Transaction" : "Save Transaction"}
                        </Text>
                    )}
                </TouchableOpacity>

                {transactionId && (
                    <View style={gutters.marginTop_4}>
                        <TouchableOpacity
                            style={[backgrounds.error, gutters.paddingVertical_4, borders.rounded_2, layout.itemsCenter, layout.justifyCenter]}
                            onPress={handleDeleteTransaction}
                            disabled={loadingType !== null}
                        >
                            {loadingType === "delete" ? (
                                <ActivityIndicator color={colors.light} />
                            ) : (
                                <Text style={[fonts.primary, fonts.size_4]}>Delete Transaction</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );
};

export default TransactionForm;
