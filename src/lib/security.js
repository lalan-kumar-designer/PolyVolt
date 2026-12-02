import crypto from "crypto";

// बाद में Vercel के Environment Variables में CERT_SECRET डाल सकते हो
const SECRET_KEY = process.env.CERT_SECRET || "POLYVOLT_EE_SUPER_SECRET_2026_KEY";

export function signCertificate(payload) {
  const dataStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SECRET_KEY)
    .update(dataStr)
    .digest("base64url");
  return `${dataStr}.${signature}`;
}

export function verifyCertificate(token) {
  try {
    if (!token || !token.includes(".")) return { valid: false };
    const [dataStr, signature] = token.split(".");

    const expectedSig = crypto
      .createHmac("sha256", SECRET_KEY)
      .update(dataStr)
      .digest("base64url");

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false };
    }

    const payload = JSON.parse(Buffer.from(dataStr, "base64url").toString("utf-8"));
    return { valid: true, data: payload };
  } catch {
    return { valid: false };
  }
}
