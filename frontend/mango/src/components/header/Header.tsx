const Header = () => {
  return (
    <header className="flex p-4 justify-between bg-background-default lg:hidden">
      <img src="\icons\header\searchIcon.svg" alt="" />
      <div className="absolute h-7.5 flex items-center left-1/2 -translate-x-1/2 text-base font-medium">
        주문내역확인
      </div>
      <div className="ml-auto flex items-center md:gap-2">
        <img src="\icons\header\bellIcon.svg" alt="" />
        <img src="\icons\header\searchIcon.svg" alt="" />
      </div>
    </header>
  );
};

export default Header;
