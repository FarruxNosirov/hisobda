import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';


const AuthHeader: React.FC = () => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.headerGradient, { paddingTop: insets.top }]}>
      <Image
        source={require('../imgs/logo.png')}
        style={styles.logoImage}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  logoImage: {
    width: 200,
    height: 200,
  },
  headerGradient: {
    alignItems: 'center',
    marginBottom: 40,
  },
});
export default AuthHeader;
