import { useEffect, useState } from "react";
import fetchCategories from "../service/core/category/fetchCategory";

type Category = { id: number; name: string };

const useBoardCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    const run = async () => {
      try {
        setIsLoading(true);

        const res = await fetchCategories();

        // fetchCategories가 뭘 반환하든 배열만 뽑아오기
        const candidates = [
          res,
          (res as any)?.data,
          (res as any)?.data?.data,
          (res as any)?.data?.categories,
          (res as any)?.data?.data?.categories,
          (res as any)?.data?.contents,
          (res as any)?.data?.data?.contents,
        ];
        const list = candidates.find(Array.isArray) as any[] | undefined;

        const normalized: Category[] = (list ?? []).map((c: any) => ({
          id: Number(c.id),
          name: String(c.name),
        }));

        if (!alive) return;
        setCategories(normalized);
      } finally {
        if (!alive) return;
        setIsLoading(false);
      }
    };

    run();

    return () => {
      alive = false;
    };
  }, []);

  return { categories, isLoading };
};

export default useBoardCategories;
