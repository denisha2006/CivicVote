import React, { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useCreatePoll, useCreateOption, getListPollsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminCreatePoll() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState([{ id: 1, text: "" }, { id: 2, text: "" }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const createPollMutation = useCreatePoll();
  const createOptionMutation = useCreateOption();

  const handleAddOption = () => {
    setOptions([...options, { id: Date.now(), text: "" }]);
  };

  const handleRemoveOption = (id: number) => {
    if (options.length <= 2) return;
    setOptions(options.filter((o) => o.id !== id));
  };

  const handleOptionChange = (id: number, text: string) => {
    setOptions(options.map((o) => (o.id === id ? { ...o, text } : o)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    
    const validOptions = options.filter(o => o.text.trim().length > 0);
    if (validOptions.length < 2) {
      setErrorMsg("Please provide at least 2 valid options.");
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Create Poll
      const poll = await createPollMutation.mutateAsync({
        data: { title, description: description || null }
      });

      // 2. Create Options
      await Promise.all(
        validOptions.map(opt => 
          createOptionMutation.mutateAsync({
            pollId: poll.id,
            data: { text: opt.text.trim() }
          })
        )
      );

      queryClient.invalidateQueries({ queryKey: getListPollsQueryKey() });
      setLocation(`/admin/polls/${poll.id}`);
    } catch (err: any) {
      setErrorMsg(err.error || "Failed to create poll.");
      setIsSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link href="/admin" className="text-primary hover:underline inline-flex items-center gap-2 font-medium text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>

      <Card className="max-w-3xl border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle className="text-3xl">Create New Poll</CardTitle>
          <CardDescription className="text-lg">
            Define the prompt and the available choices for your constituents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form id="create-poll-form" onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-base">Poll Title</Label>
                <Input 
                  id="title" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Prop 1: City Park Renovation Allocation" 
                  required 
                  className="text-lg py-6"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide context or supplementary information..."
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-card px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <div>
                <Label className="text-base">Voting Options</Label>
                <p className="text-sm text-muted-foreground mb-4">Add the choices that will appear on the ballot.</p>
              </div>
              
              <div className="space-y-3">
                {options.map((opt, index) => (
                  <div key={opt.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </div>
                    <Input 
                      value={opt.text}
                      onChange={(e) => handleOptionChange(opt.id, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="flex-1"
                      required
                    />
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon"
                      onClick={() => handleRemoveOption(opt.id)}
                      disabled={options.length <= 2}
                      className="text-slate-400 hover:text-destructive"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                ))}
              </div>
              
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleAddOption}
                className="mt-2 text-primary border-primary/30 bg-primary/5 hover:bg-primary hover:text-primary-foreground"
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Add Option
              </Button>
            </div>
            
            {errorMsg && (
              <div className="bg-destructive/10 text-destructive text-sm font-semibold p-4 rounded-md">
                {errorMsg}
              </div>
            )}
          </form>
        </CardContent>
        <CardFooter className="bg-slate-50/50 border-t flex justify-end py-4">
          <Button 
            type="submit" 
            form="create-poll-form" 
            size="lg"
            isLoading={isSubmitting}
          >
            Create Poll & Proceed
          </Button>
        </CardFooter>
      </Card>
    </AdminLayout>
  );
}
