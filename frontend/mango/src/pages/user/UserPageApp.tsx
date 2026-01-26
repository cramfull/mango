import { useEffect, useState } from "react";

export default function UserMyApp(breakpoint = 768) {
  const [isApp, setIsApp] = useState(() => window.innerWidth < breakpoint);

  useEffect(() => {
    const onResize = () => setIsApp(window.innerWidth < breakpoint);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);

  return isApp;
}
