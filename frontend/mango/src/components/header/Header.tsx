import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";

const Header = ({ title }: { title?: string }) => {
  const { userType } = useAuthStore();
  const navigate = useNavigate();

  return (
    <header className="flex p-4 justify-between bg-background-default md:hidden">
      <button onClick={() => navigate(-1)}>
        <img src="\icons\header\leftArrowIcon.svg" alt="left arrow" />
      </button>
      <div className="absolute h-7.5 flex items-center left-1/2 -translate-x-1/2 text-base font-medium">
        {title}
      </div>
      {userType !== null && (
        <div className="ml-auto flex items-center md:gap-2">
          <img src="\icons\header\bellIcon.svg" alt="alarm" />
          <img src="\icons\header\searchIcon.svg" alt="search" />
        </div>
      )}
    </header>
  );
};

export default Header;
