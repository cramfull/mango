import React, { useEffect, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const { accessToken } = useAuthStore();
    const location = useLocation();
    const isInitialCheck = useRef(true);

    useEffect(() => {
        // 처음 진입했을 때 토큰이 없는 경우에만 알림을 띄움
        // 페이지 이용 중 로그아웃하여 토큰이 사라지는 경우에는 알림을 생략함
        if (isInitialCheck.current && !accessToken) {
            alert("로그인이 필요한 서비스입니다.");
        }
        isInitialCheck.current = false;
    }, [accessToken]);

    if (!accessToken) {
        // 히스토리 루프 방지를 위해 replace 적용
        return <Navigate to="/auth/signin" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
