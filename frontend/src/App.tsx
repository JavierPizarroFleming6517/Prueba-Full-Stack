import { BrowserRouter, Routes, Route } from "react-router";
import Home from "./pages/Home";
import { UserInformation } from "./pages/UserInformation";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/users/:id" element={<UserInformation />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;