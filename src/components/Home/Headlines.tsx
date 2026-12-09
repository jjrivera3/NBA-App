import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import useNews from "../../hooks/useNews";

interface NewsArticle {
  link: string;
  headline: string;
}

const Headlines = ({ count = 5 }: { count?: number }) => {
  const { data, isLoading, isError } = useNews({});
  const articles: NewsArticle[] = Array.isArray(data) ? data.slice(0, count) : [];

  return (
    <div className={cn(panel, "flex-1 p-5")}>
      <h2 className="mb-1 text-[20px] font-bold">Headlines</h2>
      {isLoading ? (
        Array.from({ length: count }, (_, i) => <Skeleton key={i} className="my-4 h-[18px]" />)
      ) : isError ? (
        <p className="mt-2 text-red-300">Couldn't load headlines.</p>
      ) : (
        articles.map((a, i) => (
          <a
            key={a.link}
            href={a.link}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "block py-3 text-[14px] leading-[1.45] text-gray-100 hover:text-orange-light",
              i > 0 && "border-t border-line",
            )}
          >
            {a.headline}
          </a>
        ))
      )}
    </div>
  );
};

export default Headlines;
