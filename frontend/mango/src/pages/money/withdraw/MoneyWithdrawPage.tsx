import { useNavigate } from "react-router-dom";
import { WithdrawFlow } from "./MoneyWithdrawFlow";
import useAuthStore from "../../../store/auth/useAuthStore";

export default function WithdrawPage() {
  const navigate = useNavigate();
  const { userInfo, setUserInfo } = useAuthStore();
  const balance = userInfo?.balance ?? 0;

  return (
    <WithdrawFlow
      presentation="page"
      balance={balance}
      onBalanceChange={(next) => {
        if (userInfo) {
          setUserInfo({ ...userInfo, balance: next });
        }
      }}
      onDone={() => navigate("/money", { replace: true })}
    />
  );
}
