import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CaretLeft } from 'phosphor-react-native';

export interface ProfileOptionItemProps {
  icon: React.ComponentType<any>;
  iconBg: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightContent?: React.ReactNode;
  isLast?: boolean;
}

const ProfileOptionItem: React.FC<ProfileOptionItemProps> = ({
  icon: IconComp,
  iconBg,
  title,
  subtitle,
  onPress,
  rightContent,
}) => {
  return (
    <TouchableOpacity
      style={[styles.optionRow]}
      onPress={onPress}
      disabled={!onPress}>

      <View style={[styles.optionIconBg, { backgroundColor: iconBg }]}>
        <IconComp size={24} color="#4A90E2" weight="regular" />
      </View>
      <View style={styles.optionContent}>
        <Text style={styles.optionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.optionSubtitle}>{subtitle}</Text> : null}
      </View>
      {rightContent ?? (
        onPress ? (
          <CaretLeft
            size={20}
            color="#999"
            weight="bold"
            style={{ transform: [{ rotate: '180deg' }] }}
          />
        ) : null
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  optionRowLast: {
    borderBottomWidth: 0,
  },
  optionIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  optionSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
});

export default ProfileOptionItem;
