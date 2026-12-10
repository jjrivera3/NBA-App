import * as React from "react";

/** An <img> that swaps to `fallback` if the source fails to load. Loads lazily unless told otherwise. */
function Img({ src, fallback, alt = "", loading = "lazy", decoding = "async", ...props }: React.ComponentProps<"img"> & { fallback?: string }) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    setFailed(false);
  }, [src]);
  return (
    <img
      src={failed && fallback ? fallback : src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={() => fallback && setFailed(true)}
      {...props}
    />
  );
}

export { Img };
