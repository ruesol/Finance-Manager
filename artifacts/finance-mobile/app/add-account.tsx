import React from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useServices } from '@/context/ServiceContext';
import { AccountType, ACCOUNT_TYPE_LABELS } from '@/domain/Account';
import { Money } from '@/domain/Money';
import { useColors } from '@/hooks/useColors';

const TYPES: AccountType[] = [
  AccountType.Checking, AccountType.Savings, AccountType.Wallet,
  AccountType.Investment, AccountType.CreditCard,
];

const TYPE_ICONS: Record<AccountType, string> = {
  [AccountType.Checking]: 'credit-card',
  [AccountType.Savings]: 'percent',
  [AccountType.Wallet]: 'shopping-bag',
  [AccountType.Investment]: 'trending-up',
  [AccountType.CreditCard]: 'credit-card',
};

export default function AddAccountScreen() {
  const colors = useColors();
  const router = useRouter();
  const { accountRepository } = useServices();

  const [name, setName] = React.useState('');
  const [type, setType] = React.useState<AccountType>(AccountType.Checking);
  const [balance, setBalance] = React.useState('0');
  const [currency, setCurrency] = React.useState('EUR');
  const [description, setDescription] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) { Alert.alert('Errore', 'Nome obbligatorio'); return; }
    const num = parseFloat(balance.replace(',', '.'));
    if (isNaN(num)) { Alert.alert('Errore', 'Saldo non valido'); return; }
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await accountRepository.create({
        name: name.trim(), type,
        balance: Money.fromMajor(num, currency), currency,
        description: description.trim() || undefined,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert('Errore', 'Impossibile creare il conto');
    } finally {
      setSaving(false);
    }
  };

  const s = makeStyles(colors);

  return (
    <ScrollView style={s.container} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={s.content}>

        <View style={s.field}>
          <Text style={s.label}>Nome del conto *</Text>
          <TextInput style={s.input} placeholder="Es: Conto BancoPosta" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} />
        </View>

        <View style={s.field}>
          <Text style={s.label}>Tipo</Text>
          <View style={s.typeGrid}>
            {TYPES.map(t => (
              <TouchableOpacity
                key={t}
                style={[s.typeOption, type === t && s.typeOptionActive]}
                onPress={() => setType(t)}
              >
                <Feather name={TYPE_ICONS[t] as any} size={16} color={type === t ? colors.primary : colors.mutedForeground} />
                <Text style={[s.typeOptionText, type === t && s.typeOptionTextActive]}>
                  {ACCOUNT_TYPE_LABELS[t]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.row}>
          <View style={[s.field, { flex: 2, marginRight: 10 }]}>
            <Text style={s.label}>Saldo iniziale</Text>
            <TextInput style={s.input} placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" value={balance} onChangeText={setBalance} />
          </View>
          <View style={[s.field, { flex: 1 }]}>
            <Text style={s.label}>Valuta</Text>
            <TextInput style={[s.input, { textTransform: 'uppercase' }]} placeholder="EUR" placeholderTextColor={colors.mutedForeground} value={currency} onChangeText={v => setCurrency(v.toUpperCase())} maxLength={3} />
          </View>
        </View>

        <View style={s.field}>
          <Text style={s.label}>Descrizione (opzionale)</Text>
          <TextInput style={[s.input, s.textArea]} placeholder="Note aggiuntive..." placeholderTextColor={colors.mutedForeground} value={description} onChangeText={setDescription} multiline numberOfLines={3} />
        </View>

        <TouchableOpacity style={[s.btn, saving && s.btnDisabled]} onPress={handleSubmit} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Crea Conto</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20 },
    field: { marginBottom: 20 },
    row: { flexDirection: 'row' as const },
    label: { fontSize: 12, fontWeight: '600' as const, color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
    input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, fontSize: 15, color: colors.text },
    textArea: { height: 80, textAlignVertical: 'top' as const },
    typeGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 },
    typeOption: {
      flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6,
      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
      backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border,
    },
    typeOptionActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
    typeOptionText: { fontSize: 12, fontWeight: '500' as const, color: colors.mutedForeground },
    typeOptionTextActive: { color: colors.primary, fontWeight: '700' as const },
    btn: {
      backgroundColor: colors.primary, padding: 16, borderRadius: 14, alignItems: 'center' as const, marginTop: 8,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
    },
    btnDisabled: { backgroundColor: colors.mutedForeground },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '700' as const },
  });
