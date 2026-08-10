import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import HomeHeader from '../../../components/HomeHeader';
import SummaryCards from '../../../components/SummaryCards';
import TransactionList from '../../../components/TransactionList';
import TransactionDetailModal from '../../../components/TransactionDetailModal';
import { useHomeScreen, Transaction } from './useHomeScreen';
import { usePullRefresh } from '../../../hooks/usePullRefresh';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import {
  manualTransferToSavings,
  confirmTransferToSavings,
} from '../../../database/savingsService';
import { deleteTransaction } from '../../../database/transactionService';
import {
  formatInput,
  parseAmount,
  formatAmount,
} from '../../../utils/moneyHelpers';

const HomeScreen: React.FC = () => {
  const {
    userName,
    totalBalance,
    thisMonthExpenses,
    thisMonthIncome,
    totalSavings,
    transferStatus,
    transferBalance,
    transactions,
    loading,
    reload,
  } = useHomeScreen();

  const { refreshing, onRefresh } = usePullRefresh(reload);
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [showSavingsModal, setShowSavingsModal] = useState(false);
  const [showTransferPrompt, setShowTransferPrompt] = useState(
    transferStatus === 'ask',
  );
  const [savingsAmount, setSavingsAmount] = useState('');
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const handleConfirmTransfer = () => {
    if (!user) return;
    confirmTransferToSavings(user.id);
    setShowTransferPrompt(false);
    reload();
  };

  const handleManualSave = () => {
    const amount = parseAmount(savingsAmount);
    if (!amount || amount <= 0 || !user) {
      Alert.alert(t('common.error'), t('home.transfer_invalid_amount'));
      return;
    }
    const available = thisMonthIncome - thisMonthExpenses;
    if (amount > available) {
      Alert.alert(
        t('common.error'),
        t('home.transfer_insufficient', {
          amount: formatAmount(available),
        }),
      );
      return;
    }
    manualTransferToSavings(user.id, amount);
    setSavingsAmount('');
    setShowSavingsModal(false);
    reload();
  };

  if (loading) {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
        <View style={[styles.container, styles.loadingContainer]}>
          <ActivityIndicator size="large" color="#4A90E2" />
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      <View style={styles.container}>
        <HomeHeader
          userName={userName}
          totalBalance={totalBalance}
          userInitial={userName[0]?.toUpperCase() || 'F'}
        />
        <SummaryCards
          thisMonthExpenses={thisMonthExpenses}
          thisMonthIncome={thisMonthIncome}
          totalSavings={totalSavings}
          onSavingsPress={() => navigation.navigate('Savings' as never)}
        />

        {showTransferPrompt && transferBalance > 0 && (
          <View style={styles.transferBanner}>
            <Text style={styles.transferBannerTitle}>
              {t('home.transfer_prompt_title')}
            </Text>
            <Text style={styles.transferBannerText}>
              {t('home.transfer_prompt_text', {
                amount: formatAmount(transferBalance),
              })}
            </Text>
            <Text style={styles.transferBannerHint}>
              {t('home.transfer_prompt_hint')}
            </Text>
            <View style={styles.transferBannerButtons}>
              <TouchableOpacity
                style={styles.transferBannerNo}
                onPress={() => setShowTransferPrompt(false)}
              >
                <Text style={styles.transferBannerNoText}>
                  {t('home.transfer_later')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.transferBannerYes}
                onPress={handleConfirmTransfer}
              >
                <Text style={styles.transferBannerYesText}>
                  {t('home.transfer_yes')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {totalBalance > 0 && (
          <TouchableOpacity
            style={styles.savingsButton}
            onPress={() => setShowSavingsModal(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.savingsButtonText}>
              {t('home.transfer_to_savings')}
            </Text>
          </TouchableOpacity>
        )}

        <TransactionList
          transactions={transactions}
          onTransactionPress={setSelectedTransaction}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      </View>

      <TransactionDetailModal
        transaction={selectedTransaction}
        visible={selectedTransaction !== null}
        onClose={() => setSelectedTransaction(null)}
        onDelete={id => {
          deleteTransaction(Number(id));
          setSelectedTransaction(null);
          reload();
        }}
      />

      <Modal
        visible={showSavingsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSavingsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t('home.transfer_to_savings')}
            </Text>
            <Text style={styles.modalSubtitle}>
              {t('home.transfer_available', {
                amount: formatAmount(thisMonthIncome - thisMonthExpenses),
              })}
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder={t('home.transfer_amount_placeholder')}
              keyboardType="numeric"
              value={savingsAmount}
              onChangeText={v => setSavingsAmount(formatInput(v))}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => {
                  setShowSavingsModal(false);
                  setSavingsAmount('');
                }}
              >
                <Text style={styles.modalCancelText}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirm}
                onPress={handleManualSave}
              >
                <Text style={styles.modalConfirmText}>
                  {t('home.transfer_confirm')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  transferBanner: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFF8E1',
    borderWidth: 1,
    borderColor: '#FFD54F',
  },
  transferBannerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F57F17',
    marginBottom: 4,
  },
  transferBannerText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 2,
  },
  transferBannerHint: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
  },
  transferBannerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  transferBannerNo: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  transferBannerNoText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  transferBannerYes: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  transferBannerYesText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  savingsButton: {
    marginHorizontal: 20,
    marginBottom: 15,
    backgroundColor: '#8B5CF6',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  savingsButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '85%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 18,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  modalConfirm: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default HomeScreen;
