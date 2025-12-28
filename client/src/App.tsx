import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Pages
import Dashboard from "@/pages/Dashboard";
import TransactionsList from "@/pages/TransactionsList";
import CreateTransaction from "@/pages/CreateTransaction";
import BulkPayment from "@/pages/BulkPayment";
import MasterClients from "@/pages/MasterClients";
import MasterServices from "@/pages/MasterServices";
import InvoicesList from "@/pages/InvoicesList";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/transactions" component={TransactionsList} />
      <Route path="/transactions/new" component={CreateTransaction} />
      <Route path="/transactions/bulk-payment" component={BulkPayment} />
      <Route path="/invoices" component={InvoicesList} />
      {/* <Route path="/invoices/generate" component={GenerateInvoice} /> */}
      <Route path="/master/clients" component={MasterClients} />
      <Route path="/master/services" component={MasterServices} />
      {/* <Route path="/reports" component={Reports} /> */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
