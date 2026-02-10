import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeft, X } from 'phosphor-react-native';

interface ScreenHeaderProps {
  title: string;
  onBackPress?: () => void;
  onClosePress?: () => void;
  showBackButton?: boolean;
  showCloseButton?: boolean;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  onBackPress,
  onClosePress,
  showBackButton = true,
  showCloseButton = false,
}) => {
  return (
    <View style={styles.header}>
      {showBackButton ? (
        <TouchableOpacity onPress={onBackPress}>
          <ArrowLeft size={24} color="#333" weight="regular" />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 24 }} />
      )}
      <Text style={styles.headerTitle}>{title}</Text>
      {showCloseButton ? (
        <TouchableOpacity onPress={onClosePress}>
          <X size={24} color="#333" weight="regular" />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 24 }} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default ScreenHeader;
