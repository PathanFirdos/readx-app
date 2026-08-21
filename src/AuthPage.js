import React, { useState } from "react";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "./UserContext";

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logIn } = useUser();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // ✅ NEW: real error display instead of silent failure
  const [loading, setLoading] = useState(false); // ✅ NEW

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // ✅ CHANGED: real API call instead of just trusting non-empty fields
    const endpoint = isSignUp ? "signup" : "login";
    const body = isSignUp ? { name, email, password } : { email, password };

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      logIn(data); // ✅ stores real token + user (including role) in UserContext

      const redirectPath = location.state?.from?.pathname || "/profile";
      navigate(redirectPath, { replace: true });
    } catch (err) {
      console.error("Auth error:", err);
      setError("Could not reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card className="shadow-lg border-0 p-4" style={{ width: "350px" }}>
        <h3 className="text-center text-primary mb-3">
          {isSignUp ? "Create an Account" : "Login to ReadX"}
        </h3>

        {error && <Alert variant="danger" className="py-2">{error}</Alert>} {/* ✅ NEW */}

        <Form onSubmit={handleSubmit}>
          {isSignUp && (
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>
          )}

          <Form.Group className="mb-3">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button type="submit" variant="primary" className="w-100" disabled={loading}>
            {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Login"}
          </Button>
        </Form>

        <div className="text-center mt-3">
          <small>
            {isSignUp ? "Already have an account?" : "Don't have an account?"}
            <Button
              variant="link"
              className="p-0 ms-1"
              onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
            >
              {isSignUp ? "Login" : "Sign Up"}
            </Button>
          </small>
        </div>
      </Card>
    </Container>
  );
};

export default AuthPage;