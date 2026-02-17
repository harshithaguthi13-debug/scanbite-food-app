import { useEffect, useState } from "react";

const API_URL = "https://scanbite.onrender.com"; // Your backend URL

function App() {
  const [menu, setMenu] = useState([]);
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= FETCH MENU + ORDERS =================
  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [menuRes, orderRes] = await Promise.all([
        fetch(`${API_URL}/menu`),
        fetch(`${API_URL}/orders`),
      ]);

      if (!menuRes.ok || !orderRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const menuData = await menuRes.json();
      const orderData = await orderRes.json();

      setMenu(menuData);
      setOrders(orderData);
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Server error. Please check backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ================= DELETE ORDER =================
  const deleteOrder = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;

    try {
      const res = await fetch(`${API_URL}/orders/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      fetchAllData(); // refresh orders
    } catch (err) {
      console.error("Delete Error:", err);
      alert("Error deleting order");
    }
  };

  // ================= CATEGORY FILTER =================
  const categories = [
    "All",
    ...new Set(menu.map((item) => item.category).filter(Boolean)),
  ];

  const filteredMenu =
    category === "All"
      ? menu
      : menu.filter((item) => item.category === category);

  // ================= CART FUNCTIONS =================
  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i._id === item._id);

      if (existing) {
        return prev.map((i) =>
          i._id === item._id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }

      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const increaseQty = (id) => {
    setCart((prev) =>
      prev.map((item) =>
        item._id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQty = (id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item._id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // ================= CHECKOUT =================
  const checkout = async () => {
    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    const orderData = {
      items: cart,
      totalAmount: cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
    };

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (!res.ok) throw new Error("Checkout failed");

      alert("Order Placed Successfully! 🎉");
      setCart([]);
      fetchAllData(); // refresh orders
    } catch (err) {
      console.error("Checkout Error:", err);
      alert("Error placing order");
    }
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="text-center mt-5">
        <h4>Loading data from server...</h4>
      </div>
    );
  }

  // ================= UI =================
  return (
    <div className="container my-4">
      <h1 className="text-center text-primary mb-4">
        🍕 ScanBite Menu
      </h1>

      {/* CATEGORY BUTTONS */}
      <div className="text-center mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`btn me-2 ${
              category === cat ? "btn-dark" : "btn-outline-dark"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* MENU ITEMS */}
      <div className="row">
        {filteredMenu.map((item) => (
          <div key={item._id} className="col-md-4 mb-3">
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h5>{item.name}</h5>
                <p>₹{item.price}</p>
                <p className="text-muted">{item.category}</p>
                <button
                  onClick={() => addToCart(item)}
                  className="btn btn-dark w-100"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CART */}
      <hr />
      <h2>🛒 Cart</h2>

      {cart.length === 0 && <p>No items added</p>}

      {cart.map((item) => (
        <div key={item._id} className="card p-2 mb-2">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <strong>{item.name}</strong>
              <div>
                ₹{item.price} × {item.quantity}
              </div>
            </div>
            <div>
              <button
                className="btn btn-sm btn-outline-secondary me-2"
                onClick={() => decreaseQty(item._id)}
              >
                -
              </button>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => increaseQty(item._id)}
              >
                +
              </button>
            </div>
          </div>
        </div>
      ))}

      <h4>
        Total: ₹
        {cart.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        )}
      </h4>

      {cart.length > 0 && (
        <button onClick={checkout} className="btn btn-success mt-2">
          Checkout
        </button>
      )}

      {/* ORDER HISTORY */}
      <hr />
      <h2>📦 Order History</h2>

      {orders.length === 0 && <p>No orders yet</p>}

      {orders.map((order) => (
        <div key={order._id} className="card p-3 mb-3 shadow-sm">
          <p><strong>Order ID:</strong> {order._id}</p>
          <p>
            <strong>Date:</strong>{" "}
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString()
              : "N/A"}
          </p>
          <p><strong>Total:</strong> ₹{order.totalAmount}</p>

          {order.items && order.items.map((item, index) => (
            <div key={index}>
              {item.name} × {item.quantity}
            </div>
          ))}

          <button
            onClick={() => deleteOrder(order._id)}
            className="btn btn-danger mt-2"
          >
            Delete Order
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;