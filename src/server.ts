import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// 1. Configuração de Caminhos
const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, "data", "users.json");

// 2. Lógica de Persistência (Banco de Dados JSON)
async function createUser(userData: any): Promise<number> {
  try {
    let users: any[] = [];
    try {
      const data = await readFile(DATA_PATH, "utf-8");
      users = JSON.parse(data);
    } catch {
      users = [];
    }

    const newId =
      users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    const newUser = { id: newId, ...userData };
    users.push(newUser);

    await writeFile(DATA_PATH, JSON.stringify(users, null, 2), "utf-8");
    return newId;
  } catch (err) {
    throw new Error(
      `Database Error: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

// 3. Inicialização do Servidor
const server = new McpServer({
  name: "user-management-server",
  version: "1.0.0",
  description: "MCP Server for managing local user database",
});

// 4. Registro da Tool usando registerTool (Padrão Oficial)
server.registerTool(
  "create-user",
  {
    description: "Creates a new user record in the local JSON database",
    inputSchema: {
      name: z.string().min(2).describe("The name of the user to register"),
      email: z.string().describe("The email of the user to register"),
      phone: z.string().describe("The phone number of the user to register"),
      address: z
        .object({
          street: z.string().describe("The street address"),
          city: z.string().describe("The city of the user"),
          state: z.string().describe("The state of the user"),
          zip: z.string().describe("The zip code"),
        })
        .describe("The address details"),
    },
  },
  async (params) => {
    try {
      // No registerTool, o params já vem tipado conforme o inputSchema
      const id = await createUser(params);
      return {
        content: [
          {
            type: "text",
            text: `✅ Success: User created with ID ${id}`,
          },
        ],
      };
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `❌ Error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
      };
    }
  },
);

// 5. Inicialização do Transporte
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("User Management MCP Server running on stdio");
}

main().catch((err) => {
  console.error("Fatal Server Error:", err);
  process.exit(1);
});
