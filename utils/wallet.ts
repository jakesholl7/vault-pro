import { ethers } from 'ethers';
import * as SecureStore from './secureStorage';
import { networks } from '../config/networks';

// Load the stored wallet, creating and persisting one on first use.
export async function loadWallet(): Promise<ethers.Wallet | ethers.HDNodeWallet> {
  let key = await SecureStore.getItemAsync('privateKey');
  if (!key) {
    const created = ethers.Wallet.createRandom();
    await SecureStore.setItemAsync('privateKey', created.privateKey);
    key = created.privateKey;
  }
  return new ethers.Wallet(key);
}

export function getProvider(networkKey: string): ethers.JsonRpcProvider {
  return new ethers.JsonRpcProvider(networks[networkKey].rpc);
}
