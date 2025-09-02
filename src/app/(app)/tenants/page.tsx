export default function TenantsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
        <p className="text-muted-foreground">
          Manage your tenants and their information
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">John Doe</h3>
          <p className="text-sm text-muted-foreground">
            Unit 101 • Greenwood Apartments
          </p>
          <p className="text-sm text-muted-foreground">Rent: $1,200/month</p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Jane Smith</h3>
          <p className="text-sm text-muted-foreground">
            Unit 205 • Sunset Villas
          </p>
          <p className="text-sm text-muted-foreground">Rent: $1,500/month</p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Mike Johnson</h3>
          <p className="text-sm text-muted-foreground">
            Unit 302 • Downtown Lofts
          </p>
          <p className="text-sm text-muted-foreground">Rent: $1,800/month</p>
        </div>
      </div>
    </div>
  );
}
