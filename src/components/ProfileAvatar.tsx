import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ProfileAvatarProps {
  initial: string;
  size?: number;
}

const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  initial,
  size = 40,
}) => {
  return (
    <View style={[styles.profileAvatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.profileAvatarText, { fontSize: size * 0.45 }]}>
        {initial}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  profileAvatar: {
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    fontWeight: 'bold',
    color: '#4A90E2',
  },
});

export default ProfileAvatar;
