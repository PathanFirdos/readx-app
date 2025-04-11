const express = require("express");
const router = express.Router();
const stripe = require("stripe")("sk_test_XXXXXXXXXXXXXXXXXXXXXXXX"); // Replace with your real key

router.post("/create-checkout-session", async (req, res) => {
  const { title, price, rentalDuration } = req.body;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `${title} - ${rentalDuration.replace("_", " ")}`,
            },
            unit_amount: Math.round(price * 100),
          },
          quantity: 1,
        },
      ],
      success_url: "http://localhost:3000/payment-success",
      cancel_url: "http://localhost:3000/payment-cancel",
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

module.exports = router;



