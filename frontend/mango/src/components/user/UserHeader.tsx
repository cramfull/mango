import React from "react";
import MyMoneyCard from "./MyMoneyCard";
import UserCard from "./UserCard";

type Props = {
  isMyPage: boolean;
  userName: string;
  money: number;
};

const UserHeader: React.FC<Props> = ({ isMyPage, userName, money }) => {
  return (
    <div className="border-b border-black/10 pb-6">
      {isMyPage ? (
        <MyMoneyCard money={money} />
      ) : (
        <UserCard variant="web" userName={userName} />
      )}
    </div>
  );
};

export default UserHeader;
