import { PricingApi } from '@/features/pricing/api/pricing-api';
import type {
  PriceHistoryItem,
  PriceItem,
  PriceTableQuery,
  PriceTableResponse,
  UpsertPricePayload,
} from '@/features/pricing/types';

function friendlyErrorMessage(error: unknown, fallback: string): string {
  if (
    error &&
    typeof error === 'object' &&
    'response' in error &&
    error.response &&
    typeof error.response === 'object' &&
    'data' in error.response &&
    error.response.data &&
    typeof error.response.data === 'object' &&
    'message' in error.response.data &&
    typeof error.response.data.message === 'string'
  ) {
    return error.response.data.message;
  }
  return fallback;
}

export const PricingService = {
  async getPriceTable(query: PriceTableQuery): Promise<PriceTableResponse> {
    try {
      return await PricingApi.getTable(query);
    } catch (error) {
      throw new Error(friendlyErrorMessage(error, 'Erro ao carregar tabela de preços.'));
    }
  },

  async getPriceById(id: string): Promise<PriceItem> {
    try {
      return await PricingApi.getById(id);
    } catch (error) {
      throw new Error(friendlyErrorMessage(error, 'Erro ao carregar detalhes do preço.'));
    }
  },

  async createPrice(payload: UpsertPricePayload): Promise<PriceItem> {
    try {
      return await PricingApi.create(payload);
    } catch (error) {
      throw new Error(friendlyErrorMessage(error, 'Não foi possível criar o preço.'));
    }
  },

  async updatePrice(id: string, payload: UpsertPricePayload): Promise<PriceItem> {
    try {
      return await PricingApi.update(id, payload);
    } catch (error) {
      throw new Error(friendlyErrorMessage(error, 'Não foi possível atualizar o preço.'));
    }
  },

  async deletePrice(id: string): Promise<void> {
    try {
      await PricingApi.remove(id);
    } catch (error) {
      throw new Error(friendlyErrorMessage(error, 'Não foi possível remover o preço.'));
    }
  },

  async getPriceHistory(id: string): Promise<PriceHistoryItem[]> {
    try {
      return await PricingApi.getHistory(id);
    } catch (error) {
      throw new Error(friendlyErrorMessage(error, 'Não foi possível carregar o histórico.'));
    }
  },
};
