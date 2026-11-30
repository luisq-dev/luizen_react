import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { colors, fonts, radius } from '../src/theme';
import type { Serie } from '../src/types';

const COLUMNS = 5;
const GAP = 9;

export function EpisodeGrid({
  serie,
  active,
  isSeen,
  onSelect,
}: {
  serie: Serie;
  active?: number;
  isSeen: (chapter: number) => boolean;
  onSelect: (chapter: number) => void;
}) {
  const { width } = useWindowDimensions();
  const [visible, setVisible] = useState(60);

  const contentWidth = Math.min(width, 620) - 40;
  const itemWidth = (contentWidth - GAP * (COLUMNS - 1)) / COLUMNS;
  const total = serie.episodios;
  const shown = Math.min(visible, total);

  return (
    <View>
      <View style={styles.grid}>
        {Array.from({ length: shown }, (_, index) => index + 1).map((chapter) => {
          const seen = isSeen(chapter);
          const selected = active === chapter;

          return (
            <Pressable
              key={chapter}
              accessibilityRole="button"
              accessibilityLabel={`Capítulo ${chapter}${seen ? ', visto' : ''}`}
              onPress={() => onSelect(chapter)}
              style={({ pressed }) => [
                styles.item,
                { width: itemWidth },
                seen && styles.itemSeen,
                selected && styles.itemActive,
                pressed && { opacity: 0.7 },
              ]}>
              <Text
                style={[
                  styles.itemText,
                  seen && styles.itemTextSeen,
                  selected && styles.itemTextActive,
                ]}>
                {chapter}
              </Text>
              {seen ? (
                <View style={styles.check}>
                  <Ionicons name="checkmark" size={8} color={colors.bg} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {shown < total ? (
        <Pressable
          onPress={() => setVisible((value) => value + 60)}
          style={({ pressed }) => [styles.more, pressed && { opacity: 0.6 }]}>
          <Text style={styles.moreText}>
            Mostrar más capítulos ({total - shown})
          </Text>
          <Ionicons name="chevron-down" size={16} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  item: {
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemSeen: {
    backgroundColor: 'rgba(62,232,242,0.08)',
    borderColor: 'rgba(62,232,242,0.22)',
  },
  itemActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  itemText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    color: colors.text,
  },
  itemTextSeen: { color: colors.primary },
  itemTextActive: { color: '#04121A' },
  check: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  more: {
    marginTop: 14,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  moreText: {
    fontFamily: fonts.medium,
    fontSize: 12.5,
    color: colors.primary,
  },
});
