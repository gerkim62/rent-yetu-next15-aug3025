export default function PropertiesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
        <p className="text-muted-foreground">Manage your property portfolio</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Greenwood Apartments</h3>
          <p className="text-sm text-muted-foreground">24 units • Downtown</p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Sunset Villas</h3>
          <p className="text-sm text-muted-foreground">12 units • Suburbs</p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Downtown Lofts</h3>
          <p className="text-sm text-muted-foreground">
            18 units • City Center
          </p>
        </div>
      </div>
    </div>
  );
}
