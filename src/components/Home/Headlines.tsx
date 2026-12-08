import { Box, Link, Skeleton, Text } from "@chakra-ui/react";
import useNews from "../../hooks/useNews";
import { panel } from "./panel";

interface NewsArticle {
  link: string;
  headline: string;
}

const Headlines = ({ count = 5 }: { count?: number }) => {
  const { data, isLoading, isError } = useNews({});
  const articles: NewsArticle[] = Array.isArray(data) ? data.slice(0, count) : [];

  return (
    <Box {...panel} p={5} flex="1">
      <Text as="h2" fontSize="20px" fontWeight={700} mb={1}>
        Headlines
      </Text>
      {isLoading ? (
        Array.from({ length: count }, (_, i) => (
          <Skeleton key={i} height="18px" my={4} startColor="#2a2b31" endColor="#33343a" />
        ))
      ) : isError ? (
        <Text color="red.300" mt={2}>Couldn't load headlines.</Text>
      ) : (
        articles.map((a, i) => (
          <Link
            key={a.link}
            href={a.link}
            isExternal
            display="block"
            py={3}
            borderTop={i ? "1px solid #33343a" : undefined}
            color="gray.100"
            fontSize="14px"
            lineHeight={1.45}
            _hover={{ color: "#ffb84d" }}
          >
            {a.headline}
          </Link>
        ))
      )}
    </Box>
  );
};

export default Headlines;
