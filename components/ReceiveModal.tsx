import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { networks } from '../config/networks';
import { useVault } from '../contexts/VaultContext';

interface ReceiveModalProps {
  visible: boolean;
  address: string;
  onClose: () => void;
}

const ReceiveModal: React.FC<ReceiveModalProps> = ({ visible, address, onClose }) => {
  const { currentNetwork } = useVault();
  const [copied, setCopied] = useState(false);
  const net = networks[currentNetwork];

  useEffect(() => {
    if (!visible) setCopied(false);
  }, [visible]);

  const copyAddress = async () => {
    await Clipboard.setStringAsync(address);
    setCopied(true);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <TouchableOpacity style={styles.backdropTouch} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Receive {net.nativeCurrency}</Text>
          <Text style={styles.subtitle}>
            Send only {net.nativeCurrency} on {net.name} to this address
          </Text>

          <View style={styles.qrWrap} testID="receive-qr">
            {address ? (
              <QRCode value={address} size={180} backgroundColor="#FFFFFF" color="#0A0A0F" />
            ) : null}
          </View>

          <TouchableOpacity style={styles.addressBox} onPress={copyAddress} activeOpacity={0.7}>
            <Text style={styles.addressText}>{address}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.copyBtn} onPress={copyAddress} activeOpacity={0.8}>
            <Text style={styles.copyBtnText}>{copied ? '✓ Copied' : 'Copy Address'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  backdropTouch: { flex: 1 },
  sheet: {
    backgroundColor: '#12121A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2A2A3A',
    marginBottom: 16,
  },
  title: { color: '#FFF', fontSize: 20, fontWeight: '700', marginBottom: 6 },
  subtitle: { color: '#8B8BA7', fontSize: 13, marginBottom: 20, textAlign: 'center' },
  qrWrap: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    marginBottom: 20,
  },
  addressBox: {
    backgroundColor: '#0A0A0F',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#2A2A3A',
    marginBottom: 16,
    width: '100%',
  },
  addressText: {
    color: '#8B8BA7',
    fontSize: 12,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  copyBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  copyBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  closeBtn: { paddingVertical: 10 },
  closeBtnText: { color: '#8B8BA7', fontSize: 14 },
});

export default ReceiveModal;
