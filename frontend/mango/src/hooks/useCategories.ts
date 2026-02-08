import { useQuery } from "@tanstack/react-query";
import getCategories from "../service/auction/category/fetchCategory";

const useCategories = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    select: (data) => data.contents,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  return { categories: data, isLoading, isError };
};

export default useCategories;
