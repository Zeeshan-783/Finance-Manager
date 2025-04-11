import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { WP } from '@/utils'
import { useTheme } from '@/theme'
import { Icon } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native'

const BalanceHeader = ({ total, income, expense, availableBankNames, combinedTransactions }) => {
  const { fonts, layout, colors, gutters, backgrounds, components, borders } = useTheme()
  const navigation = useNavigation()

  const handleViewCharts = () => {
    navigation.navigate('ChartScreen', {
      transactions: combinedTransactions,
      bankNames: availableBankNames
    })
  }

  return (
    <View style={[layout.itemSelfCentre, gutters.padding_2, borders.rounded_2, borders.background, { width: WP(92), borderWidth: WP(0.1) }]}>
      <Text style={[gutters.marginBottom_4, fonts.text, fonts.size_5]}>
        Balance: <Text style={[total > 0 ? fonts.success : fonts.error]}>{total}</Text>
      </Text>
      
      <View style={[components.rowContainer, gutters.marginBottom_1]}>
        <View style={[components.rowContainer, gutters.padding_2, backgrounds.primary, borders.rounded_2, { width: WP(40), boxShadow: '0px 1px 5px 0px rgba(28, 77, 122, 0.75)' }]}>
          <Icon source={"trending-up"} size={WP(7)} color={colors.success} />
          <Text style={[gutters.paddingHorizontal_2, fonts.text, fonts.size_5, gutters.marginRight_2]}> {income || 0}</Text>
        </View>
        <View style={[components.rowContainer, gutters.padding_2, backgrounds.primary, borders.rounded_2, { width: WP(40), boxShadow: '0px 1px 5px 0px rgba(28, 77, 122, 0.75)' }]}>
          <Icon source={"trending-down"} size={WP(7)} color={colors.error} />
          <Text style={[gutters.paddingHorizontal_2, fonts.text, fonts.size_5, gutters.marginRight_2]}> {expense || 0}</Text>
        </View>
      </View>

      {/* Add View Charts button */}
      <TouchableOpacity 
        onPress={handleViewCharts}
        style={[components.button, gutters.marginTop_2]}
      >
        <Text style={[fonts.text, fonts.alignCenter]}>View Charts</Text>
      </TouchableOpacity>
    </View>
  )
}

export default BalanceHeader