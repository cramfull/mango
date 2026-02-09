import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../../store/auth/useAuthStore";

const SigninFallback = () => {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    login()
      .then(() => {
        return navigate("/");
      })
      .catch((err) => {
        console.log(err);
        navigate("/auth/signin", { replace: true });
      });
  }, [login, navigate]);

  return null;
};

export default SigninFallback;
