import { useContributions } from "@/hooks/use-contributions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Download } from "lucide-react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ReportsPage() {
  const { data: contributions } = useContributions();

  const handleExport = () => {
    // Basic CSV Export implementation
    if (!contributions) return;

    const headers = ["Date", "Member", "Type", "Amount", "Notes"];
    const csvContent = [
      headers.join(","),
      ...contributions.map(c => [
        c.date,
        c.member?.fullName || "Anonymous",
        c.type,
        (c.amount / 100).toFixed(2),
        `"${c.notes || ""}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `contributions_report_${format(new Date(), "yyyy-MM-dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalAmount = contributions?.reduce((sum, c) => sum + c.amount, 0) || 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-display">Reports</h2>
          <p className="text-slate-500 mt-1">Generate and export financial reports</p>
        </div>
        <Button 
          variant="outline"
          onClick={handleExport}
          className="border-slate-300"
        >
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-slate-900 text-white border-none shadow-lg shadow-slate-900/20">
          <CardHeader>
            <CardTitle className="text-slate-200 text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ${(totalAmount / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-slate-400 text-sm mt-1">All time recorded</p>
          </CardContent>
        </Card>
        
        {/* Placeholder metric cards */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500">Average Contribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
               {contributions && contributions.length > 0 
                 ? `$${((totalAmount / contributions.length) / 100).toFixed(2)}`
                 : "$0.00"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500">Total Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              {contributions?.length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Report</CardTitle>
          <CardDescription>Comprehensive list of all contributions</CardDescription>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contributions?.slice(0, 50).map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{format(new Date(c.date), "MMM d, yyyy")}</TableCell>
                  <TableCell>{c.member?.fullName || "Anonymous"}</TableCell>
                  <TableCell className="capitalize">{c.type}</TableCell>
                  <TableCell className="text-slate-500 max-w-xs truncate">{c.notes}</TableCell>
                  <TableCell className="text-right font-medium">${(c.amount / 100).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {contributions && contributions.length > 50 && (
            <p className="text-center text-sm text-slate-500 mt-4">Showing first 50 records. Export to see all.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
