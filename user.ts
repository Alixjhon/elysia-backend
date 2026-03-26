import { Elysia } from "elysia";
import client from "./db";

export const userRoutes = new Elysia()

  // ✅ GET USERS
  .get("/users", async () => {
    try {
      const res = await client.query(`
        SELECT 
          u.user_id,
          u.full_name,
          u.email,
          r.role_name,
          u.contact_number,
          u.address,
          u.status,
          u.created_at
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        ORDER BY u.created_at DESC
      `);

      return res.rows; // Must return array
    } catch (err) {
      console.error("GET /users error:", err);
      return []; // Return empty array on error
    }
  })

  // ✅ DELETE USER
  .delete("/users/:id", async ({ params }) => {
    const id = Number(params.id);
    if (!id) return { error: "Invalid ID" };

    try {
      const res = await client.query(
        "DELETE FROM users WHERE user_id = $1 RETURNING *",
        [id]
      );

      if (res.rowCount === 0) return { error: "User not found" };

      return { success: true, deleted: res.rows[0] };
    } catch (err) {
      console.error("DELETE /users/:id error:", err);
      return { error: "Delete failed" };
    }
  })

  // ✅ USERS TABLE UI
  .get("/users-ui", () => `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Users Table</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 p-6">
      <h1 class="text-2xl font-bold mb-4">Users Table</h1>
      <div class="bg-white shadow rounded-lg overflow-x-auto">
        <table class="min-w-full text-sm text-left">
          <thead class="bg-gray-200 text-xs uppercase">
            <tr>
              <th class="px-4 py-3">ID</th>
              <th class="px-4 py-3">Name</th>
              <th class="px-4 py-3">Email</th>
              <th class="px-4 py-3">Role</th>
              <th class="px-4 py-3">Contact</th>
              <th class="px-4 py-3">Address</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Created</th>
              <th class="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody id="tableBody">
            <tr>
              <td colspan="9" class="text-center py-4 text-gray-500">
                Loading users...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <script>
        async function loadUsers() {
          try {
            const res = await fetch("/users");
            const users = await res.json();

            const table = document.getElementById("tableBody");
            table.innerHTML = "";

            if (!Array.isArray(users)) {
              table.innerHTML = \`
                <tr>
                  <td colspan="9" class="text-center text-red-500 py-4">
                    Failed to load users
                  </td>
                </tr>\`;
              console.error("Invalid response:", users);
              return;
            }

            if (users.length === 0) {
              table.innerHTML = \`
                <tr>
                  <td colspan="9" class="text-center py-4 text-gray-400">
                    No users found
                  </td>
                </tr>\`;
              return;
            }

            users.forEach(user => {
              const created = new Date(user.created_at).toLocaleDateString();
              table.innerHTML += \`
                <tr class="border-b hover:bg-gray-50">
                  <td class="px-4 py-2">\${user.user_id}</td>
                  <td class="px-4 py-2 font-medium">\${user.full_name}</td>
                  <td class="px-4 py-2">\${user.email}</td>
                  <td class="px-4 py-2">\${user.role_name}</td>
                  <td class="px-4 py-2">\${user.contact_number}</td>
                  <td class="px-4 py-2">\${user.address ?? "—"}</td>
                  <td class="px-4 py-2">
                    <span class="\${user.status === 'active' ? 'text-green-600' : 'text-red-600'}">
                      \${user.status}
                    </span>
                  </td>
                  <td class="px-4 py-2">\${created}</td>
                  <td class="px-4 py-2">
                    <button onclick="deleteUser(\${user.user_id})" class="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs">
                      Delete
                    </button>
                  </td>
                </tr>\`;
            });

          } catch (err) {
            console.error(err);
            document.getElementById("tableBody").innerHTML = \`
              <tr>
                <td colspan="9" class="text-center text-red-500 py-4">
                  Error loading users
                </td>
              </tr>\`;
          }
        }

        async function deleteUser(id) {
          if (!confirm("Delete user?")) return;
          try {
            await fetch("/users/" + id, { method: "DELETE" });
            loadUsers();
          } catch (err) {
            alert("Delete failed");
          }
        }

        loadUsers();
      </script>
    </body>
    </html>
  `);