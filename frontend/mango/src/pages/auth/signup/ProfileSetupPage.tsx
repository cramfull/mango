import DaumPostcodePopup from "../../../components/address/DaumPostcodePopup";
import Button from "../../../components/buttons/Button";
import { useEffect, useState } from "react";
import type { SocialInfoType } from "../../../type/auth/socialType";
import { checkCode, sendCode } from "../../../service/core/auth/fetchCode";
import {
  fetchNewSocialCompletion,
  fetchSocialInfo,
} from "../../../service/core/auth/fetchSocial";
import { useNavigate } from "react-router-dom";
import { checkNickname } from "../../../service/core/users/fetchNickname";

const ProfileSetupPage = () => {
  const navigate = useNavigate();

  //#region 상태관리
  const [isDisabled, setIsDisabled] = useState(true);
  const [isChecked, setIsChecked] = useState(false); // 휴대번호 인증했는지
  const [isRegistered, setIsRegistered] = useState(false); // 신규회원인지 여부
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null); // 사용 가능한 닉네인인지

  // 기본 social 정보
  const [socialInfo, setSocialInfo] = useState<SocialInfoType | null>(null);
  const [name, setName] = useState("");
  const [phoneNum, setPhoneNum] = useState("");
  const [secCode, setSecCode] = useState("");
  const [nickname, setNickname] = useState("");
  const [sendSecCode, setSendSecCode] = useState(false);
  const [remainTime, setRemainTime] = useState(0);

  // 기본 주소 정보
  const [fullAddress, setFullAdress] = useState("기본 주소");
  const [zonecode, setZonecode] = useState("우편번호");
  const [detailAddress, setDetailAddress] = useState("");

  //#endregion

  const getSocialInfo = async () => {
    try {
      const response = await fetchSocialInfo();
      setSocialInfo(response);
    } catch (err) {
      console.log(err);
    }
  };

  const handleFullAdress = (fullAddress: string) => {
    setFullAdress(fullAddress);
  };

  const handleZonecode = (zonecode: string) => {
    setZonecode(zonecode);
  };

  const handleSendCode = async () => {
    try {
      const response = await sendCode(phoneNum);
      console.log(response);
      setSendSecCode(true);
      setRemainTime(180);
    } catch (err) {
      console.log(err);
    }
  };

  const handleCheckCode = async () => {
    try {
      const response = await checkCode(phoneNum, secCode);
      setIsRegistered(response.isRegistered);
      setIsChecked(true);
    } catch (err) {
      console.log(err);
    }
  };

  const handleNickname = async () => {
    try {
      const response = await checkNickname(nickname);
      setIsAvailable(response.available);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSignup = async () => {
    if (!socialInfo) return;

    try {
      await fetchNewSocialCompletion(
        nickname,
        socialInfo.name,
        phoneNum,
        zonecode,
        fullAddress,
        detailAddress,
      ).then(() => navigate("/auth/login-success", { replace: true }));
    } catch (err) {
      console.log(err);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    getSocialInfo();
  }, []);

  useEffect(() => {
    if (remainTime <= 0) return;

    if (!isChecked) {
      const timer = setInterval(() => {
        setRemainTime((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [remainTime]);

  useEffect(() => {
    if (isRegistered) {
      navigate("/auth/profileSync", {
        state: {
          phoneNum: phoneNum,
        },
      });
    }
  }, [isRegistered]);

  useEffect(() => {
    if (
      !!isChecked &&
      !!isAvailable &&
      !!name &&
      !!fullAddress &&
      !!zonecode &&
      !!detailAddress
    )
      setIsDisabled(false);
    else setIsDisabled(true);
  }, [isChecked, isAvailable, fullAddress, zonecode, detailAddress]);

  return (
    <main className="p-6 h-full flex flex-col items-center justify-around lg:p-15">
      <div className="flex flex-col gap-14 md:min-w-100">
        <div className="flex flex-col text-left gap-1 md:text-center">
          <h1 className="text-2xl font-bold">기본 정보 입력</h1>
          <p>원활한 서비스 이용을 위해 기본 정보를 입력해주세요</p>
        </div>

        <div>
          {/** 휴대전화 인증 */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col text-left gap-2">
              <label htmlFor="phone">휴대폰 번호</label>
              <div className="relative">
                <input
                  className="border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none disabled:bg-grayscale-border"
                  placeholder="'-'없이 번호 입력"
                  type="number"
                  id="phone"
                  name="phone"
                  value={phoneNum}
                  onChange={(e) => setPhoneNum(e.currentTarget.value)}
                  disabled={isChecked}
                />
                <button
                  onClick={handleSendCode}
                  className="absolute top-2 right-4"
                  disabled={isChecked}
                >
                  {!isChecked ? (sendSecCode ? "재전송" : "인증") : ""}
                </button>
              </div>

              {isChecked && remainTime > 0 && (
                <span className="text-sm text-left text-grayscale-muted">
                  인증이 완료되었습니다.
                </span>
              )}

              {!isChecked && sendSecCode && remainTime > 0 && (
                <span className="text-sm text-right text-grayscale-muted">
                  인증번호 유효시간 {formatTime(remainTime)}
                </span>
              )}

              {!isChecked && sendSecCode && remainTime === 0 && (
                <span className="text-sm text-right text-red-500">
                  인증 시간이 만료되었습니다. 재전송 해주세요.
                </span>
              )}
            </div>
            <div className="flex flex-col text-left gap-2">
              <label htmlFor="secCode">인증번호</label>
              <div className="relative">
                <input
                  className="border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none disabled:bg-grayscale-border"
                  placeholder="인증번호 입력"
                  type="number"
                  id="secCode"
                  name="secCode"
                  value={secCode}
                  onChange={(e) => setSecCode(e.currentTarget.value)}
                  disabled={isChecked}
                />
                <button
                  onClick={handleCheckCode}
                  className="absolute top-2 right-4"
                  disabled={isChecked}
                >
                  확인
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col text-left gap-2">
          <label htmlFor="nickname">닉네임</label>
          <div className="flex gap-2">
            <input
              className="flex-2/3 border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none disabled:bg-grayscale-border"
              placeholder="닉네임 입력"
              type="text"
              id="nickname"
              name="nickname"
              value={nickname}
              onChange={(e) => setNickname(e.currentTarget.value)}
            />
            <Button
              onClick={handleNickname}
              className="flex-1/3"
              variant="default"
            >
              중복확인
            </Button>
          </div>
          {isAvailable != null ? (
            isAvailable ? (
              <span className="text-sm text-left text-grayscale-muted">
                사용가능한 닉네임입니다.
              </span>
            ) : (
              <span className="text-sm text-left text-grayscale-muted">
                중복되는 닉네임입니다. 다시 확인해주세요.
              </span>
            )
          ) : (
            ""
          )}
        </div>

        <div className="flex flex-col text-left gap-2">
          <label htmlFor="name">이름</label>
          <input
            placeholder="이름 입력"
            type="text"
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            className="border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none disabled:bg-grayscale-border"
          />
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
        <Button onClick={handleSignup} disabled={isDisabled}>
          회원가입하기
        </Button>
        <div className="w-full sm:max-w-100"></div>
      </div>
    </main>
  );
};

export default ProfileSetupPage;
