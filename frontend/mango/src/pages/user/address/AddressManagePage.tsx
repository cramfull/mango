import { useEffect, useRef, useState } from "react";
import Button from "../../../components/buttons/Button";
import AddressAddModal from "./AddressAddModal";
import {
  type Address,
  getAddresses,
} from "../../../service/core/address/fetchAddresses";
import { createAddress } from "../../../service/core/address/createAddress";
import { updateAddress } from "../../../service/core/address/updateAddress";
import { deleteAddress } from "../../../service/core/address/deleteAddress";
import { AxiosError } from "axios";

// Helper for phone format
const normalizePhone = (v: string) => v.replace(/\D/g, "").slice(0, 11);
const formatPhone = (v: string) => {
  const digits = normalizePhone(v);
  if (digits.length === 11)
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  if (digits.length === 10)
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  return v;
};

const AddressManagePage = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // 안내(토스트) 메시지
  const [toast, setToast] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const showToast = (msg: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(msg);
    setToastVisible(true);
    toastTimer.current = window.setTimeout(() => {
      setToastVisible(false);
      toastTimer.current = window.setTimeout(() => {
        setToast(null);
      }, 300);
    }, 1500);
  };

  const fetchList = async () => {
    try {
      const list = await getAddresses();
      setAddresses(list);
    } catch (e) {
      console.error("Failed to fetch addresses:", e);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const defaultId = addresses.find((a) => a.isDefault)?.id ?? null;

  // 기본배송지 설정
  const setDefault = async (id: number) => {
    try {
      await updateAddress(id, { isDefault: true });
      showToast("기본배송지로 설정되었습니다.");
      fetchList(); // 목록 새로고침
    } catch (e) {
      console.error(e);
      showToast("설정에 실패했습니다.");
    }
  };

  // 삭제
  const remove = async (id: number) => {
    const target = addresses.find((a) => a.id === id);
    if (!target) return;

    // UI상으로도 막지만 API 호출 전 한번 더 체크
    if (target.isDefault) {
      showToast("기본 배송지는 삭제할 수 없습니다.");
      return;
    }

    const ok = window.confirm("해당 배송지를 삭제하시겠습니까?");
    if (!ok) return;

    try {
      await deleteAddress(id);
      showToast("배송지가 삭제되었습니다.");
      fetchList();
    } catch (e: any) {
      console.error(e);
      // 에러 코드 처리
      if (
        e instanceof AxiosError &&
        e.response?.data?.code === "DEFAULT_ADDRESS_CANNOT_DELETE"
      ) {
        showToast("기본 배송지는 삭제할 수 없습니다.");
      } else {
        showToast("삭제에 실패했습니다.");
      }
    }
  };

  // 추가
  const add = async (payload: {
    alias: string;
    name: string;
    phoneNumber: string;
    zipcode: string;
    address: string;
    addressDetail?: string;
    setAsDefault: boolean;
  }) => {
    try {
      await createAddress({
        name: payload.name,
        phoneNumber: normalizePhone(payload.phoneNumber),
        zipcode: payload.zipcode,
        address: payload.address,
        addressDetail: payload.addressDetail ?? "",
        alias: payload.alias,
        isDefault: payload.setAsDefault,
      });
      setIsAddOpen(false);
      showToast("배송지가 추가되었습니다.");
      fetchList();
    } catch (e) {
      console.error(e);
      showToast("배송지 추가에 실패했습니다.");
    }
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
                        {a.alias || "배송지"}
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
        // 계정정보는 현재 API 없음
        accountName={undefined}
        accountPhoneNumber={undefined}
      />
    </main>
  );
};

export default AddressManagePage;
