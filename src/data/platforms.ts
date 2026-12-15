import type { Platform, PlatformId } from "../types";

export const PLATFORMS: Record<PlatformId, Platform> = {
  etoro:   { id: "etoro",   name: "eToro",   color: "#2ee6a8", letter: "e", meta: "Stocks, ETFs & crypto · Popular Investors", copyTrading: true,  affiliateUrl: null },
  bybit:   { id: "bybit",   name: "Bybit",   color: "#f7a600", letter: "B", meta: "Crypto derivatives · lead traders",        copyTrading: true,  affiliateUrl: null },
  okx:     { id: "okx",     name: "OKX",     color: "#e8eef6", letter: "O", meta: "Crypto spot & futures · lead traders",      copyTrading: true,  affiliateUrl: null },
  bitget:  { id: "bitget",  name: "Bitget",  color: "#5aa9ff", letter: "B", meta: "Crypto futures · elite traders",            copyTrading: true,  affiliateUrl: null },
  binance: { id: "binance", name: "Binance", color: "#f0b90b", letter: "◆", meta: "Crypto futures · lead traders",             copyTrading: true,  affiliateUrl: null },
  axon:    { id: "axon",    name: "Axon Markets", color: "#f5c518", letter: "A", meta: "Forex, gold & CFDs · MT5 signal providers", copyTrading: true, affiliateUrl: null },
  moomoo:  { id: "moomoo",  name: "moomoo",  color: "#ff7a45", letter: "m", meta: "Stocks & ETFs · affiliate sign-up / learn", copyTrading: false, affiliateUrl: null },
};

export const PLATFORM_IDS = Object.keys(PLATFORMS) as PlatformId[];
