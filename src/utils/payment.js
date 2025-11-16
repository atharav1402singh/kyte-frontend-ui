import API from "./api";

export async function startPayment(amount) {
  try {
    // 1️⃣ Create order from backend
    const { data } = await API.post("/api/payment/create-order", { amount });
    if (!data.success) throw new Error("Order not created");

    const { id: order_id, amount: order_amount } = data.order;

    // 2️⃣ Open Razorpay Checkout
    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID || "rzp_test_xxxxxxxxxxxxx",
      amount: order_amount,
      currency: "INR",
      name: "Kyte Rides",
      description: "Ride Payment",
      order_id,
      handler: function (response) {
        alert("✅ Payment successful!");
        console.log("Payment Success:", response);
      },
      prefill: {
        name: "Atharav Singh",
        email: "atharav@example.com",
        contact: "9876543210",
      },
      theme: { color: "#007bff" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    console.error("❌ Payment failed:", err);
    alert("Ride booking failed!");
  }
}
