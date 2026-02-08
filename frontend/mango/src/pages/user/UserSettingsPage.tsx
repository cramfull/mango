import { useNavigate, useParams } from "react-router-dom";
import useIsApp from "./UserPageApp";
import useNotificationStore from "../../store/notification/useNotificationStore";
import useAuthStore from "../../store/auth/useAuthStore";
import { deleteUser } from "../../service/core/users/fetchUsers";
import { safeAlert } from "../../utils/errorUtils";

type RowType = "link" | "toggle" | "danger" | "readonly";

type SettingRow = {
  key: string;
  label: string;
  type: RowType;
  valueText?: string; // 우측 값(버전, 언어 등)
  onClick?: () => void;
  toggleValue?: boolean;
  onToggle?: (next: boolean) => void;
};

type SettingSection = {
  title: string;
  rows: SettingRow[];
};

export default function UserSettingsPage() {
  const isApp = useIsApp(768);

  // Store integration
  const { isPushEnabled, setPushEnabled } = useNotificationStore();
  const { logout } = useAuthStore();

  const navigate = useNavigate();
  const { userId } = useParams();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      // Force navigation anyway or handle error
      navigate("/");
    }
  };

  const handleWithdraw = async () => {
    if (!window.confirm("정말로 탈퇴하시겠습니까?")) {
      return;
    }

    try {
      await deleteUser();
      safeAlert("회원 탈퇴가 완료되었습니다.");
      await logout();
      navigate("/");
    } catch (error: any) {
      console.error("Withdraw failed:", error);
      const code = error.response?.data?.code;
      const message = error.response?.data?.message || "탈퇴 처리 중 오류가 발생했습니다.";

      if (code === "USER_ALREADY_DELETED") {
        safeAlert("이미 탈퇴된 회원입니다.");
        await logout();
        navigate("/");
      } else {
        safeAlert(message);
      }
    }
  };

  const sections: SettingSection[] = [
    {
      title: "배송",
      rows: [
        {
          key: "address",
          label: "배송지 관리",
          type: "link",
          onClick: () => navigate(`/user/${userId}/settings/address`),
        },
      ],
    },
    {
      title: "알림",
      rows: [
        {
          key: "push",
          label: "알림 수신 설정",
          type: "toggle",
          toggleValue: isPushEnabled,
          onToggle: setPushEnabled,
        },
      ],
    },
    {
      title: "앱 정보",
      rows: [
        {
          key: "version",
          label: "버전",
          type: "readonly",
          valueText: "v1.0.0",
        },
      ],
    },
    {
      title: "계정",
      rows: [
        {
          key: "logout",
          label: "로그아웃",
          type: "link",
          onClick: handleLogout,
        },
        {
          key: "withdraw",
          label: "탈퇴하기",
          type: "danger",
          onClick: handleWithdraw,
        },
      ],
    },
  ];

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          설정
        </h1>
      )}
      <div className="flex flex-col text-left bg-white rounded-lg border border-grayscale-light overflow-hidden">
        {sections.map((sec, si) => (
          <div
            key={sec.title}
            className={si === 0 ? "" : "border-t border-grayscale-light"}
          >
            <div className="px-4 pt-4 md:px-6 md:pt-6 pb-1 text-xs font-semibold text-grayscale-warm">
              {sec.title}
            </div>

            <div>
              {sec.rows.map((row, ri) => (
                <SettingRowItem
                  key={row.key}
                  row={row}
                  isLast={ri === sec.rows.length - 1}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingRowItem({ row, isLast }: { row: SettingRow; isLast: boolean }) {
  // link/danger/readonly
  if (row.type !== "toggle") {
    const isReadonly = row.type === "readonly";
    const Component = isReadonly ? "div" : "button";

    return (
      <Component
        type={isReadonly ? undefined : "button"}
        onClick={isReadonly ? undefined : row.onClick}
        className={[
          "w-full flex items-center",
          "px-4 md:px-6 py-4 text-left",
          row.type === "danger" ? "text-red-600" : "text-black",
          !isReadonly && "hover:bg-gray-50 cursor-pointer",
        ].join(" ")}
      >
        <div className="text-sm font-medium">{row.label}</div>

        {row.valueText ? (
          <div className="ml-auto text-xs text-gray-500">{row.valueText}</div>
        ) : (
          <div className="ml-auto" />
        )}
      </Component>
    );
  }

  // toggle
  return (
    <div
      className={[
        "w-full flex items-center",
        "px-4 md:px-6 py-4",
        isLast ? "" : "border-b border-grayscale-light",
      ].join(" ")}
    >
      <div className="text-sm font-medium text-black">{row.label}</div>

      <div className="ml-auto">
        <Toggle
          checked={!!row.toggleValue}
          onChange={(next) => row.onToggle?.(next)}
        />
      </div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={[
        "relative inline-flex h-6 w-11 items-center rounded-full transition",
        checked ? "bg-primary-accent" : "bg-grayscale-light",
      ].join(" ")}
      aria-pressed={checked}
    >
      <span
        className={[
          "inline-block h-5 w-5 transform rounded-full bg-white transition",
          checked ? "translate-x-5" : "translate-x-1",
        ].join(" ")}
      />
    </button>
  );
}
