import React, { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { Body, Button, Card, Title } from '@/components/UI';
import { colors } from '@/theme';

export type TestStoreProduct = { id: string; title: string; price: string; period: string };

type Props = {
  visible: boolean;
  product: TestStoreProduct | null;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
};

export function TestStoreModal({ visible, product, onConfirm, onCancel }: Props) {
  const [processing, setProcessing] = useState(false);

  if (!product) return null;

  async function handleConfirm() {
    setProcessing(true);
    await onConfirm();
    setProcessing(false);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} testID="test-store-modal">
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <Title>Test Store</Title>
          <Body>
            Simulated purchase sheet for development and testing. No real payment is made and no store account is
            charged.
          </Body>
          <Card>
            <Body center>{product.title}</Body>
            <Body center>
              {product.price} / {product.period}
            </Body>
          </Card>
          <Button
            title={processing ? 'PROCESSING…' : 'CONFIRM PURCHASE'}
            onPress={handleConfirm}
            disabled={processing}
            testID="test-store-confirm"
          />
          <Button
            title="CANCEL"
            kind="secondary"
            onPress={onCancel}
            disabled={processing}
            testID="test-store-cancel"
          />
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  sheet: { width: '100%', maxWidth: 420, backgroundColor: colors.card, borderRadius: 22, padding: 20, gap: 12 },
});
