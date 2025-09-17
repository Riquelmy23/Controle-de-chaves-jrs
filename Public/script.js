async function loadKeys() {
  const res = await fetch("/api/keys");
  const keys = await res.json();
  const table = document.getElementById("keysTable");
  table.innerHTML = "";
  keys.forEach(k => {
    const row = `<tr>
      <td>${k.id}</td>
      <td>${k.name}</td>
      <td>${k.user}</td>
      <td>${k.status}</td>
      <td>
        ${k.status === "emprestada" ? `<button onclick="returnKey(${k.id})">Devolver</button>` : ""}
      </td>
    </tr>`;
    table.innerHTML += row;
  });

  const resHistory = await fetch("/api/history");
  const history = await resHistory.json();
  const historyTable = document.getElementById("historyTable");
  historyTable.innerHTML = "";
  history.forEach(h => {
    const row = `<tr>
      <td>${h.date || h.returnDate}</td>
      <td>${h.name}</td>
      <td>${h.user}</td>
      <td>${h.action}</td>
    </tr>`;
    historyTable.innerHTML += row;
  });
}

async function returnKey(id) {
  await fetch(`/api/keys/${id}/return`, { method: "POST" });
  loadKeys();
}

const form = document.getElementById("cadastroForm");
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    window.location.href = "dashboard.html";
  });
}
