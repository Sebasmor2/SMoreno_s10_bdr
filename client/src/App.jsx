import React, { useEffect, useState } from "react";
import "./style.css";


const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function currency(n) {
  const num = typeof n === "number" ? n : Number(n);
  return num.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
}


function Catalog({ pizzas, onAdd }) {
  return (
    <div className="panel">
      <h2 className="section-title">Catálogo</h2>
      <div className="catalog">
        {pizzas.map((p) => (
          <div className="card" key={p.id}>
            <h3>{p.name}</h3>
            <div className="meta">
              <span className="badge">{p.category?.name || "Sin categoría"}</span>
            </div>
            <div className="price">{currency(Number(p.price))}</div>
            <button className="btn" onClick={() => onAdd(p)}>Agregar</button>
          </div>
        ))}
        {pizzas.length === 0 && <p className="empty">Sin productos…</p>}
      </div>
    </div>
  );
}

function Cart({ items, onAdd, onSub, onCheckout }) {
  const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);

  return (
    <div className="panel cart">
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <h2 className="section-title" style={{marginBottom: 0}}>Carrito</h2>
        <span className="badge">{items.length} ítem(s)</span>
      </div>

      {items.length === 0 ? (
        <p className="empty">Vacío</p>
      ) : (
        <>
          <div className="cart-list">
            {items.map((it) => (
              <div className="item" key={it.id}>
                <div>{it.name}</div>
                <div className="qty">
                  <button onClick={() => onSub(it)}>-</button>
                  <span>{it.qty}</span>
                  <button onClick={() => onAdd(it)}>+</button>
                </div>
                <div style={{fontWeight:700}}>{currency(it.price * it.qty)}</div>
              </div>
            ))}
          </div>
          <hr className="hr" />
          <div className="total">
            <div>Total</div>
            <div>{currency(total)}</div>
          </div>
          <button className="btn secondary" onClick={onCheckout} style={{marginTop: 8}}>
            Finalizar pedido
          </button>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [pizzas, setPizzas] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetch(`${API}/pizzas`)
      .then((r) => r.json())
      .then((data) => setPizzas(Array.isArray(data) ? data : []))
      .catch(() => setPizzas([]));
  }, []);

  function addToCart(p) {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.id === p.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { id: p.id, name: p.name, price: Number(p.price), qty: 1 }];
    });
  }

  function subFromCart(p) {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.id === p.id);
      if (idx === -1) return prev;
      const copy = [...prev];
      const nextQty = copy[idx].qty - 1;
      if (nextQty <= 0) return copy.filter((x) => x.id !== p.id);
      copy[idx] = { ...copy[idx], qty: nextQty };
      return copy;
    });
  }

  async function checkout() {
    if (cart.length === 0) return;
    const payload = {
      userId: 1, // del seed
      items: cart.map((it) => ({ pizzaId: it.id, qty: it.qty, unitPrice: it.price })),
    };
    const res = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      alert(`Pedido creado #${data.id}`);
      setCart([]);
    } else {
      alert("Error: " + (data.error || "No se pudo crear el pedido"));
    }
  }

  return (
    <div className="container">
      <div className="header">
        <h1 className="title">Pizza App</h1>
        <span className="badge">BD Relacional · React · Express</span>
      </div>
      <div className="layout">
        <Catalog pizzas={pizzas} onAdd={addToCart} />
        <Cart items={cart} onAdd={addToCart} onSub={subFromCart} onCheckout={checkout} />
      </div>
    </div>
  );
}
