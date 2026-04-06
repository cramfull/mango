import { WithdrawFlow } from "./MoneyWithdrawFlow";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  balance: number;
  onWithdrawSuccess?: (nextBalance: number) => void;
};

export default function WithdrawModal({
  isOpen,
  onClose,
  balance,
  onWithdrawSuccess,
}: Props) {
  if (!isOpen) return null;

  return (
    <WithdrawFlow
      presentation="modal"
      balance={balance}
      onBalanceChange={(next) => onWithdrawSuccess?.(next)}
      onRequestClose={onClose}
      onDone={onClose}
    />
  );
}
