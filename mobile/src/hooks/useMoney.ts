import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LocalStore, ExpenseRecord } from '../utils/localStore';

export interface FinancialSummaryData {
  todayCollections: number;
  todayExpenses: number;
  moneyToCollect: number;
  netCashInHand: number;
  totalOrdersCount: number;
  totalProductsCount: number;
}

export const useExpenses = () => {
  return useQuery({
    queryKey: ['expenses'],
    queryFn: async (): Promise<ExpenseRecord[]> => {
      return await LocalStore.getExpenses();
    },
  });
};

export const useFinancialSummary = () => {
  return useQuery({
    queryKey: ['financial-summary'],
    queryFn: async (): Promise<FinancialSummaryData> => {
      const stitchingSummary = await LocalStore.getStitchingSummary();
      const expenses = await LocalStore.getExpenses();

      // Calculate today's expenses
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      let todayExpenses = 0;
      for (const exp of expenses) {
        const expDate = new Date(exp.date);
        expDate.setHours(0, 0, 0, 0);
        if (expDate.getTime() === now.getTime()) {
          todayExpenses += exp.amount;
        }
      }

      const todayCollections = stitchingSummary.stitchingIncomeToday || 0;
      const moneyToCollect = stitchingSummary.pendingBalanceTotal || 0;
      const netCashInHand = Math.max(0, todayCollections - todayExpenses);

      return {
        todayCollections,
        todayExpenses,
        moneyToCollect,
        netCashInHand,
        totalOrdersCount: stitchingSummary.activeOrdersCount,
        totalProductsCount: 5,
      };
    },
  });
};

export const useRecordExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Omit<ExpenseRecord, 'id' | 'date'>) => {
      return await LocalStore.addExpense(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['financial-summary'] });
    },
  });
};
