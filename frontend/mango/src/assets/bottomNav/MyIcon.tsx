const MyIcon = ({ className }: { className?: string }) => {
  return (
    <svg
      className={className}
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="13.3332" r="6.66667" fill="currentColor" />
      <path
        d="M9.78195 25.9024C10.7498 23.1996 13.4384 21.6665 16.3092 21.6665H23.6908C26.5616 21.6665 29.2502 23.1996 30.218 25.9024C30.8781 27.7458 31.4918 30.0132 31.6352 32.3337C31.6693 32.885 31.219 33.3332 30.6667 33.3332H9.33333C8.78105 33.3332 8.3307 32.885 8.36477 32.3337C8.5082 30.0132 9.12186 27.7458 9.78195 25.9024Z"
        fill="currentColor"
      />
    </svg>
  );
};

export default MyIcon;
