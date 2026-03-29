import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NotFound from "@/pages/not-found";

import VoterPage from "./pages/voter";
import AdminDashboard from "./pages/admin-dashboard";
import AdminCreatePoll from "./pages/admin-create-poll";
import AdminPollDetail from "./pages/admin-poll-detail";

// Configure react query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={VoterPage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/polls/new" component={AdminCreatePoll} />
      <Route path="/admin/polls/:pollId" component={AdminPollDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
