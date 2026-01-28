import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { WithdrawFlow } from "./MoneyWithdrawFlow";

export default function WithdrawPage() {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(123_423);

  return (
    <WithdrawFlow
      presentation="page"
      balance={balance}
      onBalanceChange={setBalance}
      onDone={() => navigate("/money", { replace: true })}
    />
  );
}
