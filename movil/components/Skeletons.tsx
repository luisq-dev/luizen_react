import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from './ui';
import { colors } from '../src/theme';

export function HomeSkeleton() {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Skeleton style={{ width: 118, height: 30 }} />
        <Skeleton style={{ width: 42, height: 42, borderRadius: 21 }} />
      </View>
      <Skeleton style={{ height: 452, marginHorizontal: 20, borderRadius: 30 }} />
      <View style={styles.row}>
        <Skeleton style={{ width: 136, height: 196, borderRadius: 18 }} />
        <Skeleton style={{ width: 136, height: 196, borderRadius: 18 }} />
        <Skeleton style={{ width: 136, height: 196, borderRadius: 18 }} />
      </View>
      <Skeleton style={{ height: 18, width: 150, marginHorizontal: 20, marginTop: 28 }} />
      <View style={styles.row}>
        <Skeleton style={{ width: 136, height: 196, borderRadius: 18 }} />
        <Skeleton style={{ width: 136, height: 196, borderRadius: 18 }} />
        <Skeleton style={{ width: 136, height: 196, borderRadius: 18 }} />
      </View>
    </View>
  );
}

export function DetailSkeleton() {
  return (
    <View style={styles.wrap}>
      <Skeleton style={{ height: 320, borderRadius: 0 }} />
      <View style={styles.detailBody}>
        <Skeleton style={{ height: 24, width: '70%' }} />
        <Skeleton style={{ height: 14, width: '45%', marginTop: 12 }} />
        <Skeleton style={{ height: 80, marginTop: 22, borderRadius: 16 }} />
        <Skeleton style={{ height: 46, marginTop: 22, borderRadius: 14 }} />
        <Skeleton style={{ height: 120, marginTop: 12, borderRadius: 14 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, paddingTop: 56 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 26,
  },
  detailBody: { paddingHorizontal: 20, marginTop: 20 },
});
