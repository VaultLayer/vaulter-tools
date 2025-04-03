/**
 * RPC URLs configuration mapping for different blockchain networks.
 * Provides predefined RPC URLs with multiple options per supported chain.
 *
 * @property core - Core blockchain RPC URLs
 * @property bob - Bob blockchain RPC URLs
 * @property bitlayer - Bitlayer blockchain RPC URLs
 */
export const RPC_URL_CONFIG: Record<string, readonly string[]> = {
    bob: [
      "https://rpc.gobob.xyz/",
      "https://bob-mainnet.public.blastapi.io",
    ],
    bitlayer: [
      "https://rpc.bitlayer.org",
      "https://rpc.bitlayer-rpc.com",
      "https://rpc.ankr.com/bitlayer",
    ],
  };
  
  /**
   * Fetches a random RPC URL for the specified blockchain network.
   * Falls back to Lit.Actions.getRpcUrl if no predefined URLs are available.
   *
   * @param {string} chain - Identifier for the blockchain network (any supported by Lit.Actions).
   * @returns {Promise<string>} - A randomly selected RPC URL.
   */
  export const getRandomRpcUrl = async (chain: string) => {
    let rpcUrls = RPC_URL_CONFIG[chain];
  
    if (!rpcUrls?.length) {
      const fallbackUrl = await Lit.Actions.getRpcUrl({ chain: chain });
      rpcUrls = fallbackUrl ? [fallbackUrl] : [];
    }
  
    if (!rpcUrls.length) {
      throw new Error(`No RPC URLs found for chain ${chain}`);
    }
  
    return rpcUrls[Math.floor(Math.random() * rpcUrls.length)];
  }