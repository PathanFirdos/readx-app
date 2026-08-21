import React, { useState, useEffect } from "react";
import { useUser } from "./UserContext"; // ✅ NEW: need the token for authenticated requests

const AdminPage = () => {
  const { token } = useUser(); // ✅ NEW
  const [activeTab, setActiveTab] = useState("payments");

  const [formData, setFormData] = useState({
    type: "audiobooks",
    category: "",
    title: "",
    image: "",
    price: "",
    mrp: "",
  });

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    console.log("Submitted:", formData);
    alert("Book added!");
  };

  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [verifyingId, setVerifyingId] = useState(null);

  const fetchPayments = async () => {
    setLoadingPayments(true);
    try {
      // ✅ CHANGED: now sends the Authorization header — required since /all is admin-protected
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/payment/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 403) {
        alert("You don't have permission to view this. Admin login required.");
        setPayments([]);
        return;
      }
      const data = await res.json();
      setPayments(data);
    } catch (err) {
      console.error("Failed to load payments:", err);
      alert("Could not load payments. Is the backend running?");
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    if (activeTab === "payments") {
      fetchPayments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleVerify = async (id) => {
    setVerifyingId(id);
    try {
      // ✅ CHANGED: also sends the Authorization header
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/payment/verify/${id}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setPayments((prev) => prev.map((p) => (p._id === id ? { ...p, verified: true } : p)));
      } else if (res.status === 401 || res.status === 403) {
        alert("You don't have permission to do this. Admin login required.");
      } else {
        alert("Failed to verify payment.");
      }
    } catch (err) {
      console.error("Error verifying payment:", err);
      alert("Server error while verifying payment.");
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="container mt-4">
      <h2>🛠️ Admin Dashboard</h2>

      <div className="mb-4">
        <button
          className={`btn me-2 ${activeTab === "payments" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setActiveTab("payments")}
        >
          Pending Payments
        </button>
        <button
          className={`btn ${activeTab === "addBook" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setActiveTab("addBook")}
        >
          Add Book
        </button>
      </div>

      {activeTab === "payments" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4>📋 Payment Submissions</h4>
            <button className="btn btn-sm btn-outline-secondary" onClick={fetchPayments}>
              🔄 Refresh
            </button>
          </div>

          {loadingPayments ? (
            <p>Loading...</p>
          ) : payments.length === 0 ? (
            <p className="text-muted">No payments submitted yet.</p>
          ) : (
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Book</th>
                  <th>Transaction ID</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td>{p.bookTitle}</td>
                    <td><code>{p.transactionId}</code></td>
                    <td>
                      {p.verified ? (
                        <span className="badge bg-success">Verified</span>
                      ) : (
                        <span className="badge bg-warning text-dark">Pending</span>
                      )}
                    </td>
                    <td>
                      {!p.verified && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => handleVerify(p._id)}
                          disabled={verifyingId === p._id}
                        >
                          {verifyingId === p._id ? "Verifying..." : "✅ Verify"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "addBook" && (
        <div>
          <h4>📥 Upload New Book</h4>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label>Type</label>
              <select name="type" className="form-control" onChange={handleChange}>
                <option value="audiobooks">Audiobook</option>
                <option value="ebooks">Ebook</option>
                <option value="comics">Comic</option>
              </select>
            </div>
            <div className="mb-3">
              <label>Category</label>
              <input type="text" name="category" className="form-control" onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label>Title</label>
              <input type="text" name="title" className="form-control" onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label>Image URL</label>
              <input type="text" name="image" className="form-control" onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label>Price</label>
              <input type="text" name="price" className="form-control" onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label>MRP</label>
              <input type="text" name="mrp" className="form-control" onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary">Upload</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPage;