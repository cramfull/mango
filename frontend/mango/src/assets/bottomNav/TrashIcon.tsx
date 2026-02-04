const TrashIcon = ({ className }: { className?: string }) => {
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
        d="M8 11.4H32M10.6667 11.4H29.3333V26.52C29.3333 28.7882 29.3333 29.9223 28.8974 30.7887C28.5139 31.5507 27.9019 32.1703 27.1493 32.5586C26.2936 33 25.1735 33 22.9333 33H17.0667C14.8265 33 13.7064 33 12.8507 32.5586C12.0981 32.1703 11.4861 31.5507 11.1026 30.7887C10.6667 29.9223 10.6667 28.7882 10.6667 26.52V11.4ZM25.3333 11.4L14.6667 11.4C14.6667 10.1445 14.6667 9.51681 14.803 9.00178C15.1728 7.60416 16.251 6.51249 17.6314 6.138C18.1401 6 18.76 6 20 6C21.24 6 21.8599 6 22.3686 6.138C23.749 6.51249 24.8272 7.60416 25.197 9.00178C25.3333 9.51681 25.3333 10.1445 25.3333 11.4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="20"
        cy="29.2223"
        r="0.666667"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M20 25.6667V24.1971C20 22.9598 20.8138 21.87 22 21.5185C23.1862 21.167 24 20.0772 24 18.84V18.3927C24 16.519 22.481 15 20.6073 15H19.5556C17.5919 15 16 16.5919 16 18.5556"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default TrashIcon;
