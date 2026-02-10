import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CheckCircle } from 'phosphor-react-native';

export interface LanguageItemProps {
  flag: string;
  name: string;
  isSelected: boolean;
  onPress: () => void;
  isLast?: boolean;
}

const LanguageItem: React.FC<LanguageItemProps> = ({
  flag,
  name,
  isSelected,
  onPress,
  isLast = false,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, isLast && styles.cardLast]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.flagContainer}>
        <Text style={styles.flag}>{flag}</Text>
      </View>
      <Text style={styles.name}>{name}</Text>
      <View style={styles.radioContainer}>
        {isSelected ? (
          <CheckCircle size={28} color="#4A90E2" weight="fill" />
        ) : (
          <View style={styles.radioOutline} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardLast: {
    marginBottom: 0,
  },
  flagContainer: {
    width: 48,
    height: 36,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    marginRight: 16,
  },
  flag: {
    fontSize: 28,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  radioContainer: {
    marginLeft: 8,
  },
  radioOutline: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#BDBDBD',
  },
});

export default LanguageItem;
