"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, CheckCircle2 } from "lucide-react";

export default function CertificateCard({ result }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!result?.token || !canvasRef.current) return;

    const generateCertificate = async () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      // स्टैंडर्ड सर्टिफिकेट साइज (HD Landscape)
      canvas.width = 1200;
      canvas.height = 850;

      const verifyUrl = `${window.location.origin}/verify?token=${encodeURIComponent(result.token)}`;
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 170,
        margin: 1,
        color: { dark: "#0b121f", light: "#ffffff" },
      });

      const drawTextAndQR = (hasCustomTemplate) => {
        // 1. स्टूडेंट का नाम (टेंप्लेट के हिसाब से X, Y नंबर बाद में बदल सकते हो)
        ctx.textAlign = "center";
        ctx.fillStyle = hasCustomTemplate ? "#0b121f" : "#ffb703";
        ctx.font = "bold 54px Georgia, serif";
        ctx.fillText(result.name.toUpperCase(), canvas.width / 2, 435);

        // अगर कस्टम टेंप्लेट नहीं है तो बाकी डिटेल्स भी लिख दो
        if (!hasCustomTemplate) {
          ctx.fillStyle = "#f1f5f9";
          ctx.font = "600 26px system-ui, sans-serif";
          ctx.fillText(`For successfully passing "${result.exam}"`, canvas.width / 2, 510);

          ctx.fillStyle = "#00d2ff";
          ctx.font = "bold 30px system-ui, sans-serif";
          ctx.fillText(
            `Score: ${result.score} / ${result.total} (${result.percentage}%)`,
            canvas.width / 2,
            565
          );

          ctx.fillStyle = "#94a3b8";
          ctx.font = "500 20px system-ui, sans-serif";
          ctx.fillText(`Date: ${result.date}`, canvas.width / 2, 625);
        }

        // 2. कोने में QR Code चिपकाना (Google Lens Verification के लिए)
        const qrImg = new Image();
        qrImg.onload = () => {
          const qrSize = 150;
          const qrX = canvas.width - qrSize - 65;
          const qrY = canvas.height - qrSize - 65;

          // QR के पीछे सफ़ेद बॉर्डर ताकि Google Lens तुरंत स्कैन कर ले
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(qrX - 8, qrY - 8, qrSize + 16, qrSize + 16);
          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

          ctx.fillStyle = hasCustomTemplate ? "#0b121f" : "#94a3b8";
          ctx.font = "bold 14px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("SCAN TO VERIFY", qrX + qrSize / 2, qrY + qrSize + 24);

          setReady(true);
        };
        qrImg.src = qrDataUrl;
      };

      // तुम्हारा कस्टम टेंप्लेट लोड करने की कोशिश
      const templateImg = new Image();
      templateImg.crossOrigin = "anonymous";
      templateImg.onload = () => {
        ctx.drawImage(templateImg, 0, 0, canvas.width, canvas.height);
        drawTextAndQR(true);
      };
      templateImg.onerror = () => {
        // अगर public/images/cert-template.png अभी नहीं डाला है, तो डिफ़ॉल्ट प्रीमियम डिज़ाइन बनेगा
        ctx.fillStyle = "#0b121f";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "#ffb703";
        ctx.lineWidth = 10;
        ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

        ctx.strokeStyle = "#00d2ff";
        ctx.lineWidth = 2;
        ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

        ctx.textAlign = "center";
        ctx.fillStyle = "#00d2ff";
        ctx.font = "bold 34px system-ui, sans-serif";
        ctx.fillText("POLYVOLT • ELECTRICAL ENGINEERING", canvas.width / 2, 150);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 62px Georgia, serif";
        ctx.fillText("CERTIFICATE OF ACHIEVEMENT", canvas.width / 2, 245);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "500 24px system-ui, sans-serif";
        ctx.fillText("THIS IS PROUDLY PRESENTED TO", canvas.width / 2, 345);

        drawTextAndQR(false);
      };
      templateImg.src = "/images/cert-template.png";
    };

    generateCertificate();
  }, [result]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `PolyVolt-Certificate-${result.name.replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "13px", fontWeight: 700, display: "flex", alignItems: "center", gap: "6px", color: "var(--success)" }}>
          <CheckCircle2 size={16} /> QR-Verified Certificate Ready
        </span>
      </div>

      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "auto",
          borderRadius: "12px",
          border: "1px solid var(--border-subtle)",
        }}
      />

      {ready && (
        <button
          className="btn-gold"
          onClick={handleDownload}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            padding: "12px",
          }}
        >
          <Download size={18} /> Download Certificate (PNG)
        </button>
      )}
    </div>
  );
}
