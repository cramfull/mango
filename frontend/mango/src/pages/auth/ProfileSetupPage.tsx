import DaumPostcodePopup from "../../components/address/DaumPostcodePopup";
import Button from "../../components/buttons/Button";
import { useEffect, useState } from "react";

const ProfileSetupPage = () => {
  // //#region 상태관리
  const [isDisabled, setIsDisabled] = useState(true);

  // 휴대폰 번호
  const [phoneNum, setPhoneNum] = useState("");
  const [secCode, setSecCode] = useState("");
  const [sendSecCode, setSendSecCode] = useState(false);
  const [remainTime, setRemainTime] = useState(0);

  // 기본 주소 정보
  const [fullAddress, setFullAdress] = useState("기본 주소");
  const [zonecode, setZonecode] = useState("우편번호");
  const [detailAddress, setDetailAddress] = useState("");

  // #endregion

  const handleFullAdress = (fullAddress: string) => {
    setFullAdress(fullAddress);
  };

  const handleZonecode = (zonecode: string) => {
    setZonecode(zonecode);
  };

  const handleSendCode = () => {
    setSendSecCode(true);
    setRemainTime(180);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (remainTime <= 0) return;

    const timer = setInterval(() => {
      setRemainTime((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [remainTime]);

  useEffect(() => {
    if (
      !!phoneNum &&
      !!secCode &&
      !!fullAddress &&
      !!zonecode &&
      !!detailAddress
    )
      setIsDisabled(false);
    else setIsDisabled(true);
  }, [phoneNum, secCode, fullAddress, zonecode, detailAddress]);

  return (
    <main className="p-6 h-full flex flex-col items-center justify-around lg:p-15">
      <div className="flex flex-col gap-14 md:min-w-100">
        <div className="flex flex-col text-left gap-1 md:text-center">
          <h1 className="text-2xl font-bold">기본 정보 입력</h1>
          <p>원활한 서비스 이용을 위해 기본 정보를 해주세요</p>
        </div>

        <div>
          {/** 휴대전화 인증 */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col text-left gap-2">
              <label htmlFor="tel">휴대폰 번호</label>
              <div className="relative">
                <input
                  className="border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none"
                  placeholder="'-'없이 번호 입력"
                  type="number"
                  id="tel"
                  value={phoneNum}
                  onChange={(e) => setPhoneNum(e.currentTarget.value)}
                />
                <button
                  onClick={handleSendCode}
                  className="absolute top-2 right-4"
                >
                  {sendSecCode ? "재전송" : "인증"}
                </button>
              </div>
              {sendSecCode && remainTime > 0 && (
                <span className="text-sm text-right text-grayscale-muted">
                  인증번호 유효시간 {formatTime(remainTime)}
                </span>
              )}

              {sendSecCode && remainTime === 0 && (
                <span className="text-sm text-right text-red-500">
                  인증 시간이 만료되었습니다. 재전송 해주세요.
                </span>
              )}
            </div>
            <div className="flex flex-col text-left gap-2">
              <label htmlFor="tel">인증번호</label>
              <div className="relative">
                <input
                  className="border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none"
                  placeholder="인증번호 입력"
                  type="number"
                  id="secCode"
                  value={secCode}
                  onChange={(e) => setSecCode(e.currentTarget.value)}
                />
                <button className="absolute top-2 right-4">인증하기</button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {/** 기본 배송지 입력 */}
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-3/4 px-3 bg-grayscale-border text-grayscale-warm"
              value={zonecode}
              disabled
            />
            <DaumPostcodePopup
              handleFullAdress={handleFullAdress}
              handleZonecode={handleZonecode}
            />
          </div>
          <div className="flex h-12">
            <input
              type="text"
              className="px-3 w-full bg-grayscale-border text-grayscale-warm"
              value={fullAddress}
              disabled
            />
          </div>
          <div className="flex h-12">
            <input
              type="text"
              className="px-3 w-full border border-grayscale-border text-grayscale-strong outline-none"
              placeholder="상세 주소"
              value={detailAddress}
              onChange={(e) => {
                setDetailAddress(e.currentTarget.value);
              }}
            />
          </div>
        </div>
      </div>
      <div className="w-full sm:max-w-100">
        <Button onClick={() => {}} disabled={isDisabled}>
          회원가입하기
        </Button>
      </div>
    </main>
  );
};

export default ProfileSetupPage;
