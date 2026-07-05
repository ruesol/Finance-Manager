import React from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useServices } from '@/context/ServiceContext';
import { Account } from '@/domain/Account';
import { Money } from '@/domain/Money';
import { getCategoriesByType } from '@/domain/Category';
import { useColors } from '@/hooks/useColors';

export default function AddTransactionScreen() {
  const colors = useColors();
  const router = useRouter();
  const { transactionRepository, accountRepository } = useServices();

  const [type, setType] = React.useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [selectedAccountId, setSelectedAccountId] = React.useState('');
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<string | undefined>(undefined);
  const [accounts, setAccounts] = React.useState<Account[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const categories = getCategoriesByType(type);

  React.useEffect(() => {
    setSelectedCategoryId(categories[0]?.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  React.useEffect(() => {
    accountRepository.getAll().then(data => {
      setAccounts(data);
      if (data.length > 0) setSelectedAccountId(data[0].id);
      setLoading(false);
    });
  }, [accountRepository]);

  const handleSubmit = async () => {
    const num = parseFloat(amount.replace(',', '.'));
    if (isNaN(num) || num <= 0) {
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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await transactionRepository.create({
        accountId: selectedAccountId,
        amount: Money.fromMajor(num, 'EUR'),
        type,
        description: description.trim(),
        categoryId: selectedCategoryId,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert('Errore', 'Impossibile aggiungere la transazione');
    } finally {
      setSaving(false);
    }
  };

  const s = makeStyles(colors);

  if (loading) return <View style={[s.container, s.centered]}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <ScrollView style={s.container} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={s.content}>

        {/* Type toggle */}
        <View style={s.typeRow}>
          <TouchableOpacity
            style={[s.typeBtn, type === 'expense' && { borderColor: colors.expense, backgroundColor: colors.destructiveLight }]}
            onPress={() => setType('expense')}
          >
            <Feather name="arrow-down" size={16} color={type === 'expense' ? colors.expense : colors.mutedForeground} />
            <Text style={[s.typeBtnText, { color: type === 'expense' ? colors.expense : colors.mutedForeground }]}>Spesa</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.typeBtn, type === 'income' && { borderColor: colors.income, backgroundColor: colors.incomeLight }]}
            onPress={() => setType('income')}
          >
            <Feather name="arrow-up" size={16} color={type === 'income' ? colors.income : colors.mutedForeground} />
            <Text style={[s.typeBtnText, { color: type === 'income' ? colors.income : colors.mutedForeground }]}>Entrata</Text>
          </TouchableOpacity>
        </View>

        {/* Amount */}
        <View style={s.field}>
          <Text style={s.label}>Importo (€)</Text>
          <TextInput
            style={[s.input, s.amountInput]}
            placeholder="0.00"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        {/* Description */}
        <View style={s.field}>
          <Text style={s.label}>Descrizione</Text>
          <TextInput
            style={[s.input, s.textArea]}
            placeholder="Es: Spesa supermercato"
            placeholderTextColor={colors.mutedForeground}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Account selector */}
        {accounts.length > 0 && (
          <View style={s.field}>
            <Text style={s.label}>Conto</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {accounts.map(acc => (
                  <TouchableOpacity
                    key={acc.id}
                    style={[s.chip, selectedAccountId === acc.id && s.chipActive]}
                    onPress={() => setSelectedAccountId(acc.id)}
                  >
                    <Text style={[s.chipText, selectedAccountId === acc.id && s.chipTextActive]}>
                      {acc.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {accounts.length === 0 && (
          <View style={s.warning}>
            <Feather name="alert-triangle" size={16} color="#92400E" />
            <Text style={s.warningText}>Crea prima un conto dalla sezione "Conti"</Text>
          </View>
        )}

        {/* Category selector */}
        <View style={s.field}>
          <Text style={s.label}>Categoria</Text>
          <View style={s.categoryGrid}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  s.categoryChip,
                  selectedCategoryId === cat.id && { borderColor: cat.color, backgroundColor: cat.color + '1A' },
                ]}
                onPress={() => setSelectedCategoryId(cat.id)}
              >
                <Feather
                  name={cat.icon as any}
                  size={14}
                  color={selectedCategoryId === cat.id ? cat.color : colors.mutedForeground}
                />
                <Text
                  style={[
                    s.categoryChipText,
                    selectedCategoryId === cat.id && { color: cat.color, fontWeight: '700' },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[s.btn, (saving || !selectedAccountId) && s.btnDisabled]}
          onPress={handleSubmit}
          disabled={saving || !selectedAccountId}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text style={s.btnText}>Aggiungi Transazione</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    centered: { justifyContent: 'center', alignItems: 'center' },
    content: { padding: 20 },
    typeRow: { flexDirection: 'row' as const, gap: 12, marginBottom: 24 },
    typeBtn: {
      flex: 1, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
      gap: 8, padding: 14, borderRadius: 12, backgroundColor: colors.card,
      borderWidth: 2, borderColor: colors.border,
    },
    typeBtnText: { fontSize: 15, fontWeight: '600' as const },
    field: { marginBottom: 20 },
    label: { fontSize: 12, fontWeight: '600' as const, color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
    input: {
      backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
      borderRadius: 12, padding: 14, fontSize: 16, color: colors.text,
    },
    amountInput: { fontSize: 28, fontWeight: '700' as const, textAlign: 'center' as const, height: 72 },
    textArea: { height: 80, textAlignVertical: 'top' as const },
    chip: {
      paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
      backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border,
    },
    chipActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
    chipText: { fontSize: 13, fontWeight: '500' as const, color: colors.mutedForeground },
    chipTextActive: { color: colors.primary, fontWeight: '700' as const },
    categoryGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 },
    categoryChip: {
      flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6,
      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
      backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border,
    },
    categoryChipText: { fontSize: 12, fontWeight: '500' as const, color: colors.mutedForeground },
    warning: {
      flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8,
      backgroundColor: '#FEF3C7', borderRadius: 10, padding: 12, marginBottom: 20,
    },
    warningText: { fontSize: 13, color: '#92400E' },
    btn: {
      backgroundColor: colors.primary, padding: 16, borderRadius: 14,
      alignItems: 'center' as const, marginTop: 8,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
    },
    btnDisabled: { backgroundColor: colors.mutedForeground },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '700' as const },
  });
