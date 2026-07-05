import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useServices } from '../context/ServiceContext';
import { AccountState } from '../domain/Account';
import { Money } from '../domain/Money';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'AddTransaction'>;

const TEST_USER_ID = 'test-user-123';

export default function AddTransactionScreen() {
  const navigation = useNavigation();
  const route = useRoute<Props['route']>();
  const { transactionRepository, accountRepository } = useServices();

  const [amount, setAmount] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [type, setType] = React.useState<'income' | 'expense'>('expense');
  const [selectedAccountId, setSelectedAccountId] = React.useState<string>(
    route.params?.accountId ?? ''
  );
  const [accounts, setAccounts] = React.useState<AccountState[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const loadAccounts = async () => {
      try {
        const data = await accountRepository.getAll();
        setAccounts(data);
        if (!selectedAccountId && data.length > 0) {
          setSelectedAccountId(data[0].id);
        }
      } catch (err) {
        console.error('AddTransaction load accounts error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAccounts();
  }, [accountRepository]);

  const handleSubmit = async () => {
    const amountNum = parseFloat(amount.replace(',', '.'));
    if (isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Errore', 'Inserisci un importo valido');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Errore', 'Inserisci una descrizione');
      return;
    }
    if (!selectedAccountId) {
      Alert.alert('Errore', 'Seleziona un conto');
      return;
    }

    setSaving(true);
    try {
      await transactionRepository.create({
        userId: TEST_USER_ID,
        accountId: selectedAccountId,
        categoryId: undefined,
        amount: new Money(amountNum, 'EUR'),
        type,
        description: description.trim(),
        date: new Date(),
      });
      navigation.goBack();
    } catch (err) {
      console.error('AddTransaction error:', err);
      Alert.alert('Errore', 'Impossibile aggiungere la transazione');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>

        {/* Tipo transazione */}
        <View style={styles.section}>
          <Text style={styles.label}>Tipo</Text>
          <View style={styles.typeRow}>
            <TouchableOpacity
              style={[styles.typeBtn, type === 'expense' && styles.typeBtnExpense]}
              onPress={() => setType('expense')}
            >
              <Text style={[styles.typeBtnText, type === 'expense' && styles.typeBtnTextActive]}>
                ↓ Spesa
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, type === 'income' && styles.typeBtnIncome]}
              onPress={() => setType('income')}
            >
              <Text style={[styles.typeBtnText, type === 'income' && styles.typeBtnTextActive]}>
                ↑ Entrata
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Importo */}
        <View style={styles.section}>
          <Text style={styles.label}>Importo (€)</Text>
          <TextInput
            style={[styles.input, styles.amountInput]}
            placeholder="0.00"
            placeholderTextColor={colors.textTertiary}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        {/* Descrizione */}
        <View style={styles.section}>
          <Text style={styles.label}>Descrizione</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Es: Spesa supermercato"
            placeholderTextColor={colors.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Selezione conto */}
        {accounts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.label}>Conto</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accountsScroll}>
              {accounts.map(acc => (
                <TouchableOpacity
                  key={acc.id}
                  style={[
                    styles.accountChip,
                    selectedAccountId === acc.id && styles.accountChipActive,
                  ]}
                  onPress={() => setSelectedAccountId(acc.id)}
                >
                  <Text style={[
                    styles.accountChipText,
                    selectedAccountId === acc.id && styles.accountChipTextActive,
                  ]}>
                    {acc.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {accounts.length === 0 && (
          <View style={styles.noAccountsWarning}>
            <Text style={styles.noAccountsText}>
              ⚠️ Nessun conto disponibile. Crea prima un conto dalla sezione "Conti".
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.submitButton,
            (saving || !selectedAccountId) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={saving || !selectedAccountId}
        >
          <Text style={styles.submitButtonText}>
            {saving ? 'Salvataggio...' : 'Aggiungi Transazione'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  content: { padding: spacing.xl },

  section: { marginBottom: spacing.xl },

  label: {
    fontSize: typography.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  typeRow: { flexDirection: 'row', gap: spacing.sm },
  typeBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
  },
  typeBtnExpense: { borderColor: colors.expense, backgroundColor: colors.expenseLight },
  typeBtnIncome: { borderColor: colors.income, backgroundColor: colors.incomeLight },
  typeBtnText: { fontSize: typography.md, fontWeight: '600', color: colors.textSecondary },
  typeBtnTextActive: { color: colors.textPrimary },

  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: typography.md,
    color: colors.textPrimary,
  },
  amountInput: { fontSize: typography.xxl, fontWeight: '700', textAlign: 'center', height: 64 },
  textArea: { height: 80, textAlignVertical: 'top' },

  accountsScroll: { flexGrow: 0 },
  accountChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  accountChipActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  accountChipText: { fontSize: typography.sm, fontWeight: '500', color: colors.textSecondary },
  accountChipTextActive: { color: colors.primary, fontWeight: '700' },

  noAccountsWarning: {
    backgroundColor: colors.transferLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  noAccountsText: { fontSize: typography.sm, color: colors.textPrimary },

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
