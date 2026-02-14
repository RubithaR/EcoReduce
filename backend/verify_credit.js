const mongoose = require("mongoose");

// Assuming fetch is available in Node 18+ (which v22 definitely is)

async function verify() {
    try {
        const timestamp = Date.now();
        const testEmail = `test_credit_${timestamp}@example.com`;
        const testPassword = "password123";
        const testName = "Test User";

        console.log(`Step 1: Registering user: ${testEmail}`);
        const registerRes = await fetch("http://localhost:5001/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: testName,
                email: testEmail,
                password: testPassword
            })
        });

        const registerData = await registerRes.json();
        console.log("Register response:", registerData);

        if (registerData.status !== "ok") {
            console.error("Registration failed:", registerData.data);
            return; // Stop here
        }

        console.log("Step 2: Start Credit Check (Simulated Login)");
        // Directly check via Login Endpoint
        const loginRes = await fetch("http://localhost:5001/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: testEmail,
                password: testPassword
            })
        });

        const loginData = await loginRes.json();
        console.log("Login response:", loginData);

        if (loginData.status === "ok") {
            const user = loginData.data;
            if (user.credit === 0) {
                console.log("✅ SUCCESS: Credit is 0 for the new user.");
            } else {
                console.error(`❌ FAILURE: Credit is ${user.credit}, expected 0.`);
            }
        } else {
            console.error("Login failed:", loginData.data);
        }

    } catch (error) {
        console.error("Error during verification:", error);
    }
}

verify();
