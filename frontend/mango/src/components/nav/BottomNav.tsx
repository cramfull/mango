import { NavLink } from "react-router-dom";

import HomeIcon from "../../assets/bottomNav/HomeIcon";
import QuestionIcon from "../../assets/bottomNav/QuestionIcon";
import AroundIcon from "../../assets/bottomNav/AroundIcon";
import AuctionIcon from "../../assets/bottomNav/AuctionIcon";
import MyIcon from "../../assets/bottomNav/MyIcon";

const BottomNav = () => {
  return (
    <nav className="sticky inset-x-0 bottom-0 lg:hidden">
      <div className="px-4 py-1.5 bg-background-default border border-transparent border-t-grayscale-border">
        <ul className="flex justify-between">
          <li className="flex flex-col items-center">
            <NavLink
              to="/home"
              className={({ isActive }) =>
                `${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              <HomeIcon />
            </NavLink>
            <span className="text-sm">홈</span>
          </li>
          <li className="flex flex-col items-center">
            <NavLink
              to="/question"
              className={({ isActive }) =>
                `${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              <QuestionIcon />
            </NavLink>
            <span className="text-sm">살말</span>
          </li>
          <li className="flex flex-col items-center">
            <NavLink
              to="/auction"
              className={({ isActive }) =>
                `${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              <AuctionIcon />
            </NavLink>
            <span className="text-sm">경매</span>
          </li>
          <li className="flex flex-col items-center">
            <NavLink
              to="/around"
              className={({ isActive }) =>
                `${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              <AroundIcon />
            </NavLink>
            <span className="text-sm">둘러보기</span>
          </li>
          <li className="flex flex-col items-center">
            <NavLink
              to="/my"
              className={({ isActive }) =>
                `${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              <MyIcon />
            </NavLink>
            <span className="text-sm">MY</span>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default BottomNav;
