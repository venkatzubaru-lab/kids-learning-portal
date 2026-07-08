export const formatDate = (value: string | null | undefined) => {
  if (!value) {
    return "Not played yet";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
};
