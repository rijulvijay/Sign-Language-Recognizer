import { Switch, Route, Router as WouterRouter } from "wouter";
import Home from "@/pages/Home";
import { ThemeProvider } from "@/context/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route>
        <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex items-center justify-center">
          <p className="text-gray-400 dark:text-white/40">Page not found</p>
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
    </ThemeProvider>
  );
}

export default App;
