import React, { useState } from "react";
import { Building2, CheckCircle2, ShieldCheck, TicketIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useValidateTicket, useCastVote } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function VoterPage() {
  const [ticketCode, setTicketCode] = useState("");
  const [pollId, setPollId] = useState("");
  const [validatedData, setValidatedData] = useState<any>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [hasVoted, setHasVoted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const validateMutation = useValidateTicket();
  const castVoteMutation = useCastVote();

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const result = await validateMutation.mutateAsync({
        data: { ticketCode, pollId: parseInt(pollId, 10) }
      });
      setValidatedData(result);
    } catch (err: any) {
      setErrorMsg(err?.data?.error || "Failed to validate ticket. Check code and poll ID.");
    }
  };

  const handleVote = async () => {
    if (!selectedOptionId) {
      setErrorMsg("Please select an option.");
      return;
    }
    setErrorMsg("");
    try {
      await castVoteMutation.mutateAsync({
        data: { ticketCode, optionId: parseInt(selectedOptionId, 10) }
      });
      setHasVoted(true);
    } catch (err: any) {
      setErrorMsg(err?.data?.error || "Failed to cast vote.");
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center">
      <div 
        className="absolute inset-0 z-0 opacity-25 mix-blend-multiply bg-cover bg-center"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/civic-bg.png)` }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-background/90 via-background/80 to-secondary/90" />

      <main className="relative z-10 w-full max-w-5xl p-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        <div className="text-center lg:text-left space-y-6">
          <div className="inline-flex items-center justify-center lg:justify-start gap-3 text-primary mb-2">
            <Building2 className="w-12 h-12" />
            <h1 className="font-serif text-3xl font-black tracking-tight">CivicVote</h1>
          </div>
          <h2 className="text-4xl lg:text-5xl font-serif font-bold text-foreground leading-tight">
            Secure, Anonymous Public Polling
          </h2>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto lg:mx-0">
            Enter your official ticket code to participate in active polls. Your identity is completely detached from your selection.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 pt-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ShieldCheck className="w-5 h-5 text-primary" />
              Anonymous Voting
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <TicketIcon className="w-5 h-5 text-primary" />
              One Ticket, One Vote
            </div>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto relative">
          <div className="absolute top-0 left-0 right-0 h-2 bg-primary rounded-t-lg z-20" />
          
          <Card className="shadow-2xl border-0 bg-card/95 backdrop-blur-sm pt-2">
            {!validatedData && !hasVoted && (
              <div>
                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl">Access Poll</CardTitle>
                  <CardDescription className="text-base">
                    Enter your Poll ID and unique Ticket Code.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleValidate} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="pollId">Poll ID Number</Label>
                      <Input 
                        id="pollId" 
                        type="number" 
                        placeholder="e.g. 1" 
                        required 
                        value={pollId}
                        onChange={(e) => setPollId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ticketCode">Ticket Code</Label>
                      <Input 
                        id="ticketCode" 
                        type="text" 
                        placeholder="e.g. A1B2C3D4" 
                        required 
                        className="uppercase font-mono tracking-widest text-lg"
                        value={ticketCode}
                        onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
                      />
                    </div>
                    {errorMsg && <p className="text-sm font-medium text-destructive bg-destructive/10 p-3 rounded-md">{errorMsg}</p>}
                    <Button type="submit" className="w-full h-12 text-base mt-4" isLoading={validateMutation.isPending}>
                      Validate &amp; Enter
                    </Button>
                  </form>
                </CardContent>
              </div>
            )}

            {validatedData && !hasVoted && (
              <div>
                <CardHeader className="pb-4">
                  <div className="inline-flex items-center gap-2 text-sm font-bold text-primary mb-2 uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4" /> Validated
                  </div>
                  <CardTitle className="text-2xl leading-tight">{validatedData.poll.title}</CardTitle>
                  {validatedData.poll.description && (
                    <CardDescription className="text-base mt-2">
                      {validatedData.poll.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-6">
                  <RadioGroup value={selectedOptionId} onValueChange={setSelectedOptionId}>
                    {validatedData.poll.options.map((opt: any) => (
                      <RadioGroupItem 
                        key={opt.id} 
                        value={opt.id.toString()} 
                        label={opt.text} 
                      />
                    ))}
                  </RadioGroup>
                  {errorMsg && <p className="text-sm font-medium text-destructive bg-destructive/10 p-3 rounded-md">{errorMsg}</p>}
                </CardContent>
                <CardFooter className="flex gap-3 bg-muted/30 rounded-b-lg border-t mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setValidatedData(null)}
                    disabled={castVoteMutation.isPending}
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={handleVote}
                    isLoading={castVoteMutation.isPending}
                  >
                    Cast Ballot
                  </Button>
                </CardFooter>
              </div>
            )}

            {hasVoted && (
              <CardContent className="pt-10 pb-10 text-center space-y-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <CardTitle className="text-3xl font-serif">Vote Recorded</CardTitle>
                <p className="text-muted-foreground">
                  Thank you for participating. Your vote has been securely and anonymously recorded.
                </p>
                <div className="pt-6">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      setHasVoted(false);
                      setValidatedData(null);
                      setTicketCode("");
                      setPollId("");
                    }}
                  >
                    Vote Again
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
          
          <div className="text-center mt-6">
            <Link href="/admin" className="text-sm text-muted-foreground hover:text-primary font-medium transition-colors">
              Go to Admin Portal
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
