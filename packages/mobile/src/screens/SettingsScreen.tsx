import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { colors, spacing, radius, typography, shadow } from '../theme';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'JPY'];
const LANGUAGES = [
  { label: 'Italiano', code: 'it' },
  { label: 'English', code: 'en' },
];

export default function SettingsScreen() {
  const [currency, setCurrency] = React.useState('EUR');
  const [language, setLanguage] = React.useState('it');
  const [darkMode, setDarkMode] = React.useState(false);
  const [notifications, setNotifications] = React.useState(true);

  const APP_VERSION = '1.0.0';

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Impostazioni</Text>
      </View>

      {/* Valuta */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Valuta predefinita</Text>
        <View style={styles.card}>
          {CURRENCIES.map((c, i) => (
            <TouchableOpacity
              key={c}
              style={[styles.row, i < CURRENCIES.length - 1 && styles.rowBorder]}
              onPress={() => setCurrency(c)}
            >
              <Text style={styles.rowLabel}>{c}</Text>
              {currency === c && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Lingua */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lingua</Text>
        <View style={styles.card}>
          {LANGUAGES.map((l, i) => (
            <TouchableOpacity
              key={l.code}
              style={[styles.row, i < LANGUAGES.length - 1 && styles.rowBorder]}
              onPress={() => setLanguage(l.code)}
            >
              <Text style={styles.rowLabel}>{l.label}</Text>
              {language === l.code && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Preferenze */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferenze</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.rowBorder]}>
            <View>
              <Text style={styles.rowLabel}>Modalità scura</Text>
              <Text style={styles.rowSub}>Segue le impostazioni del sistema</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={darkMode ? colors.primary : colors.textTertiary}
            />
          </View>
          <View style={styles.row}>
            <View>
              <Text style={styles.rowLabel}>Notifiche</Text>
              <Text style={styles.rowSub}>Promemoria e avvisi</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={notifications ? colors.primary : colors.textTertiary}
            />
          </View>
        </View>
      </View>

      {/* Info app */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informazioni</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Versione app</Text>
            <Text style={styles.rowValue}>{APP_VERSION}</Text>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Stack</Text>
            <Text style={styles.rowValue}>Expo 54 · SQLite</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Architettura</Text>
            <Text style={styles.rowValue}>DDD · Hexagonal</Text>
          </View>
        </View>
      </View>

      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    backgroundColor: colors.primary,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: spacing.xl,
  },
  headerTitle: { fontSize: typography.xxl, fontWeight: 'bold', color: colors.textInverse },

  section: { marginTop: spacing.xl, paddingHorizontal: spacing.xl },
  sectionTitle: {
    fontSize: typography.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: typography.md, color: colors.textPrimary },
  rowSub: { fontSize: typography.xs, color: colors.textTertiary, marginTop: 2 },
  rowValue: { fontSize: typography.sm, color: colors.textSecondary },
  checkmark: { fontSize: typography.lg, color: colors.primary, fontWeight: 'bold' },
});
