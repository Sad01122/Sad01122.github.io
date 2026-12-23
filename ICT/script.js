// ==========================================
// PART A: IP RECONNAISSANCE (ipwho.is API)
// ==========================================
async function checkIP() {
  const ip = document.getElementById("ipInput").value.trim();
  const resultBox = document.getElementById("ipResult");
  resultBox.innerHTML = "Scanning target...";

  const response = await fetch(`https://ipwho.is/${ip}`);
  const data = await response.json();

  if (!data.success) {
    resultBox.innerHTML = "Invalid IP Address.";
    return;
  }

  resultBox.innerHTML = `
    <strong>IP:</strong> ${data.ip} <br>
    <strong>Location:</strong> ${data.city}, ${data.country} <br>
    <strong>ISP:</strong> ${data.connection.isp} <br>
    <strong>ASN:</strong> ${data.connection.asn}
  `;
}

// ==========================================
// PART B: PASSWORD BREACH CHECKER (HIBP API)
// ==========================================
async function checkPassword() {
  const password = document.getElementById("passInput").value;
  const resultBox = document.getElementById("passResult");

  if (!password) {
    resultBox.innerHTML = "Please enter a password first.";
    return;
  }

  resultBox.innerHTML = "Hashing & checking database...";

  // 1. Convert full password to SHA-1 hash locally
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-1", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const fullHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();

  // 2. k-Anonymity: send ONLY the first 5 characters to the API
  const prefix = fullHash.slice(0, 5);
  const suffix = fullHash.slice(5);

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
  const text = await response.text();

  // 3. Find exact suffix match and display total breach count
  const lines = text.split("\n");
  for (let line of lines) {
    const [hashSuffix, count] = line.trim().split(":");
    if (hashSuffix === suffix) {
      resultBox.innerHTML = `<strong>BREACHED!</strong> Found <strong>${Number(count).toLocaleString()}</strong> times in data leaks.`;
      return;
    }
  }

  resultBox.innerHTML = "<strong>SAFE:</strong> Found <strong>0</strong> times in data breaches.";
}