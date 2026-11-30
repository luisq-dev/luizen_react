import { router, Stack } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../components/ui';
import { colors, fonts } from '../src/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'No encontrado' }} />
      <View style={styles.container}>
        <Text style={styles.code}>404</Text>
        <Text style={styles.title}>Esta pantalla no existe</Text>
        <Text style={styles.message}>
          Puede que el enlace haya cambiado. Vuelve al inicio para seguir
          explorando el catálogo.
        </Text>
        <PrimaryButton
          label="Volver al inicio"
          icon="home-outline"
          onPress={() => router.replace('/')}
          style={{ marginTop: 24 }}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: colors.bg,
  },
  code: {
    fontFamily: fonts.bold,
    fontSize: 64,
    letterSpacing: -3,
    color: colors.surfaceHigh,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 21,
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 10,
    maxWidth: 300,
  },
});
