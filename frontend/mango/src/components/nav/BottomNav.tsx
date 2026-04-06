import { NavLink } from "react-router-dom";

import HomeIcon from "../../assets/bottomNav/HomeIcon";
import WishIcon from "../../assets/bottomNav/WishIcon";
import AuctionIcon from "../../assets/bottomNav/AuctionIcon";
import TrashIcon from "../../assets/bottomNav/TrashIcon";
import SnapIcon from "../../assets/bottomNav/SnapIcon";

const BottomNav = () => {
  return (
    <nav className="fixed inset-x-0 bottom-0 lg:hidden z-50">
      <div className="py-1.5 bg-background-default border border-white border-t-grayscale-border">
        <ul className="flex justify-between">
          <li className="flex-1">
            <NavLink
              to="/home"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 transition-colors ${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              {({ isActive }) => (
                <>
                  <HomeIcon
                    className={
                      isActive ? "text-primary-main" : "text-grayscale-light"
                    }
                  />
                  <span className="text-[11px] font-medium leading-tight">
                    홈
                  </span>
                </>
              )}
            </NavLink>
          </li>
          <li className="flex-1">
            <NavLink
              to="/board/buy"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 transition-colors ${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              {({ isActive }) => (
                <>
                  <WishIcon
                    className={
                      isActive ? "text-primary-main" : "text-grayscale-light"
                    }
                  />
                  <span className="text-[11px] font-medium leading-tight">
                    살말
                  </span>
                </>
              )}
            </NavLink>
          </li>
          <li className="flex-1">
            <NavLink
              to="/auction"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 transition-colors ${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              {({ isActive }) => (
                <>
                  <AuctionIcon
                    className={
                      isActive ? "text-primary-main" : "text-grayscale-light"
                    }
                  />
                  <span className="text-[11px] font-medium leading-tight">
                    경매
                  </span>
                </>
              )}
            </NavLink>
          </li>
          <li className="flex-1">
            <NavLink
              to="/board/bye"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 transition-colors ${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              {({ isActive }) => (
                <>
                  <TrashIcon
                    className={
                      isActive ? "text-primary-main" : "text-grayscale-light"
                    }
                  />
                  <span className="text-[11px] font-medium leading-tight">
                    버말
                  </span>
                </>
              )}
            </NavLink>
          </li>
          <li className="flex-1">
            <NavLink
              to="/snap"
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 transition-colors ${isActive ? "text-primary-main" : "text-grayscale-light"}`
              }
            >
              {({ isActive }) => (
                <>
                  <SnapIcon
                    className={
                      isActive ? "text-primary-main" : "text-grayscale-light"
                    }
                  />
                  <span className="text-[11px] font-medium leading-tight">
                    Snap
                  </span>
                </>
              )}
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default BottomNav;
