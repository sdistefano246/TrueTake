import { useState } from 'react';
import { Alert } from 'react-native';
import { Body, Button, Card, Screen, Title } from '@/components/UI';
import { TestStoreModal, type TestStoreProduct } from '@/components/TestStoreModal';
import { useAppStore } from '@/store/AppStore';
import type { PurchaseProductId } from '@/types';

const PRODUCTS: Record<PurchaseProductId, TestStoreProduct> = {
  plus_monthly: { id: 'plus_monthly', title: 'TrueTake Plus — Monthly', price: '$4.99', period: 'month' },
  plus_yearly: { id: 'plus_yearly', title: 'TrueTake Plus — Yearly', price: '$39.99', period: 'year' },
};

export default function Subscription() {
  const { entitlement, purchasePlus, restorePurchases } = useAppStore();
  const [pendingProduct, setPendingProduct] = useState<PurchaseProductId | null>(null);
  const isPlus = entitlement === 'plus';

  async function handleConfirm() {
    if (!pendingProduct) return;
    await purchasePlus(pendingProduct);
    setPendingProduct(null);
    Alert.alert('Welcome to TrueTake Plus', 'Your Plus entitlement is now active.');
  }

  async function handleRestore() {
    const restored = await restorePurchases();
    Alert.alert(
      restored ? 'Purchases restored' : 'No purchases found',
      restored
        ? 'Your TrueTake Plus entitlement is active.'
        : 'We could not find a previous purchase to restore.',
    );
  }

  return (
    <Screen>
      <Title>TrueTake Plus</Title>
      <Card success={isPlus}>
        <Body>
          {isPlus
            ? 'You are a TrueTake Plus member. Thank you for your support.'
            : 'Plus unlocks unlimited medications, 90-day history, caregiver alerts, and up to three caregivers.'}
        </Body>
        <Body>Entitlement: {entitlement}</Body>

        {!isPlus && (
          <>
            <Button
              title="PURCHASE MONTHLY — $4.99/mo"
              onPress={() => setPendingProduct('plus_monthly')}
              testID="purchase-monthly"
            />
            <Button
              title="PURCHASE YEARLY — $39.99/yr"
              kind="secondary"
              onPress={() => setPendingProduct('plus_yearly')}
              testID="purchase-yearly"
            />
          </>
        )}
        <Button
          title="RESTORE PURCHASES"
          kind="secondary"
          onPress={handleRestore}
          testID="restore-purchases"
        />
      </Card>

      <TestStoreModal
        visible={pendingProduct !== null}
        product={pendingProduct ? PRODUCTS[pendingProduct] : null}
        onConfirm={handleConfirm}
        onCancel={() => setPendingProduct(null)}
      />
    </Screen>
  );
}
