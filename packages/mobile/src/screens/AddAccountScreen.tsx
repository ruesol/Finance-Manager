import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useServices } from '../context/ServiceContext';
import { AccountType } from '../domain/Account';
import { Money } from '../domain/Money';
import { colors, spacing, radius, typography, shadow } from '../theme';

const ACCOUNT_TYPES: { label: string; value: AccountType; icon: string }[] = [
  { label: 'Conto Corrente', value: AccountType.Checking, icon: '🏦' },
  { label: 'Risparmio', value: AccountType.Savings, icon: '🐷' },
  { label: 'Portafoglio', value: AccountType.Wallet, icon: '👛' },
  { label: 'Investimento', value: AccountType.Investment, icon: '📈' },
  { label: 'Carta Credito', value: AccountType.CreditCard, icon: '💳' },
];

export default function AddAccountScreen() {
  const navigation = useNavigation();
  const { accountRepository } = useServices();

  const [name, setName] = React.useState('');
  const [type, setType] = React.useState<AccountType>(AccountType.Checking);
  const [balance, setBalance] = React.useState('0');
  const [currency, setCurrency] = React.useState('EUR');
  const [description, setDescription] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Errore', 'Inserisci un nome per il conto');
      return;
    }
    const balanceNum = parseFloat(balance.replace(',', '.'));
    if (isNaN(balanceNum)) {
      Alert.alert('Errore', 'Inserisci un saldo valido');
      return;
    }

    setLoading(true);
    try {
      await accountRepository.create({
        name: name.trim(),
        type,
        balance: new Money(balanceNum, currency),
        currency,
        description: description.trim() || undefined,
      });
      navigation.goBack();
    } catch (err) {
      console.error('AddAccount error:', err);
      Alert.alert('Errore', 'Impossibile creare il conto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>

        <View style={styles.section}>
          <Text style={styles.label}>Nome del conto *</Text>
          <TextInput
            style={styles.input}
            placeholder="Es: Conto BancoPosta"
            placeholderTextColor={colors.textTertiary}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Tipo di conto</Text>
          <View style={styles.typeGrid}>
            {ACCOUNT_TYPES.map(t => (
              <TouchableOpacity
                key={t.value}
                style={[styles.typeOption, type === t.value && styles.typeOptionActive]}
                onPress={() => setType(t.value)}
              >
                <Text style={styles.typeIcon}>{t.icon}</Text>
                <Text style={[styles.typeLabel, type === t.value && styles.typeLabelActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.section, { flex: 2, marginRight: spacing.sm }]}>
            <Text style={styles.label}>Saldo iniziale</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor={colors.textTertiary}
              keyboardType="decimal-pad"
              value={balance}
              onChangeText={setBalance}
            />
          </View>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.label}>Valuta</Text>
            <TextInput
              style={[styles.input, { textTransform: 'uppercase' }]}
              placeholder="EUR"
              placeholderTextColor={colors.textTertiary}
              value={currency}
              onChangeText={v => setCurrency(v.toUpperCase())}
              maxLength={3}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Descrizione (opzionale)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Note aggiuntive..."
            placeholderTextColor={colors.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Salvataggio...' : 'Crea Conto'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl },

  section: { marginBottom: spacing.xl },
  row: { flexDirection: 'row', marginBottom: 0 },

  label: {
    fontSize: typography.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: typography.md,
    color: colors.textPrimary,
  },
  textArea: { height: 80, textAlignVertical: 'top' },

  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    marginBottom: spacing.xs,
  },
  typeOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  typeIcon: { fontSize: 18, marginRight: spacing.xs },
  typeLabel: { fontSize: typography.sm, fontWeight: '500', color: colors.textSecondary },
  typeLabelActive: { color: colors.primary, fontWeight: '700' },

  submitButton: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginTop: spacing.sm,
    ...shadow.md,
  },
  submitButtonDisabled: { backgroundColor: colors.textTertiary },
  submitButtonText: { color: colors.textInverse, fontSize: typography.md, fontWeight: '700' },
});
