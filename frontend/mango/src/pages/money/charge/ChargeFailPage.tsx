import { Link, useSearchParams } from "react-router-dom";

const ChargeFailPage = () => {
  // const [searchParams] = useSearchParams();
  // const errorCode = searchParams.get("code");
  // const errorMessage = searchParams.get("message");

  return (
    <div className="flex justify-center items-center w-full h-screen">
      <div className="flex flex-col justify-evenly items-center w-full max-w-540 h-screen">
        <div className="flex flex-col items-center gap-4">
          <img
            src="https://static.toss.im/lotties/error-spot-apng.png"
            width="120"
            height="120"
          />
          <h2 className="font-bold text-xl">결제를 실패했어요</h2>
        </div>

        <div className="w-full flex justify-center gap-4 max-w-80 md:max-w-135">
          <Link
            to={"/money/charge"}
            className="w-full p-3 bg-primary-accent text-white rounded-lg"
          >
            다시 충전하기
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ChargeFailPage;
