import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo, PrimaryButton, StatusDot } from '../../components/ui';
import { testApiUrl, useApp } from '../../src/store/AppContext';
import { colors, fonts, radius } from '../../src/theme';

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {description ? <Text style={styles.cardDescription}>{description}</Text> : null}
      <View style={styles.cardBody}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    apiUrl,
    mode,
    series,
    refresh,
    refreshing,
    changeApiUrl,
    stats,
    clearLibrary,
  } = useApp();

  const [draft, setDraft] = useState(apiUrl);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [draftSource, setDraftSource] = useState(apiUrl);

  if (apiUrl !== draftSource) {
    setDraftSource(apiUrl);
    setDraft(apiUrl);
  }

  const connected = mode === 'api';

  const handleTest = async () => {
    setTesting(true);
    const ok = await testApiUrl(draft.trim());
    setTesting(false);

    Alert.alert(
      ok ? 'API conectada' : 'Sin respuesta',
      ok
        ? 'La API respondió correctamente. Puedes guardar esta dirección.'
        : 'No se pudo conectar. Comprueba que la API esté encendida y que el móvil esté en la misma red Wi-Fi.'
    );
  };

  const handleSave = async () => {
    const clean = draft.trim();
    if (!clean) {
      Alert.alert('Dirección vacía', 'Escribe la URL de la API, por ejemplo http://192.168.1.10:8080');
      return;
    }

    setSaving(true);
    const reachable = await testApiUrl(clean);
    const saved = await changeApiUrl(clean);
    setSaving(false);

    if (!saved) {
      Alert.alert('URL inválida', 'Escribe una dirección válida que empiece por http:// o https://');
      return;
    }

    Alert.alert(
      reachable ? 'Conectado' : 'Modo local',
      reachable
        ? `Luizen está usando ${clean}`
        : 'La API no respondió, así que Luizen usará el catálogo incluido en la app hasta que esté disponible.'
    );
  };

  const confirmClear = () => {
    Alert.alert(
      'Borrar mi lista y progreso',
      'Se eliminarán los animes guardados y los capítulos marcados como vistos en este dispositivo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Borrar todo', style: 'destructive', onPress: clearLibrary },
      ]
    );
  };

  const openRepo = async () => {
    const url = 'https://github.com/ByteVictor/AnimeFLV-API';
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      Linking.openURL(url).catch(() => {});
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{
        paddingTop: insets.top + 10,
        paddingBottom: 140,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>Configuración</Text>
      <Text style={styles.title}>Ajustes</Text>
      <Text style={styles.subtitle}>
        Conecta Luizen con tu API y gestiona los datos de la app.
      </Text>

      <Card
        title="Conexión con la API"
        description="Luizen lee el catálogo de series desde AnimeFLV-API. La dirección se detecta sola a partir de la IP de tu equipo cuando usas Expo Go.">
        <View style={styles.statusRow}>
          <View style={styles.statusPill}>
            <StatusDot online={connected} />
            <Text style={styles.statusLabel}>
              {connected ? 'API conectada' : 'Modo local'}
            </Text>
          </View>
          <Text style={styles.statusHint}>
            {connected ? 'Catálogo remoto' : 'Catálogo incluido'}
          </Text>
        </View>

        <Text style={styles.inputLabel}>Dirección de la API</Text>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholder="http://192.168.1.10:8080"
          placeholderTextColor={colors.faint}
          selectionColor={colors.primary}
          style={styles.input}
        />
        <Text style={styles.hint}>
          Arranca la API con «npm run api» en la carpeta del proyecto y usa el puerto
          8080.
        </Text>

        <View style={styles.buttonRow}>
          <PrimaryButton
            label={saving ? 'Guardando…' : 'Conectar'}
            icon="link-outline"
            onPress={handleSave}
            style={{ flex: 1 }}
          />
          <Pressable
            accessibilityRole="button"
            onPress={handleTest}
            disabled={testing}
            style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.7 }]}>
            <Ionicons name="pulse" size={17} color={colors.text} />
            <Text style={styles.secondaryText}>
              {testing ? 'Probando…' : 'Probar'}
            </Text>
          </Pressable>
        </View>
      </Card>

      <Card title="Catálogo" description="Estado de los datos que muestra la app.">
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{series.length}</Text>
            <Text style={styles.statLabel}>Series</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {series.reduce((total, item) => total + item.episodios, 0)}
            </Text>
            <Text style={styles.statLabel}>Capítulos</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.chapters}</Text>
            <Text style={styles.statLabel}>Vistos</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={refresh}
          disabled={refreshing}
          style={({ pressed }) => [styles.outlineButton, pressed && { opacity: 0.7 }]}>
          <Ionicons
            name={refreshing ? 'sync' : 'refresh'}
            size={17}
            color={colors.primary}
          />
          <Text style={styles.outlineButtonText}>
            {refreshing ? 'Sincronizando…' : 'Volver a cargar desde la API'}
          </Text>
        </Pressable>
      </Card>

      <Card
        title="Mis datos"
        description="La lista y el progreso se guardan únicamente en este dispositivo.">
        <View style={styles.dataRow}>
          <View style={styles.dataItem}>
            <Ionicons name="bookmark-outline" size={17} color={colors.muted} />
            <Text style={styles.dataText}>{stats.series} guardadas</Text>
          </View>
          <View style={styles.dataItem}>
            <Ionicons name="checkmark-done-outline" size={17} color={colors.muted} />
            <Text style={styles.dataText}>{stats.chapters} vistas</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={confirmClear}
          style={({ pressed }) => [styles.dangerButton, pressed && { opacity: 0.7 }]}>
          <Ionicons name="trash-outline" size={16} color={colors.danger} />
          <Text style={styles.dangerText}>Borrar mi lista y progreso</Text>
        </Pressable>
      </Card>

      <View style={styles.about}>
        <Logo size="lg" />
        <Text style={styles.aboutVersion}>Versión 1.0.0 · Expo SDK 57</Text>
        <Text style={styles.aboutText}>
          Luizen es un cliente para explorar el catálogo de AnimeFLV-API, guardar
          tus series favoritas y seguir tus capítulos.
        </Text>

        <Pressable
          onPress={openRepo}
          style={({ pressed }) => [styles.linkRow, pressed && { opacity: 0.6 }]}>
          <Ionicons name="logo-github" size={16} color={colors.muted} />
          <Text style={styles.linkText}>AnimeFLV-API · ByteVictor</Text>
          <Ionicons name="open-outline" size={14} color={colors.faint} />
        </Pressable>

        <Text style={styles.legal}>
          Luizen no aloja ningún vídeo. Los capítulos se abren desde su fuente
          original y requieren conexión a internet.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 30,
    letterSpacing: -1,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    marginTop: 8,
    marginBottom: 22,
    maxWidth: 320,
  },
  card: {
    padding: 18,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  cardTitle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    letterSpacing: -0.3,
    color: colors.text,
  },
  cardDescription: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.faint,
    marginTop: 6,
  },
  cardBody: { marginTop: 16 },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusLabel: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.text,
  },
  statusHint: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: colors.faint,
  },
  inputLabel: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.faint,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.border,
    fontFamily: fonts.medium,
    fontSize: 13.5,
    color: colors.text,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    lineHeight: 16,
    color: colors.faint,
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  secondary: {
    height: 52,
    paddingHorizontal: 18,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    color: colors.text,
  },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 3,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 20,
    letterSpacing: -0.5,
    color: colors.text,
  },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.faint,
  },
  outlineButton: {
    height: 46,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(62,232,242,0.28)',
    backgroundColor: colors.primarySoft,
  },
  outlineButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.primary,
  },
  dataRow: { flexDirection: 'row', gap: 18, marginBottom: 16 },
  dataItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dataText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  dangerButton: {
    height: 46,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,107,107,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,107,107,0.22)',
  },
  dangerText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.danger,
  },
  about: {
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 10,
  },
  aboutVersion: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.faint,
    marginTop: 14,
  },
  aboutText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 12,
    maxWidth: 300,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkText: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.muted,
  },
  legal: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 15,
    color: colors.faint,
    textAlign: 'center',
    marginTop: 20,
    maxWidth: 300,
  },
});
