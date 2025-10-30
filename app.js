(function () {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const form = $("#table-form");
  const messages = $("#messages");
  const table = $("#productTable");
  const resetBtn = $("#resetBtn");
  $("#year").textContent = new Date().getFullYear();

  function showMessage(html, kind = "ok") {
    messages.innerHTML = `<span class="${kind}">${html}</span>`;
  }

  function clampToSpec(n) {
    if (n < -50) return -50;
    if (n > 50) return 50;
    return n;
  }

  function parseInputs() {
    const raw = {
      rowStart: $("#rowStart").value.trim(),
      rowEnd: $("#rowEnd").value.trim(),
      colStart: $("#colStart").value.trim(),
      colEnd: $("#colEnd").value.trim(),
    };
    for (const [k, v] of Object.entries(raw)) {
      if (v === "" || isNaN(Number(v))) {
        throw new Error(`Please enter a valid integer for “${labelFor(k)}”.`);
      }
    }
    let rs = clampToSpec(parseInt(raw.rowStart, 10));
    let re = clampToSpec(parseInt(raw.rowEnd, 10));
    let cs = clampToSpec(parseInt(raw.colStart, 10));
    let ce = clampToSpec(parseInt(raw.colEnd, 10));

    if (rs > re) [rs, re] = [re, rs];
    if (cs > ce) [cs, ce] = [ce, cs];

    const rows = re - rs + 1;
    const cols = ce - cs + 1;
    const maxCells = 20000;
    if (rows * cols > maxCells) {
      throw new Error(`That table is too large (${rows}×${cols}). Please narrow the ranges.`);
    }
    return { rs, re, cs, ce, rows, cols };
  }

  function labelFor(key) {
    switch (key) {
      case "rowStart": return "Row start (multiplicand)";
      case "rowEnd": return "Row end (multiplicand)";
      case "colStart": return "Column start (multiplier)";
      case "colEnd": return "Column end (multiplier)";
      default: return key;
    }
  }

  function buildTable({ rs, re, cs, ce }) {
    let thead = "<thead><tr>";
    thead += `<th class="corner" aria-hidden="true">×</th>`;
    for (let c = cs; c <= ce; c++) thead += `<th scope="col">${c}</th>`;
    thead += "</tr></thead>";

    let tbody = "<tbody>";
    for (let r = rs; r <= re; r++) {
      tbody += "<tr>";
      tbody += `<th scope="row" class="stub">${r}</th>`;
      for (let c = cs; c <= ce; c++) tbody += `<td>${r * c}</td>`;
      tbody += "</tr>";
    }
    tbody += "</tbody>";

    table.innerHTML = `${thead}${tbody}`;
  }

  function onSubmit(ev) {
    ev.preventDefault();
    try {
      const data = parseInputs();
      buildTable(data);
      showMessage(`Generated a ${data.rows} × ${data.cols} table (rows ${data.rs}…${data.re}, cols ${data.cs}…${data.ce}).`, "ok");
    } catch (err) {
      showMessage(err.message, "error");
      table.innerHTML = "";
    }
  }

  function onReset() {
    form.reset(); table.innerHTML = "";
    showMessage("Cleared. Enter values and click Generate Table.", "ok");
    $("#rowStart").focus();
  }

  form.addEventListener("submit", onSubmit);
  resetBtn.addEventListener("click", onReset);
  ["rowStart","rowEnd","colStart","colEnd"].forEach(id=>{
    document.getElementById(id).addEventListener("keydown",(e)=>{
      if (e.key === "Enter") { e.preventDefault(); form.requestSubmit(); }
    });
  });

  showMessage("Enter integers from −50 to 50. Reversed ranges will be auto-fixed.", "ok");
})();
