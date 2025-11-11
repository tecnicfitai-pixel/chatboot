import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Requirements from "./pages/Requirements";
import Architecture from "./pages/Architecture";
import Implementation from "./pages/Implementation";
import FAQ from "./pages/FAQ";
import CodeGenerator from "./pages/CodeGenerator";
import Register from "./pages/Register";
import ApiSettings from "./pages/ApiSettings";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/requisitos" component={Requirements} />
      <Route path="/arquitectura" component={Architecture} />
      <Route path="/implementacion" component={Implementation} />
      <Route path="/faq" component={FAQ} />
      <Route path="/generador" component={CodeGenerator} />
      <Route path="/registro" component={Register} />
      <Route path="/configuracion-api" component={ApiSettings} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
