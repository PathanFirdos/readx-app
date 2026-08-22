import React, { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useParams, useNavigate } from "react-router-dom";
import { Container, Card, Button, Form, Modal } from "react-bootstrap";
import { QRCodeCanvas } from "qrcode.react";
import { Document, Page, pdfjs } from "react-pdf";

import book1 from "./assets/book1.jpg";
import book2 from "./assets/book2.jpg";
import book3 from "./assets/book3.jpg";

pdfjs.GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL}/pdf.worker.js`;

const books = [
  {
    title: "Can We Be Strangers Again?",
    author: "Nikita Singh",
    description: "A moving story about love, heartbreak, and rediscovering oneself.",
    image: book3,
    price: 399,
    pdfUrl: `${process.env.REACT_APP_API_URL}/books/Can-We-Be-Strangers-Again.pdf`,
  },
  {
    title: "The Art of Mindful Reading",
    author: "Ella Berthoud",
    description: "Enhance your reading experience through mindfulness.",
    image: book2,
    price: 499,
    pdfUrl: `${process.env.REACT_APP_API_URL}/books/Exploring_the_Cosmos_and_Introductory_As.pdf`,
  },
  {
    title: "Exploring the Cosmos",
    author: "Neil deGrasse Tyson",
    description: "A journey into the mysteries of the universe.",
    image: book1,
    price: 599,
    pdfUrl: "/books/Exploring-the-Cosmos.pdf",
  },
];

const BookDetails = () => {
  const { title } = useParams();
  const book = books.find((b) => b.title === decodeURIComponent(title));
  const [rentalDuration, setRentalDuration] = useState("1_week");
  const [formData, setFormData] = useState({ name: "", transactionId: "" });
  const [submitted, setSubmitted] = useState(false);
  const [verified, setVerified] = useState(false); // ✅ NEW: tracks actual admin-confirmed status
  const [checkingStatus, setCheckingStatus] = useState(false); // ✅ NEW: loading state while polling
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [showModal, setShowModal] = useState(false); // For Modal
  const [numPages, setNumPages] = useState(null); 
  const navigate = useNavigate(); // Using useNavigate for navigation

  const rentPercentages = {
    "1_week": 0.05,
    "2_weeks": 0.1,
    "3_weeks": 0.15,
    "1_month": 0.2,
  };

  if (!book) {
    return (
      <Container className="py-5 text-center">
        <h2>Book not found.</h2>
      </Container>
    );
  }

  const calculateRent = () => {
    if (!book) return 0; // prevents crashing if book is undefined
    const percentage = rentPercentages[rentalDuration] || 0;
    return book.price * percentage;
  };

  const upiPayload = `upi://pay?pa=pathanfirdos164@okaxis&pn=BookRental&am=${calculateRent().toFixed(2)}&cu=INR&tn=Renting "${book.title}"`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/payment/submit-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          transactionId: formData.transactionId,
          bookTitle: book.title,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        console.log("Payment submitted:", data);
        setSubmitted(true);
        // ✅ REMOVED: this used to be the only signal to unlock the PDF button.
        // Now submitting just means "sent for review" — it does NOT unlock anything.
        toast.info("✅ Payment submitted! Waiting for verification...");
      } else {
        console.error("Submission failed:", data);
        alert("Failed to submit payment. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting payment:", error);
      alert("Server error while submitting payment.");
    }
  };

  // ✅ NEW: actually checks the verified flag before allowing PDF access
  const handleCheckStatus = async () => {
    setCheckingStatus(true);
    try {
      const response = await fetch(
  `${process.env.REACT_APP_API_URL}/api/payment/verify-payment?transactionId=${encodeURIComponent(
          formData.transactionId
        )}&bookTitle=${encodeURIComponent(book.title)}`
      );
      const data = await response.json();

      if (data.verified) {
        setVerified(true);
        toast.success("✅ Payment verified! You can now view the book.");
      } else {
        toast.warn("⏳ Not verified yet. Please check back once the admin confirms your payment.");
      }
    } catch (error) {
      console.error("Error checking verification:", error);
      toast.error("Could not check verification status. Try again shortly.");
    } finally {
      setCheckingStatus(false);
    }
  };

  const handlePdfView = () => {
    // ✅ this button now only reachable once verified === true (see render logic below)
    setShowModal(true);
    if (book.pdfUrl) {
      navigate("/view-pdf", { state: { fileUrl: book.pdfUrl } });
    } else {
      console.log("PDF URL not available.");
    }
  };

  return (
    <Container
      className="py-4"
      style={{
        backgroundImage: "url('/bg-pattern.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <Card
        className="book-card"
        style={{
          width: "85%",
          maxWidth: "800px",
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          padding: "1.5rem",
          borderRadius: "20px",
          boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
          border: "4px solid #4a90e2",
        }}
      >
        <div className="d-flex flex-wrap align-items-center">
          <img
            src={book.image}
            alt={book.title}
            style={{
              width: "200px",
              height: "300px",
              objectFit: "cover",
              borderRadius: "15px",
              marginRight: "20px",
            }}
            onClick={() => setShowModal(true)} // Open Modal on image click
          />
          <div style={{ flex: 1 }}>
            <h2 className="fw-bold text-dark">{book.title}</h2>
            <h5 className="text-muted mb-3">by {book.author}</h5>
            <p className="text-secondary">{book.description}</p>

            <Form.Group className="mb-3" controlId="rentalDuration">
              <Form.Label>Select Rental Duration</Form.Label>
              <Form.Select
                value={rentalDuration}
                onChange={(e) => setRentalDuration(e.target.value)}
              >
                <option value="1_week">1 Week</option>
                <option value="2_weeks">2 Weeks</option>
                <option value="3_weeks">3 Weeks</option>
                <option value="1_month">1 Month</option>
              </Form.Select>
            </Form.Group>

            <h4 className="text-primary mt-4">
              Rent: ₹{calculateRent().toFixed(2)}
            </h4>

            <Button
              variant="primary"
              className="my-3"
              onClick={() => setShowPaymentOptions(true)}
            >
              💳 Rent Now
            </Button>

            {showPaymentOptions && (
              <div className="my-3 text-center">
                <h5 className="text-dark">Scan to Pay via Any UPI App</h5>
                <QRCodeCanvas
                  value={upiPayload}
                  size={200}
                  fgColor="#000"
                  bgColor="#fff"
                  includeMargin
                />

                <p className="mt-2 text-muted">
                  UPI ID: <strong>merchant@upi</strong><br />
                  Amount: ₹{calculateRent().toFixed(2)}
                </p>
                <Button
                  variant="outline-secondary"
                  onClick={() => {
                    navigator.clipboard.writeText(upiPayload);
                    toast.info("🔗 UPI payment link copied to clipboard!");
                  }}
                >
                  📋 Copy UPI Link
                </Button>
              </div>
            )}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-2">
                <Form.Label>Your Name</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Transaction ID / UPI Ref No</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={formData.transactionId}
                  onChange={(e) =>
                    setFormData({ ...formData, transactionId: e.target.value })
                  }
                />
              </Form.Group>

              <Button type="submit" variant="success" disabled={submitted}>
                {submitted ? "Submitted" : "I Have Paid"}
              </Button>
            </Form>

            {/* ✅ CHANGED: submitted no longer means unlocked. Shows a pending state
                and a manual "check status" button, and only reveals "View Book PDF"
                once the backend confirms verified === true. */}
            {submitted && !verified && (
              <>
                <p className="mt-3 text-warning fw-bold">
                  ⏳ Payment submitted. Waiting for admin verification — this isn't instant.
                </p>
                <Button
                  variant="outline-primary"
                  className="mt-2"
                  onClick={handleCheckStatus}
                  disabled={checkingStatus}
                >
                  {checkingStatus ? "Checking..." : "🔄 Check Verification Status"}
                </Button>
              </>
            )}

            {verified && (
              <>
                <p className="mt-3 text-success fw-bold">
                  ✅ Payment verified! You now have access.
                </p>
                <Button
                  variant="primary"
                  className="mt-3"
                  onClick={handlePdfView}
                >
                  📥 View Book PDF
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Modal to View PDF */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{book.title} - PDF</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ height: "600px", overflowY: "auto" }}>
          <Document
            file={book.pdfUrl}
            onLoadSuccess={({ numPages }) => setNumPages(numPages)}
            onLoadError={(error) => console.error("PDF load error:", error)}
          >
            {Array.from(new Array(numPages), (el, index) => (
              <Page
                key={`page_${index + 1}`}
                pageNumber={index + 1}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                width={700}
              />
            ))}
          </Document>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer />
    </Container>
  );
};

export default BookDetails;
