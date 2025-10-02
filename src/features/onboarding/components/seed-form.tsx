// // @ts-nocheck
// "use client";

// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { toast } from "sonner";
// import { seedDatabase } from "../actions/seed";
// import { getReadableActionResult } from "@/lib/safe-action";
// import { Loader2, Database } from "lucide-react";

// const DEFAULT_VALUES = {
//   propertiesCount: 5,
//   unitsPerProperty: 10,
//   tenantPercentage: 70,
//   paymentsPerTenant: 3,
//   expensesCount: 20,
//   discountPercentage: 30,
// } as const;

// export function SeedForm() {
//   const [isLoading, setIsLoading] = useState(false);
//   const [result, setResult] = useState<{
//     properties: number;
//     units: number;
//     tenants: number;
//     tenancies: number;
//     payments: number;
//     expenses: number;
//     discounts: number;
//     rents: number;
//   } | null>(null);

//   const [formData, setFormData] = useState(DEFAULT_VALUES);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsLoading(true);
//     setResult(null);

//     try {
//       const actionResult = await seedDatabase(formData);
//       const readable = getReadableActionResult(actionResult);

//       if (readable.success) {
//         toast.success(readable.message);
//         if (readable.data && typeof readable.data === "object") {
//           setResult(readable.data as typeof result);
//         }
//       } else {
//         toast.error(readable.message);
//       }
//     } catch (error) {
//       toast.error(
//         error instanceof Error ? error.message : "Failed to seed database"
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleInputChange =
//     (field: keyof typeof formData) =>
//     (e: React.ChangeEvent<HTMLInputElement>) => {
//       const value = parseInt(e.target.value, 10);
//       if (!isNaN(value)) {
//         setFormData((prev) => ({ ...prev, [field]: value }));
//       }
//     };

//   return (
//     <div className="space-y-6">
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             <Database className="h-5 w-5" />
//             Seed Database
//           </CardTitle>
//           <CardDescription>
//             Generate test data for your organization. This will create
//             properties, units, tenants, payments, expenses, discounts, and rent
//             records.
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleSubmit} className="space-y-6">
//             <div className="grid gap-6 md:grid-cols-2">
//               <div className="space-y-2">
//                 <Label htmlFor="propertiesCount">Number of Properties</Label>
//                 <Input
//                   id="propertiesCount"
//                   type="number"
//                   min={1}
//                   max={100}
//                   value={formData.propertiesCount}
//                   onChange={handleInputChange("propertiesCount")}
//                   disabled={isLoading}
//                 />
//                 <p className="text-sm text-muted-foreground">
//                   Total properties to create (1-100)
//                 </p>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="unitsPerProperty">Units per Property</Label>
//                 <Input
//                   id="unitsPerProperty"
//                   type="number"
//                   min={1}
//                   max={100}
//                   value={formData.unitsPerProperty}
//                   onChange={handleInputChange("unitsPerProperty")}
//                   disabled={isLoading}
//                 />
//                 <p className="text-sm text-muted-foreground">
//                   Number of units for each property (1-100)
//                 </p>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="tenantPercentage">Tenant Occupancy (%)</Label>
//                 <Input
//                   id="tenantPercentage"
//                   type="number"
//                   min={0}
//                   max={100}
//                   value={formData.tenantPercentage}
//                   onChange={handleInputChange("tenantPercentage")}
//                   disabled={isLoading}
//                 />
//                 <p className="text-sm text-muted-foreground">
//                   Percentage of units with tenants (0-100%)
//                 </p>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="paymentsPerTenant">Payments per Tenant</Label>
//                 <Input
//                   id="paymentsPerTenant"
//                   type="number"
//                   min={0}
//                   max={100}
//                   value={formData.paymentsPerTenant}
//                   onChange={handleInputChange("paymentsPerTenant")}
//                   disabled={isLoading}
//                 />
//                 <p className="text-sm text-muted-foreground">
//                   Number of payment records per tenant (0-100)
//                 </p>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="expensesCount">Total Expenses</Label>
//                 <Input
//                   id="expensesCount"
//                   type="number"
//                   min={0}
//                   max={100}
//                   value={formData.expensesCount}
//                   onChange={handleInputChange("expensesCount")}
//                   disabled={isLoading}
//                 />
//                 <p className="text-sm text-muted-foreground">
//                   Total expense records to create (0-100)
//                 </p>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="discountPercentage">
//                   Discount Probability (%)
//                 </Label>
//                 <Input
//                   id="discountPercentage"
//                   type="number"
//                   min={0}
//                   max={100}
//                   value={formData.discountPercentage}
//                   onChange={handleInputChange("discountPercentage")}
//                   disabled={isLoading}
//                 />
//                 <p className="text-sm text-muted-foreground">
//                   Chance of creating a discount per tenant (0-100%)
//                 </p>
//               </div>
//             </div>

//             <Button type="submit" disabled={isLoading} className="w-full">
//               {isLoading ? (
//                 <>
//                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                   Seeding Database...
//                 </>
//               ) : (
//                 <>
//                   <Database className="mr-2 h-4 w-4" />
//                   Seed Database
//                 </>
//               )}
//             </Button>
//           </form>
//         </CardContent>
//       </Card>

//       {result && (
//         <Card>
//           <CardHeader>
//             <CardTitle>Seeding Results</CardTitle>
//             <CardDescription>
//               Successfully created the following records
//             </CardDescription>
//           </CardHeader>
//           <CardContent>
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Properties</p>
//                 <p className="text-2xl font-bold">{result.properties}</p>
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Units</p>
//                 <p className="text-2xl font-bold">{result.units}</p>
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Tenants</p>
//                 <p className="text-2xl font-bold">{result.tenants}</p>
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Tenancies</p>
//                 <p className="text-2xl font-bold">{result.tenancies}</p>
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Payments</p>
//                 <p className="text-2xl font-bold">{result.payments}</p>
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Expenses</p>
//                 <p className="text-2xl font-bold">{result.expenses}</p>
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Discounts</p>
//                 <p className="text-2xl font-bold">{result.discounts}</p>
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm text-muted-foreground">Rent Records</p>
//                 <p className="text-2xl font-bold">{result.rents}</p>
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//       )}
//     </div>
//   );
// }
