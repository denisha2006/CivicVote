import React from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, PlusCircle, Trash2, List, Loader2 } from "lucide-react";
import { useListPolls, useDeletePoll, getListPollsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminDashboard() {
  const { data: polls, isLoading } = useListPolls();
  const deleteMutation = useDeletePoll();
  const queryClient = useQueryClient();

  const handleDelete = async (e: React.MouseEvent, pollId: number) => {
    e.preventDefault();
    if (confirm("Are you sure you want to delete this poll? This will erase all options, tickets, and votes forever.")) {
      await deleteMutation.mutateAsync({ pollId });
      queryClient.invalidateQueries({ queryKey: getListPollsQueryKey() });
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold text-foreground">Polls Dashboard</h2>
          <p className="text-muted-foreground mt-1 text-lg">Manage active civic polls and elections.</p>
        </div>
        <Link href="/admin/polls/new">
          <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
            <PlusCircle className="mr-2 w-5 h-5" />
            Create New Poll
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center p-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary/50" />
        </div>
      ) : polls?.length === 0 ? (
        <Card className="bg-transparent border-dashed border-2 border-slate-300">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <List className="w-8 h-8 text-slate-400" />
            </div>
            <CardTitle className="text-xl mb-2 text-slate-700">No Polls Found</CardTitle>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Get started by creating your first anonymous poll to start collecting secure votes.
            </p>
            <Link href="/admin/polls/new">
              <Button variant="outline">Create a Poll</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {polls?.map((poll) => (
            <Link key={poll.id} href={`/admin/polls/${poll.id}`}>
              <Card className="h-full hover:shadow-md transition-shadow group cursor-pointer hover:border-primary/30 flex flex-col">
                <CardHeader className="bg-white border-b-0 pb-2">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="bg-slate-50">ID: {poll.id}</Badge>
                    <button 
                      onClick={(e) => handleDelete(e, poll.id)}
                      className="text-slate-300 hover:text-destructive transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <CardTitle className="text-xl leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {poll.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <CardDescription className="line-clamp-3 mb-4">
                    {poll.description || "No description provided."}
                  </CardDescription>
                </CardContent>
                <div className="p-6 pt-0 mt-auto flex items-center gap-4 text-sm text-slate-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {new Date(poll.createdAt).toLocaleDateString()}
                  </div>
                </div>
                {/* Decorative bottom border */}
                <div className="h-1 w-full bg-primary/10 group-hover:bg-primary transition-colors" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
