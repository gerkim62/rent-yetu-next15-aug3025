import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Pagination as ShadcnPagination,
} from "@/components/ui/pagination";
import { PaginationMeta } from "../schemas/pagination";
import { serializePaginationSearchParams } from "../search-params/pagination";

type Props = PaginationMeta & {
  className?: string;
};

const Pagination = ({
  page,
  totalPages,
  hasNext,
  hasPrev,
  className,
}: Props) => {
  // Don't render if there's only one page or no pages
  if (totalPages <= 1) {
    return null;
  }

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    const showEllipsis = totalPages > 7;

    if (!showEllipsis) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (page <= 4) {
        // Near the beginning
        for (let i = 2; i <= Math.min(5, totalPages - 1); i++) {
          pages.push(i);
        }
        if (totalPages > 5) {
          pages.push("ellipsis");
        }
      } else if (page >= totalPages - 3) {
        // Near the end
        if (totalPages > 5) {
          pages.push("ellipsis");
        }
        for (let i = Math.max(totalPages - 4, 2); i < totalPages; i++) {
          pages.push(i);
        }
      } else {
        // In the middle
        pages.push("ellipsis");
        for (let i = page - 1; i <= page + 1; i++) {
          pages.push(i);
        }
        pages.push("ellipsis");
      }

      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    console.log(pages);
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <ShadcnPagination className={className}>
      <PaginationContent>
        {/* Previous button */}
        <PaginationItem>
          <PaginationPrevious
            // @ts-expect-error since we are using other ways to validate pagination params
            href={
              hasPrev
                ? serializePaginationSearchParams({
                    page: page - 1,
                  })
                : "#"
            }
            className={!hasPrev ? "pointer-events-none opacity-50" : ""}
          />
        </PaginationItem>

        {/* Page numbers */}
        {pageNumbers.map((pageNum, index) => (
          <PaginationItem key={index}>
            {pageNum === "ellipsis" ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                // @ts-expect-error since we are using other ways to validate pagination params
                href={serializePaginationSearchParams({
                  page: pageNum,
                })}
                isActive={pageNum === page}
              >
                {pageNum}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        {/* Next button */}
        <PaginationItem>
          <PaginationNext
            // @ts-expect-error since we are using other ways to validate pagination params
            href={
              hasNext
                ? serializePaginationSearchParams({
                    page: page + 1,
                  })
                : "#"
            }
            className={!hasNext ? "pointer-events-none opacity-50" : ""}
          />
        </PaginationItem>
      </PaginationContent>
    </ShadcnPagination>
  );
};

export default Pagination;
