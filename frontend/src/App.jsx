import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import NavBar from "./components/NavBar";
import Login from "./pages/Login";


function App() {
  return (
  <>
    <NavBar />
    {/* <BrowserRouter> */}
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/product/:id" element={<Product />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/login" element={<Login />} />
    </Routes>
    {/* </BrowserRouter> */}
    </>
  );
}

export default App;