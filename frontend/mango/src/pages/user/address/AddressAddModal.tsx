// AddressAddModal.tsx (수정본)
import { useEffect, useMemo, useRef, useState } from "react";
import Button from "../../../components/buttons/Button";
import DaumPostcodePopup from "../../../components/address/DaumPostcodePopup";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    alias: string;
    name: string;
    phoneNumber: string;
    zipcode: string;
    address: string;
    addressDetail?: string;
    setAsDefault: boolean;
  }) => void;
  forceDefault?: boolean;

  // "계정정보와 동일" 자동 입력에 사용할 값
  accountName?: string;
  accountPhoneNumber?: string;
};

const AddressAddModal = ({
  isOpen,
  onClose,
  onSubmit,
  forceDefault,
  accountName,
  accountPhoneNumber,
}: Props) => {
  const [alias, setAlias] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [zipcode, setZipcode] = useState("");
  const [address, setAddress] = useState("");
  const [addressDetail, setAddressDetail] = useState("");

  const [setAsDefault, setSetAsDefault] = useState(false);

  // 계정정보 동일 체크
  const [useAccountInfo, setUseAccountInfo] = useState(false);

  // 휴대폰 번호 검증(숫자 외 입력 경고)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.currentTarget.value.replace(/\D/g, "");
    setPhoneNumber(digits.slice(0, 11));
  };

  const detailRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setAlias("");
    setName("");
    setPhoneNumber("");
    setZipcode("");
    setAddress("");
    setAddressDetail("");
    setSetAsDefault(!!forceDefault);

    // 모달 열 때 기본은 체크 해제
    setUseAccountInfo(false);
  }, [isOpen, forceDefault]);

  // 계정정보와 동일 체크 시 자동 불러오기 + 회색 처리(disabled)
  useEffect(() => {
    if (!isOpen) return;
    if (!useAccountInfo) return;

    if (accountName) setName(accountName);
    if (accountPhoneNumber) {
      setPhoneNumber(accountPhoneNumber.replace(/\D/g, "").slice(0, 11));
    }
  }, [useAccountInfo, accountPhoneNumber]);

  const canSubmit = useMemo(() => {
    if (!alias.trim()) return false;
    if (!name.trim()) return false;
    if (phoneNumber.length !== 11) return false;
    if (!zipcode.trim()) return false;
    if (!address.trim()) return false;
    if (!addressDetail.trim()) return false;
    return true;
  }, [alias, name, phoneNumber, zipcode, address, addressDetail]);

  const handleFullAdress = (full: string) => {
    setAddress(full);
    requestAnimationFrame(() => detailRef.current?.focus());
  };

  const handleZonecode = (z: string) => {
    setZipcode(z);
  };

  const submit = () => {
    if (!canSubmit) return;

    onSubmit({
      alias: alias.trim(),
      name: name.trim(),
      phoneNumber: phoneNumber,
      zipcode: zipcode.trim(),
      address: address.trim(),
      addressDetail: addressDetail.trim(),
      setAsDefault: forceDefault ? true : setAsDefault,
    });
  };

  if (!isOpen) return null;

  const disabledInputClass =
    "bg-grayscale-border text-grayscale-warm cursor-not-allowed";
  const enabledInputClass =
    "border border-grayscale-border rounded-md outline-none";

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-label="모달 닫기"
      />

      <div className="absolute left-1/2 top-1/2 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-grayscale-border px-5 py-4">
          <h2 className="text-lg font-bold">새 배송지 추가</h2>
          <button
            type="button"
            className="text-grayscale-muted"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-5 flex flex-col gap-4">
          {/* 배송지 별칭 */}
          <div className="flex flex-col gap-2">
            <label className="text-sm text-left font-medium">
              배송지 이름(별칭)
            </label>
            <input
              className={`h-12 px-3 ${enabledInputClass}`}
              placeholder="예) 집, 회사"
              value={alias}
              onChange={(e) => setAlias(e.currentTarget.value)}
              maxLength={50}
            />
          </div>

          {/* 받으실 분 */}
          <div className="flex flex-col gap-2">
            <label className="text-sm text-left font-medium">받으실 분</label>
            <input
              className={`h-12 px-3 rounded-md ${
                useAccountInfo ? disabledInputClass : enabledInputClass
              }`}
              placeholder="이름"
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
              disabled={useAccountInfo}
              maxLength={20}
            />
          </div>

          {/* 휴대폰 번호 */}
          <input
            className={`h-12 px-3 rounded-md ${
              useAccountInfo ? disabledInputClass : enabledInputClass
            }`}
            placeholder="'-' 없이 번호 입력"
            inputMode="numeric"
            value={phoneNumber}
            onChange={handlePhoneChange}
            disabled={useAccountInfo}
          />

          {/* 계정정보 동일 체크 */}
          <div className="flex items-center gap-2">
            <input
              id="sameAsAccount"
              type="checkbox"
              checked={useAccountInfo}
              onChange={(e) => setUseAccountInfo(e.currentTarget.checked)}
              disabled={!accountName && !accountPhoneNumber}
            />
            <label htmlFor="sameAsAccount" className="text-sm">
              계정정보와 동일
            </label>
            {!accountName && !accountPhoneNumber && (
              <span className="text-xs text-alert-error">
                *계정정보를 불러올 수 없습니다.
              </span>
            )}
          </div>

          {/* 주소 찾기 */}
          <div className="flex flex-col gap-2">
            <label className="text-sm text-left font-medium">주소</label>

            <div className="flex gap-2">
              <input
                type="text"
                className="h-12 flex-1 px-3 bg-grayscale-border text-grayscale-warm rounded-md"
                value={zipcode || "우편번호"}
                disabled
              />
              <DaumPostcodePopup
                handleFullAdress={handleFullAdress}
                handleZonecode={handleZonecode}
              />
            </div>

            <input
              type="text"
              className="h-12 px-3 bg-grayscale-border text-grayscale-warm rounded-md"
              value={address || "기본 주소"}
              disabled
            />

            <input
              ref={detailRef}
              type="text"
              className={`h-12 px-3 ${enabledInputClass}`}
              placeholder="상세 주소"
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.currentTarget.value)}
            />
          </div>

          {/* 기본배송지 설정 */}
          <div className="flex items-center gap-2">
            <input
              id="setDefault"
              type="checkbox"
              checked={forceDefault ? true : setAsDefault}
              onChange={(e) => setSetAsDefault(e.currentTarget.checked)}
              disabled={!!forceDefault}
            />
            <label htmlFor="setDefault" className="text-sm">
              기본배송지로 설정
            </label>
            {forceDefault && (
              <span className="text-xs text-grayscale-default">
                첫 배송지는 기본배송지로 자동 설정됩니다.
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2 border-t border-grayscale-border px-5 py-4">
          <Button variant="default" className="flex-1" onClick={onClose}>
            취소
          </Button>
          <Button
            className="flex-1"
            onClick={submit}
            disabled={!canSubmit}
            variant="primary"
          >
            저장
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddressAddModal;
