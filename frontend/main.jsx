// Entry point: mounts the root NoticeNest React application into #root
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
