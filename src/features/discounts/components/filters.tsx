import { FilterBar, FilterOption } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";

type Props = {
  properties: { id: number; name: string }[];
};

export default function DiscountFilters({ properties }: Props) {
  const propertyOptions = [
    { label: "All Properties", value: "all" },
    ...properties.map((property) => ({
      label: property.name,
      value: String(property.id),
    })),
  ] satisfies [FilterOption<string>, ...FilterOption<string>[]];

  const tenantStatusOptions = [
    { label: "All Tenants", value: "all" },
    { label: "Active Tenants", value: "active" },
    { label: "Inactive Tenants", value: "inactive" },
  ] satisfies [FilterOption<string>, ...FilterOption<string>[]];

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <SearchInput placeholder="Search by tenant, unit, property..." />
      <FilterBar
        filters={[
          {
            searchParam: "propertyId",
            placeholder: "Property",
            options: propertyOptions,
          },
          {
            searchParam: "tenantStatus",
            placeholder: "Tenant status",
            options: tenantStatusOptions,
          },
        ]}
      />
    </div>
  );
}
