import React, { useMemo, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import ProductModal from "./components/ProductModal";
import CartDrawer from "./components/CartDrawer";
import CheckoutModal from "./components/CheckoutModal";
import Footer from "./components/Footer";
import { categories, products } from "./data/products";

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const matchesQuery = `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === "All" || p.category === category;
      return matchesQuery && matchesCategory;
    });

    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [query, category, sort]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => setToast(""), 2200);
  };

  const addToCart = (product) => {
    setCart((current) => {
      const found = current.find((item) => item.product.id === product.id);
      if (found) {
        return current.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { product, quantity: 1 }];
    });
    showToast(`${product.name} added to cart`);
  };

  const updateQty = (id, delta) => {
    setCart((current) =>
      current
        .map((item) => item.product.id === id ? { ...item, quantity: item.quantity + delta } : item)
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => setCart((current) => current.filter((item) => item.product.id !== id));

  const startCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const completeOrder = () => {
    setCheckoutOpen(false);
    setCart([]);
    showToast("Order placed successfully! This is a demo checkout.");
  };

  return (
    <>
      <Navbar cartCount={cartCount} onCart={() => setCartOpen(true)} />
      <Hero onShop={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })} />

      <main id="shop" className="container py-5">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE COLLECTION</span>
            <h2>Shop the everyday edit</h2>
            <p className="text-secondary mb-0">Search, filter and sort the sample product catalogue.</p>
          </div>
          <span className="results-count">{filteredProducts.length} products</span>
        </div>

        <div className="filter-panel">
          <div className="search-wrap">
            <span>⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
            />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="form-select sort-select" aria-label="Sort products">
            <option value="featured">Sort: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Rating: High to Low</option>
          </select>
        </div>

        <div className="category-row mb-4">
          {categories.map((item) => (
            <button
              key={item}
              className={`category-chip ${category === item ? "active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-results">
            <div>🔎</div>
            <h3>No products found</h3>
            <p>Try another search term or category.</p>
            <button className="btn btn-dark" onClick={() => { setQuery(""); setCategory("All"); }}>Reset filters</button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredProducts.map((product) => (
              <div className="col-12 col-sm-6 col-lg-3" key={product.id}>
                <ProductCard product={product} onAdd={addToCart} onDetails={setSelectedProduct} />
              </div>
            ))}
          </div>
        )}
      </main>

      <section className="benefit-section">
        <div className="container">
          <div className="row g-3">
            <div className="col-md-4"><div className="benefit">🚚 <div><strong>Fast dispatch</strong><span>Orders prepared within 24 hours.</span></div></div></div>
            <div className="col-md-4"><div className="benefit">↩️ <div><strong>Easy returns</strong><span>Simple 30-day return experience.</span></div></div></div>
            <div className="col-md-4"><div className="benefit">🔒 <div><strong>Secure checkout</strong><span>Client-side form validation included.</span></div></div></div>
          </div>
        </div>
      </section>

      <Footer />

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={addToCart} />
      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onQty={updateQty}
        onRemove={removeItem}
        subtotal={subtotal}
        onCheckout={startCheckout}
      />
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        subtotal={subtotal}
        onSuccess={completeOrder}
      />

      {toast && <div className="toast-custom" role="status">{toast}</div>}
    </>
  );
}
