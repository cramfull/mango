// AddressManagePage.tsx (수정본 핵심만 - 그대로 붙여넣어도 됨)
import { useMemo, useRef, useState } from "react";
import Button from "../../../components/buttons/Button";
import AddressAddModal from "./AddressAddModal";

export type Address = {
  id: number | string;
  alias: string;
  name: string;
  phoneNumber: string;
  zipcode: string;
  address: string;
  addressDetail?: string;
  isDefault: boolean;
};

type Props = {
  initialAddresses?: Address[];

  // 모달에서 "계정정보와 동일" 체크 시 자동 입력용(회원정보)
  accountName?: string;
  accountPhoneNumber?: string;

  initialSignupAddress?: Omit<Address, "id" | "isDefault" | "alias"> & {
    zipcode: string;
    address: string;
    addressDetail?: string;
    name: string;
    phoneNumber: string;
    alias?: string;
  };
};

const normalizePhone = (v: string) => v.replace(/\D/g, "").slice(0, 11);

const formatPhone = (v: string) => {
  const digits = normalizePhone(v);
  if (digits.length === 11)
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  if (digits.length === 10)
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  return v;
};

const AddressManagePage = ({
  initialAddresses,
  initialSignupAddress,
  accountName,
  accountPhoneNumber,
}: Props) => {
  const seeded = useMemo<Address[]>(() => {
    if (initialAddresses && initialAddresses.length > 0)
      return initialAddresses;

    if (initialSignupAddress) {
      return [
        {
          id: "signup-1",
          alias: initialSignupAddress.alias ?? "기본배송지",
          name: initialSignupAddress.name,
          phoneNumber: normalizePhone(initialSignupAddress.phoneNumber),
          zipcode: initialSignupAddress.zipcode,
          address: initialSignupAddress.address,
          addressDetail: initialSignupAddress.addressDetail ?? "",
          isDefault: true,
        },
      ];
    }

    return [];
  }, [initialAddresses, initialSignupAddress]);

  const [addresses, setAddresses] = useState<Address[]>(seeded);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // 안내(토스트) 메시지
  const [toast, setToast] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const showToast = (msg: string) => {
    // 기존 타이머 정리
    if (toastTimer.current) window.clearTimeout(toastTimer.current);

    setToast(msg);
    setToastVisible(true);

    // 1. 일정 시간 후 fade-out 시작
    toastTimer.current = window.setTimeout(() => {
      setToastVisible(false);

      // 2. transition 끝난 뒤 DOM 제거
      toastTimer.current = window.setTimeout(() => {
        setToast(null);
      }, 300); // fade duration과 동일
    }, 1500); // 보여지는 시간
  };

  const defaultId = useMemo(
    () => addresses.find((a) => a.isDefault)?.id ?? null,
    [addresses],
  );

  // 기본배송지 설정 시 안내 띄우기
  const setDefault = (id: Address["id"]) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast("기본배송지로 설정되었습니다.");
  };

  // 삭제 클릭 시 다시 물어보기
  const remove = (id: Address["id"]) => {
    const target = addresses.find((a) => a.id === id);
    if (!target) return;

    // 기본배송지면 클릭은 되지만 안내만 띄우고 종료
    if (target.isDefault) {
      showToast("기본 배송지는 삭제할 수 없습니다.");
      return;
    }

    // confirm은 setState(updater) 밖에서 실행 (중복 호출 방지)
    const ok = window.confirm("해당 배송지를 삭제하시겠습니까?");
    if (!ok) return;

    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast("배송지가 삭제되었습니다.");
  };

  const add = (payload: {
    alias: string;
    name: string;
    phoneNumber: string;
    zipcode: string;
    address: string;
    addressDetail?: string;
    setAsDefault: boolean;
  }) => {
    setAddresses((prev) => {
      const id = crypto.randomUUID?.() ?? String(Date.now());
      const shouldBeDefault = payload.setAsDefault || prev.length === 0;

      const created: Address = {
        id,
        alias: payload.alias.trim(),
        name: payload.name.trim(),
        phoneNumber: normalizePhone(payload.phoneNumber),
        zipcode: payload.zipcode.trim(),
        address: payload.address.trim(),
        addressDetail: (payload.addressDetail ?? "").trim(),
        isDefault: shouldBeDefault,
      };

      if (!shouldBeDefault) return [created, ...prev];

      return [
        { ...created, isDefault: true },
        ...prev.map((a) => ({ ...a, isDefault: false })),
      ];
    });

    setIsAddOpen(false);
    showToast("배송지가 추가되었습니다.");
  };

  return (
    <main className="relative mx-auto max-w-5xl px-4 md:px-12 lg:px-24 py-6">
      {toast && (
        <div
          className={[
            "fixed left-1/2 top-16 z-60 -translate-x-1/2",
            "rounded-full bg-black/80 px-4 py-2 text-sm text-white",
            "transition-opacity duration-300",
            toastVisible ? "opacity-100" : "opacity-0",
          ].join(" ")}
        >
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">배송지 관리</h1>
        <div className="w-fit">
          <Button onClick={() => setIsAddOpen(true)} variant="default">
            + 새 배송지 추가
          </Button>
        </div>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-lg border border-grayscale-border p-6 text-center text-grayscale-muted">
          등록된 배송지가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {addresses.map((a) => {
            const isDefault = a.isDefault;

            return (
              <div
                key={String(a.id)}
                className="rounded-lg border border-grayscale-border bg-white p-4 md:p-5"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="defaultAddress"
                    className="mt-1"
                    checked={defaultId === a.id}
                    onChange={() => setDefault(a.id)}
                    aria-label="기본배송지 선택"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-grayscale-strong truncate">
                        {a.alias}
                      </span>
                      {isDefault && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary-accent/60 text-grayscale-strong">
                          기본배송지
                        </span>
                      )}
                    </div>

                    <div className="mt-2 text-sm text-left text-grayscale-strong flex flex-col gap-1">
                      <div className="flex gap-2">
                        <span className="font-medium">{a.name}</span>
                        <span className="text-grayscale-muted">
                          {formatPhone(a.phoneNumber)}
                        </span>
                      </div>
                      <div className="text-grayscale-muted">
                        ({a.zipcode}) {a.address}
                        {a.addressDetail ? `, ${a.addressDetail}` : ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 items-end">
                    {!isDefault && (
                      <button
                        className="text-sm text-grayscale-dark"
                        onClick={() => setDefault(a.id)}
                        type="button"
                      >
                        기본배송지로 설정
                      </button>
                    )}
                    <button
                      className={[
                        "text-sm",
                        isDefault ? "text-grayscale-muted" : "text-red-500",
                      ].join(" ")}
                      onClick={() => remove(a.id)}
                      type="button"
                      title="삭제"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AddressAddModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={add}
        forceDefault={addresses.length === 0}
        // 계정정보 자동 불러오기
        accountName={accountName}
        accountPhoneNumber={accountPhoneNumber}
      />
    </main>
  );
};

export default AddressManagePage;
