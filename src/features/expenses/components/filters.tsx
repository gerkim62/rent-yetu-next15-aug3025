import { FilterBar, FilterOption } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";

type Props = {
  orgMembers: { id: number; name: string }[];
};

export default function ExpensesFilters({ orgMembers }: Props) {
  const orgMembersOptions = [
    { label: "All Members", value: "unspecified" },
    ...orgMembers.map((member) => ({
      label: member.name,
      value: member.id.toString(),
    })),
  ] satisfies [FilterOption<string>, ...FilterOption<string>[]];

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <SearchInput />
      <FilterBar
        filters={[
          {
            searchParam: "addedById",
            placeholder: "Filter by member",
            options: orgMembersOptions,
          },
        ]}
      />
    </div>
  );
}
