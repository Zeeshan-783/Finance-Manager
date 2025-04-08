import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { useTheme } from "@/theme";
import { HP } from "@/utils";

const TransactionTypeModal = ({ visible, onClose, onSelect }) => {
  const { fonts, layout, colors, backgrounds, components, gutters, borders } = useTheme();
  return (
    <Modal transparent={true} animationType="slide" visible={visible}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[layout.flex_1 , backgrounds.transparent  , layout.justifyEnd]}>
          <TouchableWithoutFeedback>
            <View style={[]}>
              {/* <Text style={styles.title}>Select Transaction Type</Text> */}

              <View style={[layout.row , layout.justifyCenter , layout.itemsEnd , gutters.marginBottom_20 , gutters.gap_10]}>
                <TouchableOpacity
                  style={[backgrounds.success , {height:HP(10) , width:HP(10) ,}, borders.rounded_14 , layout.justifyCenter , layout.itemsCenter , gutters.marginBottom_3 ,gutters.marginLeft_3]}
                  onPress={() => {
                    onSelect("received");
                    onClose();
                  }}
                >
                  <Text style={[fonts.primary , fonts.size_3]}>Income</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[backgrounds.error , {height:HP(10) , width:HP(10) ,}, borders.rounded_14 , layout.justifyCenter , layout.itemsCenter , gutters.marginBottom_3 , gutters.marginRight_3]}
                  onPress={() => {
                    onSelect("spent");
                    onClose();
                  }}
                >
                  <Text style={[fonts.primary , fonts.size_3]}>Expense</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default TransactionTypeModal;
