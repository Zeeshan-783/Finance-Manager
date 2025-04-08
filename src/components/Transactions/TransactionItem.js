import React, { useEffect } from 'react';
import { View, Text } from 'react-native';

const TransactionItem = ({ transaction }) => {
    useEffect(()=>{
        console.log('Transactions' + transaction)
    })
    return (
        <View style={{ marginVertical: 5, padding: 10, backgroundColor: 'red' }}>
            <Text>Amount: {transaction.amount}</Text>
            <Text>Type: {transaction.type}</Text>
            <Text>Details: {transaction.smsBody}</Text>
            <Text>Bank Address: {transaction.address}</Text>
        </View>
    );
};

export default TransactionItem;
