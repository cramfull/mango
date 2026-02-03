import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import MyMoneyCard from "./MyMoneyCard";
import UserCard from "./UserCard";

import useIsApp from "../../pages/user/UserPageApp";
import WithdrawModal from "../../pages/money/withdraw/MoneyWithdrawModal";

type Props = {
  isMyPage: boolean;
  userName: string;
  money: number;
};

const UserHeader: React.FC<Props> = ({ isMyPage, userName, money }) => {
  const navigate = useNavigate();
  const isApp = useIsApp(768);

  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const openMoneyDetail = () => {
    navigate("/money");
  };

  const handleWithdraw = () => {
    if (isApp) {
      navigate("/money/withdraw");
    } else {
      navigate("/money", { state: { openWithdraw: true } });
    }
  };

  const handleCharge = () => {
    navigate("/money/charge");
  };

  return (
    <div className="border-b border-black/10 pb-6">
      {isMyPage ? (
        <>
          <MyMoneyCard
            money={money}
            onOpenDetail={openMoneyDetail}
            onWithdraw={handleWithdraw}
            onCharge={handleCharge}
          />

          {!isApp && (
            <WithdrawModal
              isOpen={withdrawOpen}
              onClose={() => setWithdrawOpen(false)}
              balance={money}
            />
          )}
        </>
      ) : (
        <UserCard variant="web" userName={userName} />
      )}
    </div>
  );
};

export default UserHeader;
