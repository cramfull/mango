import client from "../../client";

const fetchLogout = async () => {
  const response = await client.post(
    "/core/api/v1/auth/logout",
    {},
    { withCredentials: true },
  );
  return response;
};

export default fetchLogout;
