import fetch from 'node-fetch';

/**
 * Broadcasts a transaction hex string to mempool.space.
 *
 * @param txHex - The transaction in hex format.
 * @returns The transaction ID as a string.
 */

export const bitcoinRpc = {
    testnet: 'https://mempool.space/testnet4/api',
    mainnet: 'https://mempool.space/api',
  };

export async function pushTx(
    txHex: string
  ): Promise<string> {
    // Choose the endpoint based on network.
    const baseUrl = params.btcNetwork === "testnet" ? bitcoinRpc.testnet : bitcoinRpc.mainnet;
    const url = `${baseUrl}/tx`;
  
    // Broadcast the transaction via a POST request.
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: txHex,
    });
  
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error broadcasting transaction: ${errorText}`);
    }
  
    // The API returns the transaction ID as plain text.
    return await response.text();
  }
  