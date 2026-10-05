import axios from "axios";

const payload = {
  email: "superAdmin2026@gmail.com",
  password: "superAdmin@123",
};

try {
  const response = await axios.post(
    "http://localhost:5001/api/auth/login",
    payload,
    {
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  console.log("RESPONSE:", JSON.stringify(response.data, null, 2));
} catch (error) {
  console.error("ERROR STATUS:", error.response?.status || "NO_STATUS");
  console.error("ERROR DATA:", error.response?.data || error.message);
  console.error("ERROR HEADER LOCATION:", error.response?.headers || "{}");
  process.exit(1);
}
