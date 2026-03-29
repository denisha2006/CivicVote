import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NotFound from "@/pages/not-found";
import VoterPage from "./pages/voter";
import AdminDashboard from "./pages/admin-dashboard";
import AdminCreatePoll from "./pages/admin-create-poll";
import AdminPollDetail from "./pages/admin-poll-detail";
import AdminLoginPage from "./pages/admin-login";
import AdminRegisterPage from "./pages/admin-register";
import { AuthProvider } from "./contexts/auth-context";
import { AdminGuard } from "./components/admin-guard";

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

      {/* Auth pages — publicly accessible */}
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/register" component={AdminRegisterPage} />

      {/* Protected admin pages */}
      <Route path="/admin">
        <AdminGuard>
          <AdminDashboard />
        </AdminGuard>
      </Route>
      <Route path="/admin/polls/new">
        <AdminGuard>
          <AdminCreatePoll />
        </AdminGuard>
      </Route>
      <Route path="/admin/polls/:pollId">
        {(params) => (
          <AdminGuard>
            <AdminPollDetail />
          </AdminGuard>
        )}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthProvider>
          <Router />
        </AuthProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
