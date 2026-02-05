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
};

const AddressAddModal = ({
  isOpen,
  onClose,
  onSubmit,
  forceDefault,
}: Props) => {
  const [alias, setAlias] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [zipcode, setZipcode] = useState("");
  const [address, setAddress] = useState("");
  const [addressDetail, setAddressDetail] = useState("");

  const [setAsDefault, setSetAsDefault] = useState(false);

  // Validation States
  const [nameError, setNameError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);

  // Regex for name: Only letters, numbers, korean, and whitespace
  const nameRegex = /^[a-zA-Z0-9가-힣\s]*$/;

  // 휴대폰 번호 검증(숫자 외 입력 경고)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.currentTarget.value.replace(/\D/g, "");
    setPhoneNumber(digits.slice(0, 11));

    if (digits.length >= 3 && !digits.startsWith("010")) {
      setPhoneError(true);
    } else {
      setPhoneError(false);
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.currentTarget.value;
    setName(val);
    if (!nameRegex.test(val)) {
      setNameError(true);
    } else {
      setNameError(false);
    }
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
    setNameError(false); // Reset error
    setPhoneError(false); // Reset error
  }, [isOpen, forceDefault]);

  const canSubmit = useMemo(() => {
    if (!alias.trim()) return false;
    if (!name.trim()) return false;
    if (nameError) return false; // Block if name error
    if (phoneNumber.length !== 11) return false;
    if (phoneError) return false; // Block if phone error
    if (!zipcode.trim()) return false;
    if (!address.trim()) return false;
    // addressDetail is optional in some contexts, but user requirement says max 100. 
    // If it's required by backend, keep the check. Assuming required based on previous logic.
    if (!addressDetail.trim()) return false; 
    return true;
  }, [alias, name, nameError, phoneNumber, phoneError, zipcode, address, addressDetail]);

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

  const enabledInputClass =
    "border border-grayscale-border rounded-md outline-none";
  
  // Error input class
  const errorInputClass = "border border-alert-error ring-1 ring-alert-error rounded-md outline-none";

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
            <div className="flex justify-between items-center">
                <label className="text-sm text-left font-medium">
                배송지 이름(별칭)
                </label>
                <span className="text-xs text-grayscale-muted">
                    ({alias.length}/10)
                </span>
            </div>
            <input
              className={`h-12 px-3 ${enabledInputClass}`}
              placeholder="예) 집, 회사"
              value={alias}
              onChange={(e) => setAlias(e.currentTarget.value)}
              maxLength={10}
            />
          </div>

          {/* 받으실 분 */}
          <div className="flex flex-col gap-2">
            <label className="text-sm text-left font-medium">받으실 분</label>
            <input
              className={`h-12 px-3 rounded-md ${
                 nameError 
                        ? errorInputClass 
                        : enabledInputClass
              }`}
              placeholder="이름"
              value={name}
              onChange={handleNameChange}
              maxLength={20}
            />
            {nameError && (
                <span className="text-xs text-alert-error text-left">
                    이름에는 특수문자를 사용할 수 없습니다.
                </span>
            )}
          </div>

          {/* 휴대폰 번호 */}
          <div className="flex flex-col gap-2">
            <label className="text-sm text-left font-medium">휴대폰 번호</label>
            <input
                className={`h-12 px-3 rounded-md ${
                    phoneError ? errorInputClass : enabledInputClass
                }`}
                placeholder="'-' 없이 번호 입력"
                inputMode="numeric"
                value={phoneNumber}
                onChange={handlePhoneChange}
            />
            {phoneError && (
              <span className="text-xs text-alert-error text-left">
                휴대폰 번호는 010으로 시작해야 합니다.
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

            <div className="relative">
                <input
                ref={detailRef}
                type="text"
                className={`h-12 w-full px-3 ${enabledInputClass}`}
                placeholder="상세 주소"
                value={addressDetail}
                onChange={(e) => setAddressDetail(e.currentTarget.value)}
                maxLength={100}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-grayscale-muted">
                    ({addressDetail.length}/100)
                </span>
            </div>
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
