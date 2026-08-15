import QRCode from "qrcode";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { mkdirSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, "..");
const qrDir = join(repoRoot, "public", "qr");

const proposalUrl = process.env.PROPOSAL_URL;

// Validate PROPOSAL_URL
if (!proposalUrl) {
  console.error("Error: PROPOSAL_URL environment variable is required");
  process.exit(1);
}

let url;
try {
  url = new URL(proposalUrl);
} catch {
  console.error(`Error: PROPOSAL_URL is not a valid URL: ${proposalUrl}`);
  process.exit(1);
}

// Check protocol: must be https, or http for localhost
const isLocalhost =
  url.hostname === "localhost" || url.hostname === "127.0.0.1";
if (url.protocol !== "https:" && !(isLocalhost && url.protocol === "http:")) {
  console.error(
    `Error: PROPOSAL_URL must use https (or http://localhost for development): ${proposalUrl}`
  );
  process.exit(1);
}

// Create public/qr directory
mkdirSync(qrDir, { recursive: true });

// Generate SVG QR code
const svgPath = join(qrDir, "rr-kabel-living-proposal.svg");
await QRCode.toFile(svgPath, proposalUrl, {
  type: "svg",
  errorCorrectionLevel: "H",
  margin: 4,
});

// Generate PNG QR code
const pngPath = join(qrDir, "rr-kabel-living-proposal.png");
await QRCode.toFile(pngPath, proposalUrl, {
  type: "png",
  errorCorrectionLevel: "H",
  margin: 4,
  width: 1200,
});

console.log(`QR codes generated for: ${proposalUrl}`);
console.log(`  SVG: ${svgPath}`);
console.log(`  PNG: ${pngPath}`);
