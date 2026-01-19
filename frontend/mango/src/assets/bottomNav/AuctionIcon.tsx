const AuctionIcon = ({ className }: { className?: string }) => {
  return (
    <svg
      className={className}
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.5282 19.9681C18.5282 19.9681 23.8202 17.821 25.3231 19.6728C26.6917 21.359 26.3292 24.2623 24.7548 26.4093C23.3688 28.2993 21.6306 29.4259 19.0966 30.0594C16.5201 30.7035 13.0272 30.9533 11.7965 30.2741C9.99076 29.2775 9.74111 24.6674 10.2006 20.2635"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
      <path
        d="M10.2009 20.4087C10.6522 16.0835 12.8794 10.4306 17.2402 10.7355C18.5033 10.8238 19.8167 11.5943 19.8167 11.5943"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
      <path
        d="M35.5925 7.01988C30.2249 4.22869 23.1876 7.44941 26.1694 13.2465C29.1512 19.0435 40.9601 9.81107 35.5925 7.01988Z"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
    </svg>
  );
};

export default AuctionIcon;
