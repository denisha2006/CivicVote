import React, { useState } from "react";
import { useRoute, Link } from "wouter";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Ticket as TicketIcon, BarChart3, Loader2, CheckCircle2, ShieldAlert } from "lucide-react";
import { 
  useGetPoll, 
  useGetPollResults, 
  useListTickets, 
  useGenerateTickets,
  getListTicketsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";

export default function AdminPollDetail() {
  const [, params] = useRoute("/admin/polls/:pollId");
  const pollId = parseInt(params?.pollId || "0", 10);
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<"results" | "tickets">("results");
  const [ticketCount, setTicketCount] = useState("50");
  const [generateError, setGenerateError] = useState("");

  const { data: poll, isLoading: pollLoading } = useGetPoll(pollId);
  const { data: results, isLoading: resultsLoading } = useGetPollResults(pollId);
  const { data: tickets, isLoading: ticketsLoading } = useListTickets(pollId);
  
  const generateTicketsMutation = useGenerateTickets();

  const handleGenerateTickets = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerateError("");
    const count = parseInt(ticketCount, 10);
    if (isNaN(count) || count < 1 || count > 500) {
      setGenerateError("Please enter a valid number between 1 and 500.");
      return;
    }
    
    try {
      await generateTicketsMutation.mutateAsync({
        pollId,
        data: { count }
      });
      queryClient.invalidateQueries({ queryKey: getListTicketsQueryKey(pollId) });
      setTicketCount("50");
    } catch (err: any) {
      setGenerateError(err.error || "Failed to generate tickets.");
    }
  };

  if (pollLoading || resultsLoading || ticketsLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center p-32">
          <Loader2 className="w-12 h-12 animate-spin text-primary/50" />
        </div>
      </AdminLayout>
    );
  }

  if (!poll || !results) {
    return (
      <AdminLayout>
        <div className="bg-destructive/10 text-destructive p-6 rounded-lg font-semibold">
          Poll not found or error loading data.
        </div>
      </AdminLayout>
    );
  }

  const unusedTickets = tickets?.filter(t => !t.used).length || 0;
  const usedTickets = tickets?.filter(t => t.used).length || 0;

  // Prepare chart data colors
  const colors = ["#1e3a8a", "#0284c7", "#0d9488", "#0891b2", "#0f766e", "#4338ca"];

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link href="/admin" className="text-primary hover:underline inline-flex items-center gap-2 font-medium text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>

      <div className="space-y-6">
        {/* Header Header */}
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-sm border border-border">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
                  ID: {poll.id}
                </Badge>
                <Badge variant={results.totalVotes > 0 ? "success" : "secondary"}>
                  {results.totalVotes > 0 ? "Active Voting" : "Ready"}
                </Badge>
              </div>
              <h1 className="text-3xl font-serif font-bold text-foreground mb-2">{poll.title}</h1>
              <p className="text-muted-foreground max-w-3xl text-lg">
                {poll.description || "No description provided."}
              </p>
            </div>
            
            <div className="flex gap-4 shrink-0">
              <div className="bg-slate-50 border rounded-lg p-4 text-center min-w-[120px]">
                <div className="text-3xl font-black text-primary">{results.totalVotes}</div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">Total Votes</div>
              </div>
              <div className="bg-slate-50 border rounded-lg p-4 text-center min-w-[120px]">
                <div className="text-3xl font-black text-slate-700">{tickets?.length || 0}</div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">Total Tickets</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-border mb-6">
          <button
            className={`px-6 py-3 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === "results" ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            }`}
            onClick={() => setActiveTab("results")}
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Live Results
            </div>
          </button>
          <button
            className={`px-6 py-3 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === "tickets" ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            }`}
            onClick={() => setActiveTab("tickets")}
          >
            <div className="flex items-center gap-2">
              <TicketIcon className="w-4 h-4" />
              Ticket Management
            </div>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "results" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Vote Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {results.totalVotes === 0 ? (
                  <div className="h-[300px] flex items-center justify-center text-slate-400 font-medium">
                    No votes have been cast yet.
                  </div>
                ) : (
                  <div className="h-[400px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={results.results} margin={{ top: 20, right: 30, left: 0, bottom: 50 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis 
                          dataKey="text" 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 12 }}
                          angle={-25}
                          textAnchor="end"
                          interval={0}
                        />
                        <YAxis 
                          allowDecimals={false}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b' }}
                        />
                        <Tooltip 
                          cursor={{ fill: '#f8fafc' }}
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="votes" radius={[4, 4, 0, 0]} maxBarSize={60}>
                          {results.results.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ballot Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {poll.options.map((opt, i) => {
                  const res = results.results.find(r => r.optionId === opt.id);
                  const votes = res?.votes || 0;
                  const percentage = results.totalVotes > 0 ? Math.round((votes / results.totalVotes) * 100) : 0;
                  
                  return (
                    <div key={opt.id} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-foreground">{opt.text}</span>
                        <span className="text-slate-500 font-mono">{votes} votes ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className="h-full transition-all duration-1000 ease-out rounded-full" 
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: colors[i % colors.length] 
                          }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "tickets" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            <Card className="lg:col-span-1 h-fit">
              <CardHeader className="bg-slate-50 border-b">
                <CardTitle>Generate Tickets</CardTitle>
                <CardDescription>Create secure access codes for voters.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleGenerateTickets} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Quantity</Label>
                    <Input 
                      type="number" 
                      min="1" 
                      max="500" 
                      value={ticketCount}
                      onChange={(e) => setTicketCount(e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">Max 500 per batch.</p>
                  </div>
                  {generateError && <p className="text-sm text-destructive font-medium">{generateError}</p>}
                  <Button type="submit" className="w-full" isLoading={generateTicketsMutation.isPending}>
                    Generate Keys
                  </Button>
                </form>

                <div className="mt-8 space-y-3 border-t pt-6">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 flex items-center gap-2"><ShieldAlert className="w-4 h-4"/> Unused Tickets</span>
                    <span className="font-mono font-bold text-foreground">{unusedTickets}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600"/> Used Tickets</span>
                    <span className="font-mono font-bold text-foreground">{usedTickets}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Ticket Registry</CardTitle>
                <CardDescription>Complete manifest of valid voter keys for this poll.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[600px] overflow-y-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-slate-50 text-slate-500 sticky top-0 border-y shadow-sm">
                      <tr>
                        <th className="px-6 py-3 font-semibold uppercase tracking-wider">Ticket Code</th>
                        <th className="px-6 py-3 font-semibold uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 font-semibold uppercase tracking-wider text-right">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tickets?.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                            No tickets generated yet.
                          </td>
                        </tr>
                      ) : (
                        tickets?.map(ticket => (
                          <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-3 font-mono font-bold text-slate-700 tracking-wider">
                              {ticket.code}
                            </td>
                            <td className="px-6 py-3">
                              {ticket.used ? (
                                <Badge variant="secondary" className="text-slate-500 bg-slate-100 border-slate-200">
                                  Used
                                </Badge>
                              ) : (
                                <Badge variant="success" className="bg-green-100 text-green-700 border-green-200">
                                  Valid
                                </Badge>
                              )}
                            </td>
                            <td className="px-6 py-3 text-right text-slate-500 tabular-nums">
                              {new Date(ticket.createdAt).toLocaleString(undefined, { 
                                dateStyle: 'short', timeStyle: 'short' 
                              })}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
