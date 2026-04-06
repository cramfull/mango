export type BalanceType = "CHARGE" | "BID" | "SETTLEMENT" | "WITHDRAW";

interface UserBalanceCursorType {
  hasNext: boolean;
  nextCursorId: number | null;
  nextCursorValue: any | null;
}

interface UserBalanceSortType {
  field: string;
  direction: "ASC" | "DESC";
}

interface UserBalanceItemType {
  id: number;
  amount: number;
  balanceType: BalanceType;
  description: string;
  createdAt: string;
}

export interface UserBalanceResType {
  cursor: UserBalanceCursorType;
  sort: UserBalanceSortType;
  contents: UserBalanceItemType[];
}

export interface UserBalanceTransferType {
  balance: number; // 출금 후 남은 잔액
  amount: number;  // 출금액
  description: string; 
  withdrawAt: string; // 출금 처리 일시
}