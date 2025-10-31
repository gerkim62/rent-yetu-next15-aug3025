import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ActionButton } from "@/components/ui/action-button";
import ExpensesFilters from "@/features/expenses/components/filters";
import { ExportExpenses } from "@/features/expenses/components/export-expenses";
import { UpsertExpenseModal } from "@/features/expenses/components/upsert";
import { loadExpensesFiltersSearchParams } from "@/features/expenses/search-params/filters";
import { getExpenses } from "@/features/expenses/server/get-expenses";
import { getExpenseStats } from "@/features/expenses/server/get-expense-stats";
import { deleteExpense } from "@/features/expenses/actions/delete-expense";
import { formatCurrency } from "@/lib/format";
import { StatCard, StatsGrid, ErrorLoading } from "@/shared/components";
import Pagination from "@/shared/components/pagination";
import DetailsViewDialog from "@/shared/components/details-view-dialog";
import { format } from "date-fns-tz";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import {
  DollarSign,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  TrendingUp,
  User,
  Info,
} from "lucide-react";
import Link from "next/link";



export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[]>>;
}) {
  const awaitedSearchParams = await searchParams;
  const filters = loadExpensesFiltersSearchParams(awaitedSearchParams);

  const [result, statsResult] = await Promise.all([
    getExpenses(filters),
    getExpenseStats(),
  ]);

  if (!result?.data?.success || !result?.data?.payload) {
    return (
      <div className="flex-1 space-y-4">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
          </div>
        </div>
        <Card>
          <CardContent className="py-8">
            <ErrorLoading
              title="Error loading expenses"
              subtitle={result?.data?.message || "Failed to load expenses"}
              icon={<Receipt />}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const expenses = result.data.payload.expenses;
  const orgMembers = result.data.payload.orgMembers;

  let stats = { totalExpenses: 0, totalAmount: 0, thisMonthAmount: 0 };
  if (statsResult?.data?.success && statsResult?.data?.payload) {
    stats = statsResult.data.payload;
  }
  const { totalExpenses, totalAmount, thisMonthAmount } = stats;

  const averageExpense = totalExpenses > 0 ? totalAmount / totalExpenses : 0;

  return (
    <div className="min-h-full bg-background">
      <div className="space-y-8">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
            <div className="flex items-center gap-2">
              <UpsertExpenseModal>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Expense
                </Button>
              </UpsertExpenseModal>
            </div>
          </div>
          <p className="hidden md:block text-muted-foreground mt-1 w-full">
            Track and manage property expenses
          </p>
        </div>

        {/* Summary Cards */}
        <StatsGrid>
          <StatCard
            title="Total Expenses"
            value={totalExpenses.toString()}
            description="All recorded expenses"
            icon={Receipt}
          />
          <StatCard
            title="Total Amount"
            value={formatCurrency(totalAmount, "Ksh")}
            description="Sum of all expenses"
            icon={DollarSign}
          />
          <StatCard
            title={`${format(new Date(), "MMMM", { timeZone: LOCAL_TIMEZONE })} Amount`}
            value={formatCurrency(thisMonthAmount, "Ksh")}
            description="Expenses this month"
            icon={TrendingUp}
          />
          <StatCard
            title="Average Expense"
            value={formatCurrency(averageExpense, "Ksh")}
            description="Average amount per expense"
            icon={DollarSign}
          />
        </StatsGrid>

        {/* Filters */}
        <ExpensesFilters orgMembers={orgMembers} />

        {/* Expenses Table */}
        <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border  py-0">
          <div className="sm:p-6 lg:p-8">
            <CardHeader className="px-0">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Expense Records</CardTitle>
                  <CardDescription className="hidden sm:block">
                    Track and manage all property-related expenses
                  </CardDescription>
                </div>
                <ExportExpenses
                  visibleData={expenses.map((expense) => {
                    const affectedPropertiesNames = expense.affectedProperties
                      .map((p) => p.name)
                      .join(", ");

                    const affectedUnitsNames = expense.affectedUnits
                      .map((u) => `${u.property.name} - ${u.name}`)
                      .join(", ");

                    return {
                      "Expense ID": expense.id,
                      Description: expense.description ?? "",
                      "Amount (Ksh)": expense.amount.toFixed(2),
                      Date: new Date(expense.date).toISOString().split("T")[0],
                      "Added By (Name)": expense.addedBy.name,
                      "Added By (Email)": expense.addedBy.email,
                      "Affected Properties": affectedPropertiesNames || "None",
                      "Affected Units": affectedUnitsNames || "None",
                    };
                  })}
                />
              </div>
            </CardHeader>
            <CardContent className="px-0">
              {expenses.length === 0 ? (
                <div className="py-8">
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Receipt />
                      </EmptyMedia>
                      <EmptyTitle>No expenses found</EmptyTitle>
                      <EmptyDescription>
                        {filters.q || filters.addedById
                          ? "No expenses match your current filters."
                          : "Get started by adding your first expense."}
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      {filters.q || filters.addedById ? (
                        <Button asChild variant="link">
                          <Link href="/expenses">Clear filters</Link>
                        </Button>
                      ) : (
                        <UpsertExpenseModal>
                          <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Expense
                          </Button>
                        </UpsertExpenseModal>
                      )}
                    </EmptyContent>
                  </Empty>
                </div>
              ) : (
                <div className="rounded border sm:border-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Description</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Added By</TableHead>
                          <TableHead>Affected Properties</TableHead>
                          <TableHead>Affected Units</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {expenses.map((expense) => (
                          <TableRow key={expense.id}>
                            <TableCell className="font-medium">
                              {expense.description ? (
                                expense.description.length > 20 ? (
                                  <DetailsViewDialog
                                    title="Expense Description"
                                    description={expense.description}
                                  >
                                    <Button variant="link" className="gap-1 p-0 h-auto text-left no-underline">
                                      {expense.description.slice(0, 20)}... <Info className="w-3 h-3" />
                                    </Button>
                                  </DetailsViewDialog>
                                ) : (
                                  expense.description
                                )
                              ) : (
                                "No description"
                              )}
                            </TableCell>
                            <TableCell>
                              {formatCurrency(expense.amount, "Ksh")}
                            </TableCell>
                            <TableCell>
                              {format(expense.date, "PPP", { timeZone: LOCAL_TIMEZONE })}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4" />
                                {expense.addedBy.name || expense.addedBy.email}
                              </div>
                            </TableCell>
                            <TableCell>
                              {expense.affectedProperties.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {expense.affectedProperties.map((prop) => (
                                    <Badge key={prop.id} variant="secondary">
                                      {prop.name}
                                    </Badge>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">None</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {expense.affectedUnits.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {expense.affectedUnits.map((unit) => (
                                    <Badge key={unit.id} variant="outline">
                                      {unit.property.name} - {unit.name}
                                    </Badge>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">None</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <UpsertExpenseModal expense={expense}>
                                  <Button variant="ghost" size="sm">
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </UpsertExpenseModal>
                                <ActionButton
                                  action={deleteExpense.bind(null, {
                                    id: expense.id,
                                  })}
                                  requireAreYouSure
                                  areYouSureDescription="The selected expense will be permanently deleted. This action cannot be undone."
                                  yesText="Yes, delete"
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  <span className="sr-only">Delete payment</span>
                                </ActionButton>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </div>
        </Card>

        {/* Pagination */}
        <Pagination
          {...result.data.pagination}
          existingSearchParams={awaitedSearchParams}
        />
      </div>
    </div>
  );
}
