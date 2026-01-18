import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import NotFound from "@/pages/not-found";

// Pages
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import TransactionsList from "@/pages/TransactionsList";
import CreateTransaction from "@/pages/CreateTransaction";
import TransactionDetail from "@/pages/TransactionDetail";
import TransactionPrint from "@/pages/TransactionPrint";
import BulkPayment from "@/pages/BulkPayment";
import MasterClients from "@/pages/MasterClients";
import MasterServices from "@/pages/MasterServices";
import InvoicesList from "@/pages/InvoicesList";
import InvoiceDetail from "@/pages/InvoiceDetail";
import InvoicePrint from "@/pages/InvoicePrint";
import GenerateInvoice from "@/pages/GenerateInvoice";
import Reports from "@/pages/Reports";
import UserManagement from "@/pages/UserManagement";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        {() => <ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>}
      </Route>
      <Route path="/transactions">
        {() => <ProtectedRoute><TransactionsList /></ProtectedRoute>}
      </Route>
      <Route path="/transactions/new">
        {() => <ProtectedRoute><CreateTransaction /></ProtectedRoute>}
      </Route>
      <Route path="/transactions/bulk-payment">
        {() => <ProtectedRoute><BulkPayment /></ProtectedRoute>}
      </Route>
      <Route path="/transactions/:id/print">
        {() => <ProtectedRoute><TransactionPrint /></ProtectedRoute>}
      </Route>
      <Route path="/transactions/:id">
        {() => <ProtectedRoute><TransactionDetail /></ProtectedRoute>}
      </Route>
      <Route path="/invoices">
        {() => <ProtectedRoute><InvoicesList /></ProtectedRoute>}
      </Route>
      <Route path="/invoices/generate/:id">
        {() => <ProtectedRoute><GenerateInvoice /></ProtectedRoute>}
      </Route>
      <Route path="/invoices/generate">
        {() => <ProtectedRoute><GenerateInvoice /></ProtectedRoute>}
      </Route>
      <Route path="/invoices/:id/print">
        {() => <ProtectedRoute><InvoicePrint /></ProtectedRoute>}
      </Route>
      <Route path="/invoices/:id">
        {() => <ProtectedRoute><InvoiceDetail /></ProtectedRoute>}
      </Route>
      <Route path="/master/clients">
        {() => <ProtectedRoute><MasterClients /></ProtectedRoute>}
      </Route>
      <Route path="/master/services">
        {() => <ProtectedRoute><MasterServices /></ProtectedRoute>}
      </Route>
      <Route path="/reports">
        {() => <ProtectedRoute adminOnly><Reports /></ProtectedRoute>}
      </Route>
      <Route path="/users">
        {() => <ProtectedRoute adminOnly><UserManagement /></ProtectedRoute>}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
