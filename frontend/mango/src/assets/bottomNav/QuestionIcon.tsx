const QuestionIcon = ({ className }: { className?: string }) => {
  return (
    <svg
      className={className}
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="12" stroke="currentColor" stroke-width="3" />
      <circle
        cx="20"
        cy="27.111"
        r="0.666667"
        fill="currentColor"
        stroke="currentColor"
        stroke-width="2"
      />
      <path
        d="M20 23.5553V22.0857C20 20.8485 20.8138 19.7587 22 19.4072C23.1862 19.0557 24 17.9659 24 16.7287V16.2814C24 14.4076 22.481 12.8887 20.6073 12.8887H19.5556C17.5919 12.8887 16 14.4805 16 16.4442"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
      />
    </svg>
  );
};

export default QuestionIcon;
