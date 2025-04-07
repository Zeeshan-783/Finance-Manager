import { View, Text, TouchableOpacity, useColorScheme, FlatList } from 'react-native'
import React from 'react'
import { useTheme } from '@/theme'
import { WP } from '@/utils';

const RenderMarkedTransaction = ({ data, item }) => {
    const { fonts, layout, colors, gutters, backgrounds, components } = useTheme();
    return (
        <FlatList
            data={data}
            renderItem={({ item }) => {
                const typeColor = item?.type === "expense" ? "red" : "green"
                return (
                    <TouchableOpacity style={[components.messageContainer]}>
                        <View style={[components.rowContainer, { width: WP(88) }]}>
                            <Text style={[fonts.size_6, fonts.secondaryText]}>{item?.addressCode}</Text>
                            <Text style={[fonts.size_4, gutters.margin_2, fonts.italic, { color: typeColor }]}>{item?.type}</Text>
                        </View>
                        {item?.type ? (
                            <View>
                                <Text style={[fonts.size_4, fonts.seconday,]}>AMOUNT: <Text style={{ color: typeColor }}>{item?.amount}/-</Text></Text>
                                {item?.amount && item?.recipient ? (
                                    <View>
                                        <Text style={[fonts.size_4, fonts.seconday]}>TRANSACTION:<Text style={{ color: typeColor }}> {item?.transactionType}</Text></Text>
                                        {item?.transactionType === "sent to" || item?.transactionType === "transferred to" || item?.transactionType === "received" ? (
                                            <Text style={[fonts.size_4, fonts.seconday]}>{item?.transactionType === "sent to" || item?.transactionType === "transferred to" ? "RECIPIENT" : "SENDER"}: {item?.recipient}</Text>
                                        ) : null}
                                    </View>
                                ) : null}
                                {item && (
                                    <Text style={[fonts.size_4, fonts.seconday, gutters.margin_2, fonts.italic]}>
                                        {item.body}
                                    </Text>
                                )}
                            </View>
                        ) : null}
                        <Text style={[fonts.size_4, fonts.secondaryText, fonts.alignRight]}>{item?.date || item?.time}</Text>
                    </TouchableOpacity>
                )
            }}
        />

    )
}

export default RenderMarkedTransaction