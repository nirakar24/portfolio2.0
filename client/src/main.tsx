import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { resumeData } from "./data/resume";

document.title = `${resumeData.name} | ${resumeData.title}`;
document.querySelector('meta[name="description"]')?.setAttribute("content", resumeData.tagline);

createRoot(document.getElementById("root")!).render(<App />);
