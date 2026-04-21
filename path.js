import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Reconstruindo o __filename e __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Agora você pode usar o __dirname como sempre usou:

const caminhoConfig = join(__dirname, "config", "settings.json");

console.log("Diretório atual:", caminhoConfig);
console.log("filename:", __filename);
console.log("dirname:", __dirname);
