import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, StyleSheet } from 'react-native';
import { WP } from '@/utils';
import { Icon } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '@/theme';
import { useBudgets } from '@/hooks/accounts/BudgetContext';
import { useEnteries } from '@/hooks/accounts/EntriesContext';
import { SafeScreen } from '@/components/templates';
import { Header, TextInputView } from '@/components/atoms';
import BudgetModal from './BudgetPopup';

const BudgetScreen = () => {
    const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();
    const { budgets, addBudget, updateBudget, deleteBudget } = useBudgets();
    const { entries } = useEnteries();
    const [modalVisible, setModalVisible] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentBudget, setCurrentBudget] = useState({
        id: '',
        category: '',
        amount: '',
        period: 'monthly',
        startDate: new Date().toISOString(),
    });

    const categories = ['Food', 'Bills', 'Entertainment', 'Transportation', 'Shopping', 'Other'];

    const openCreateModal = () => {
        setEditMode(false);
        setCurrentBudget({
            id: '',
            category: '',
            amount: '',
            period: 'monthly',
            startDate: new Date().toISOString(),
        });
        setModalVisible(true);
    };

    const openEditModal = (budget) => {
        setEditMode(true);
        setCurrentBudget(budget);
        setModalVisible(true);
    };

    const saveBudget = () => {
        if (!currentBudget.category || !currentBudget.amount || !currentBudget.period) {
            alert('Please fill in all fields');
            return;
        }

        if (editMode) {
            updateBudget(currentBudget.id, currentBudget);
        } else {
            addBudget(currentBudget);
        }
        setModalVisible(false);
    };

    const calculateSpending = (budget) => {
        const startDate = new Date(budget.startDate);
        const endDate = new Date(startDate);
        if (budget.period === 'weekly') {
            endDate.setDate(startDate.getDate() + 7);
        } else {
            endDate.setMonth(startDate.getMonth() + 1);
        }

        let totalSpent = 0;
        entries.forEach((entry) => {
            const entryDate = new Date(entry.date);
            if (
                entryDate >= startDate &&
                entryDate <= endDate &&
                entry.type === 'Expense' &&
                entry.category === budget.category
            ) {
                totalSpent += parseFloat(entry.amount);
            }
        });

        return totalSpent;
    };

    const renderBudgetItem = ({ item }) => {
        const spent = calculateSpending(item);
        const amount = parseFloat(item.amount);
        const progress = (spent / amount) * 100;
        const isOverBudget = spent > amount;

        return (
            <View style={[components.messageContainer, gutters.marginVertical_1]}>
                <View style={[components.rowContainer, layout.justifyBetween, gutters.marginBottom_1]}>
                    <Text style={[fonts.size_5, fonts.bold]}>{item.category}</Text>
                    <Text style={[fonts.size_5, isOverBudget ? fonts.error : fonts.success]}>
                        {spent.toFixed(2)} / {amount.toFixed(2)} PKR
                    </Text>
                </View>
                <View style={[components.rowContainer, layout.justifyBetween, gutters.marginTop_1]}>
                    <Text style={[fonts.size_4]}>{item.period.charAt(0).toUpperCase() + item.period.slice(1)}</Text>
                    <View style={[components.rowContainer]}>
                        <TouchableOpacity onPress={() => openEditModal(item)} style={[gutters.marginRight_2]}>
                            <Icon source="pencil" size={WP(6)} color={colors.background} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => deleteBudget(item.id)}>
                            <Icon source="delete" size={WP(6)} color={colors.error} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={[styles.progressBarContainer, { backgroundColor: colors.gray200 }]}>
                    <View
                        style={[
                            styles.progressBar,
                            {
                                width: `${Math.min(progress, 100)}%`,
                                backgroundColor: isOverBudget ? colors.error : colors.success,
                            },
                        ]}
                    />
                </View>
            </View>
        );
    };

    return (
        <SafeScreen>
            <View style={[layout.flex_1, backgrounds.primary]}>
                <Header label="Budgets" />
                <TouchableOpacity
                    style={[components.topView, components.rowContainer, backgrounds.background, gutters.margin_1, borders.rounded_3]}
                    onPress={openCreateModal}
                >
                    <Text style={[components.label, gutters.paddingHorizontal_2]}>Create New Budget</Text>
                    <Icon source="plus" size={WP(8)} color={colors.primary} />
                </TouchableOpacity>

                {budgets.length > 0 ? (
                    <FlatList
                        data={budgets}
                        keyExtractor={(item) => item.id}
                        renderItem={renderBudgetItem}
                        contentContainerStyle={[gutters.paddingBottom_20]}
                    />
                ) : (
                    <View style={[components.centre, layout.flex_1]}>
                        <Text style={[fonts.alignCenter]}>No Budgets</Text>
                        <Text style={[fonts.alignCenter]}>Create a budget to start tracking your spending</Text>
                    </View>
                )}

                <BudgetModal
                    visible={modalVisible}
                    editMode={editMode}
                    budget={currentBudget}
                    categories={categories}
                    onChange={setCurrentBudget}
                    onSave={saveBudget}
                    onCancel={() => setModalVisible(false)}
                />
            </View>
        </SafeScreen>
    );
};
const styles = StyleSheet.create({
    progressBarContainer: {
        marginTop:WP(2),
      height: 10, // Adjust height as needed
      borderRadius: 5,
      overflow: 'hidden', // Ensure the progress bar doesn't overflow the container
    },
    progressBar: {
      height: '100%',
      borderRadius: 5,
    },
  });
export default BudgetScreen;