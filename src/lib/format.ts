
export function formatCurrency(amount: number, prefix: string) {
  const formatted = new Intl.NumberFormat(undefined, {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  if (prefix === "KES") {
    prefix = "Ksh";
  }

  return `${prefix} ${formatted}`;
}

export const formatDate = (date: Date): string => {
  // without the time part

  return new Intl.DateTimeFormat("en-KE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
};

export const formatDateTime = (date: Date): string => {
  return new Intl.DateTimeFormat("en-KE", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).format(date);
};

export const formatTime = (date: Date): string => {
  return new Intl.DateTimeFormat("en-KE", {
    hour: "numeric",
    minute: "numeric",
  }).format(date);
};


