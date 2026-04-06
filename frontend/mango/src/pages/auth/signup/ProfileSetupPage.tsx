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

  // Validation States
  const [nameMessage, setNameMessage] = useState("");
  const [nicknameMessage, setNicknameMessage] = useState("");
  const [isNicknameFormatValid, setIsNicknameFormatValid] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState("");
  const [isPhoneValid, setIsPhoneValid] = useState(false);

  // 기본 주소 정보
  const [fullAddress, setFullAdress] = useState("기본 주소");
  const [zonecode, setZonecode] = useState("우편번호");
  const [detailAddress, setDetailAddress] = useState("");

  //#endregion

  const getSocialInfo = async () => {
    try {
      const response = await fetchSocialInfo();
      setSocialInfo(response);
    } catch (err: any) {
      console.log(err);
      if (
        err.response?.data?.code === "INVALID_TEMP_ID" ||
        err.response?.data?.message?.includes("만료")
      ) {
        alert("회원가입 유효 시간이 만료되었습니다. 다시 로그인하여 진행해 주세요.");
        navigate("/auth/signin", { replace: true });
        return;
      }
    }
  };

  const handleFullAdress = (fullAddress: string) => {
    setFullAdress(fullAddress);
  };

  const handleZonecode = (zonecode: string) => {
    setZonecode(zonecode);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length > 11) return;

    setPhoneNum(value);

    if (value.length === 11) {
      setPhoneMessage("");
      setIsPhoneValid(true);
    } else {
      setPhoneMessage("휴대폰 번호는 11자리 숫자여야 합니다.");
      setIsPhoneValid(false);
    }
  };

  const handleSendCode = async () => {
    if (!isPhoneValid) {
      alert("휴대폰 번호를 올바르게 입력해주세요.");
      return;
    }

    try {
      const response = await sendCode(phoneNum);
      console.log(response);
      setSendSecCode(true);
      setRemainTime(180);
      alert("인증번호가 전송되었습니다.");
    } catch (err: any) {
      console.log(err);
      if (
        err.response?.data?.code === "INVALID_TEMP_ID" ||
        err.response?.data?.message?.includes("만료")
      ) {
        alert("회원가입 유효 시간이 만료되었습니다. 다시 로그인하여 진행해 주세요.");
        navigate("/auth/signin", { replace: true });
        return;
      }

      // SMS Rate Limiting 에러 처리
      if (err.response?.data?.code === "SMS_COOLDOWN") {
        alert("잠시 후 다시 시도해주세요. (1분 이내 재요청 제한)");
        return;
      }

      if (err.response?.data?.code === "SMS_DAILY_LIMIT_EXCEEDED") {
        alert("일일 인증번호 요청 횟수를 초과했습니다. (하루 최대 5회)");
        return;
      }

      const msg = err.response?.data?.message || "인증번호 전송에 실패했습니다.";
      alert(msg);
    }
  };

  const handleCheckCode = async () => {
    if (!secCode) {
      alert("인증번호를 입력해주세요.");
      return;
    }

    try {
      const response = await checkCode(phoneNum, secCode);
      setIsRegistered(response.isRegistered);
      setIsChecked(true);
      alert("인증이 완료되었습니다.");
    } catch (err: any) {
      console.log(err);
      if (
        err.response?.data?.code === "INVALID_TEMP_ID" ||
        err.response?.data?.message?.includes("만료")
      ) {
        alert("회원가입 유효 시간이 만료되었습니다. 다시 로그인하여 진행해 주세요.");
        navigate("/auth/signin", { replace: true });
        return;
      }
      const msg = err.response?.data?.message || "인증번호가 올바르지 않습니다.";
      alert(msg);
      setIsChecked(false);
    }
  };

  // 닉네임 유효성 검사 (입력 시)
  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNickname(value);

    // reset check
    setIsAvailable(null);

    const regex = /^[a-zA-Z0-9가-힣 ]*$/;
    if (!regex.test(value)) {
      setNicknameMessage("닉네임에는 특수문자를 사용할 수 없습니다.");
      setIsNicknameFormatValid(false);
    } else if (value.length > 20) {
      setNicknameMessage("닉네임은 20자 이하여야 합니다.");
      setIsNicknameFormatValid(false);
    } else {
      setNicknameMessage("");
      setIsNicknameFormatValid(true);
    }
  };

  const handleNickname = async () => {
    if (!nickname) {
      alert("닉네임을 입력해주세요.");
      return;
    }
    if (!isNicknameFormatValid) {
      alert(nicknameMessage || "닉네임 형식이 올바르지 않습니다.");
      return;
    }

    try {
      const response = await checkNickname(nickname);
      setIsAvailable(response.available);
      if (!response.available) {
        setNicknameMessage("중복되는 닉네임입니다. 다시 확인해주세요.");
      } else {
        setNicknameMessage("사용가능한 닉네임입니다."); // UI logic overlaps below, but kept for consistency
      }
    } catch (err: any) {
      console.log(err);
      if (
        err.response?.data?.code === "INVALID_TEMP_ID" ||
        err.response?.data?.message?.includes("만료")
      ) {
        alert("회원가입 유효 시간이 만료되었습니다. 다시 로그인하여 진행해 주세요.");
        navigate("/auth/signin", { replace: true });
        return;
      }
      const serverMessage = err.response?.data?.message;
      if (err.response?.status === 409) {
        setIsAvailable(false);
        setNicknameMessage(serverMessage || "중복되는 닉네임입니다. 다시 확인해주세요.");
      } else {
        alert(serverMessage || "닉네임 중복 확인 중 오류가 발생했습니다.");
      }
    }
  };

  // 이름 유효성 검사
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);

    const regex = /^[a-zA-Z가-힣 ]*$/;
    if (!regex.test(value)) {
      setNameMessage("이름에는 숫자나 특수문자를 사용할 수 없습니다.");
    } else if (value.length > 20) {
      setNameMessage("이름은 20자 이하여야 합니다.");
    } else {
      setNameMessage("");
    }
  };

  const handleSignup = async () => {
    if (!socialInfo) return;

    if (!isAvailable) {
      alert("닉네임 중복 확인을 진행해주세요.");
      return;
    }
    if (nameMessage) {
      alert(nameMessage);
      return;
    }

    try {
      await fetchNewSocialCompletion(
        nickname,
        name,
        phoneNum,
        zonecode,
        fullAddress,
        detailAddress,
      ).then(() => navigate("/auth/login-success", { replace: true }));
    } catch (err: any) {
      console.log(err);
      if (
        err.response?.data?.code === "INVALID_TEMP_ID" ||
        err.response?.data?.message?.includes("만료")
      ) {
        alert("회원가입 유효 시간이 만료되었습니다. 다시 로그인하여 진행해 주세요.");
        navigate("/auth/signin", { replace: true });
        return;
      }
      const msg = err.response?.data?.message || err.message || "회원가입에 실패했습니다.";
      alert(msg);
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
      !!detailAddress &&
      isNicknameFormatValid &&
      !nameMessage
    )
      setIsDisabled(false);
    else setIsDisabled(true);
  }, [isChecked, isAvailable, fullAddress, zonecode, detailAddress, isNicknameFormatValid, nameMessage]);

  return (
    <main className="p-6 h-full flex flex-col items-center justify-around lg:p-15">
      <div className="flex flex-col gap-8 md:min-w-100">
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
                  type="text"
                  id="phone"
                  name="phone"
                  value={phoneNum}
                  onChange={handlePhoneChange}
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

              <div className="min-h-[1.25rem] flex flex-col justify-center">
                {!isChecked && phoneMessage && (
                  <span className="text-sm text-left text-red-500">
                    {phoneMessage}
                  </span>
                )}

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
            </div>
            <div className="flex flex-col text-left gap-2">
              <label htmlFor="secCode">인증번호</label>
              <div className="relative">
                <input
                  className="border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none disabled:bg-grayscale-border"
                  placeholder="인증번호 입력"
                  type="text"
                  id="secCode"
                  name="secCode"
                  value={secCode}
                  onChange={(e) => {
                    const value = e.currentTarget.value.replace(/[^0-9]/g, "");
                    if (value.length > 6) return;
                    setSecCode(value);
                  }}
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
              maxLength={20}
              onChange={handleNicknameChange}
            />
            <Button
              onClick={handleNickname}
              className="flex-1/3"
              variant="default"
            >
              중복확인
            </Button>
          </div>
          {/* 에러 메시지 고정 영역 */}
          <div className="min-h-[1.25rem] flex items-center">
            {/* 닉네임 정규식 에러 메시지 (우선순위 높음) */}
            {!isNicknameFormatValid && nicknameMessage && (
              <span className="text-sm text-left text-red-500">
                {nicknameMessage}
              </span>
            )}
            {/* 중복확인 결과 메시지 */}
            {isNicknameFormatValid && isAvailable != null && (
              isAvailable ? (
                <span className="text-sm text-left text-grayscale-muted">
                  사용가능한 닉네임입니다.
                </span>
              ) : (
                <span className="text-sm text-left text-red-500">
                  {nicknameMessage || "중복되는 닉네임입니다. 다시 확인해주세요."}
                </span>
              )
            )}
          </div>
        </div>

        <div className="flex flex-col text-left gap-2">
          <label htmlFor="name">이름</label>
          <input
            placeholder="이름 입력"
            type="text"
            id="name"
            name="name"
            value={name}
            maxLength={20}
            onChange={handleNameChange}
            className="border border-transparent border-b-grayscale-warm w-full p-2 tracking-widest outline-none disabled:bg-grayscale-border"
          />
          <div className="min-h-[1.25rem] flex items-center">
            {nameMessage && (
              <span className="text-sm text-left text-red-500">
                {nameMessage}
              </span>
            )}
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
          <div className="flex flex-col">
            <div className="flex h-12">
              <input
                type="text"
                className="px-3 w-full border border-grayscale-border text-grayscale-strong outline-none"
                placeholder="상세 주소"
                value={detailAddress}
                maxLength={100}
                onChange={(e) => {
                  setDetailAddress(e.currentTarget.value);
                }}
              />
            </div>
            <div className="text-right text-xs text-grayscale-muted mt-1">
              {detailAddress.length}/100
            </div>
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
