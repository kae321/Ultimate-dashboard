import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Shell from "@/components/layout/Shell";
import Overview from "@/pages/Overview";
import Finance from "@/pages/Finance";
import Habits from "@/pages/Habits";
import Startups from "@/pages/Startups";
import Work from "@/pages/Work";
import Projects from "@/pages/Projects";
import Clones from "@/pages/Clones";
import Recommendations from "@/pages/Recommendations";
import Settings from "@/pages/Settings";
import CouncilLogs from "@/pages/CouncilLogs";
import Calendar from "@/pages/Calendar";
import Learning from "@/pages/Learning";
import Marketing from "@/pages/Marketing";

function App() {
  return (
    <div className="App min-h-screen bg-[#030308]">
      <BrowserRouter>
        <Shell>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/habits" element={<Habits />} />
            <Route path="/startups" element={<Startups />} />
            <Route path="/work" element={<Work />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/clones" element={<Clones />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/council" element={<CouncilLogs />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/learning" element={<Learning />} />
            <Route path="/marketing" element={<Marketing />} />
          </Routes>
        </Shell>
      </BrowserRouter>
      <Toaster position="bottom-right" theme="dark" />
    </div>
  );
}

export default App;
