import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Switch, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useColors } from '@/hooks/useColors';
import { useServices } from '@/context/ServiceContext';
import { transactionsToCsv } from '@/domain/CsvExport';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];
const LANGUAGES = [{ label: 'Italiano', code: 'it' }, { label: 'English', code: 'en' }];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactionRepository, accountRepository } = useServices();
  const [currency, setCurrency] = React.useState('EUR');
  const [language, setLanguage] = React.useState('it');
  const [darkMode, setDarkMode] = React.useState(false);
  const [notifications, setNotifications] = React.useState(true);
  const [exporting, setExporting] = React.useState(false);

  const isWeb = Platform.OS === 'web';
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const [transactions, accounts] = await Promise.all([
        transactionRepository.getAll(),
        accountRepository.getAll(),
      ]);
      if (transactions.length === 0) {
        Alert.alert('Nessun dato', 'Non ci sono transazioni da esportare');
        return;
      }
      const csv = transactionsToCsv(transactions, accounts);
      const fileUri = `${FileSystem.cacheDirectory}transazioni_${Date.now()}.csv`;
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: 'utf8' });

      if (isWeb) {
        Alert.alert('Export completato', 'Il file CSV è stato generato');
        return;
      }
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'Esporta transazioni' });
      } else {
        Alert.alert('Export completato', `File salvato in ${fileUri}`);
      }
    } catch {
      Alert.alert('Errore', 'Impossibile esportare le transazioni');
    } finally {
      setExporting(false);
    }
  };

  const s = makeStyles(colors, topPad);

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: bottomPad + 24 }}>
      <View style={s.hero}>
        <Text style={s.heroTitle}>Impostazioni</Text>
      </View>

      <Section title="Valuta" colors={colors}>
        {CURRENCIES.map((c, i) => (
          <Row key={c} last={i === CURRENCIES.length - 1} colors={colors} onPress={() => setCurrency(c)}>
            <Text style={s.rowLabel}>{c}</Text>
            {currency === c && <Feather name="check" size={18} color={colors.primary} />}
          </Row>
        ))}
      </Section>

      <Section title="Lingua" colors={colors}>
        {LANGUAGES.map((l, i) => (
          <Row key={l.code} last={i === LANGUAGES.length - 1} colors={colors} onPress={() => setLanguage(l.code)}>
            <Text style={s.rowLabel}>{l.label}</Text>
            {language === l.code && <Feather name="check" size={18} color={colors.primary} />}
          </Row>
        ))}
      </Section>

      <Section title="Preferenze" colors={colors}>
        <Row last={false} colors={colors}>
          <View>
            <Text style={s.rowLabel}>Modalità scura</Text>
            <Text style={s.rowSub}>Segue le impostazioni di sistema</Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: colors.border, true: colors.accentForeground + '66' }}
            thumbColor={darkMode ? colors.primary : colors.mutedForeground}
          />
        </Row>
        <Row last colors={colors}>
          <View>
            <Text style={s.rowLabel}>Notifiche</Text>
            <Text style={s.rowSub}>Promemoria e avvisi</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: colors.border, true: colors.accentForeground + '66' }}
            thumbColor={notifications ? colors.primary : colors.mutedForeground}
          />
        </Row>
      </Section>

      <Section title="Dati" colors={colors}>
        <TouchableOpacity
          style={s.exportBtn}
          onPress={handleExportCsv}
          disabled={exporting}
          activeOpacity={0.7}
        >
          {exporting
            ? <ActivityIndicator color={colors.primary} />
            : <Feather name="download" size={16} color={colors.primary} />}
          <Text style={s.exportBtnText}>
            {exporting ? 'Esportazione...' : 'Esporta transazioni (CSV)'}
          </Text>
        </TouchableOpacity>
      </Section>

      <Section title="Informazioni" colors={colors}>
        <Row last={false} colors={colors}>
          <Text style={s.rowLabel}>Versione</Text>
          <Text style={s.rowValue}>1.1.0</Text>
        </Row>
        <Row last={false} colors={colors}>
          <Text style={s.rowLabel}>Architettura</Text>
          <Text style={s.rowValue}>DDD · Hexagonal</Text>
        </Row>
        <Row last colors={colors}>
          <Text style={s.rowLabel}>Persistenza</Text>
          <Text style={s.rowValue}>AsyncStorage</Text>
        </Row>
      </Section>
    </ScrollView>
  );
}

function Section({ title, children, colors }: { title: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={{ marginBottom: 20, paddingHorizontal: 20 }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
        {title}
      </Text>
      <View style={{ backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 }}>
        {children}
      </View>
    </View>
  );
}

function Row({ children, last, colors, onPress }: { children: React.ReactNode; last: boolean; colors: any; onPress?: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={{
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 16, paddingVertical: 14,
        borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border,
      }}
    >
      {children}
    </TouchableOpacity>
  );
}

const makeStyles = (colors: ReturnType<typeof useColors>, topPad: number) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    hero: {
      backgroundColor: colors.primary, paddingTop: topPad + 16,
      paddingBottom: 24, paddingHorizontal: 20, marginBottom: 20,
    },
    heroTitle: { fontSize: 28, fontWeight: '700' as const, color: '#fff' },
    rowLabel: { fontSize: 15, color: '#111827' },
    rowSub: { fontSize: 12, color: '#6B7280', marginTop: 2 },
    rowValue: { fontSize: 14, color: '#6B7280' },
    exportBtn: {
      flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
      gap: 8, paddingVertical: 14, paddingHorizontal: 16,
    },
    exportBtnText: { fontSize: 15, fontWeight: '600' as const, color: colors.primary },
  });
