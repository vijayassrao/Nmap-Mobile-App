const $ = (id) => document.getElementById(id);
const paths = {
  import: "M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6",
  hosts: "M9 3h6v6H9zM12 9v4M5 17v-4h14v4M2 17h6v5H2zM16 17h6v5h-6z",
  report: "M5 2h10l4 4v16H5zM9 11h6M9 15h6M9 7h2",
  guide: "M12 6Q6 2 2 4v15q5-2 10 1 5-3 10-1V4q-4-2-10 2v14",
  device: "M2 4h20v13H2zM12 17v4m-5 0h10",
  server: "M3 3h18v7H3zM3 14h18v7H3zM7 6h1M7 17h1",
  save: "M12 3v13m-6-6 6 6 6-6M3 16v5h18v-5",
  share:
    "M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
};
function icon(key) {
  return `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}
for (const key of ["import", "save", "share"])
  $(key).insertAdjacentHTML("afterbegin", icon(key));
const tabs = ["hosts", "report", "guide"];
for (const t of tabs) {
  const button = document.createElement("button");
  button.innerHTML = icon(t) + t[0].toUpperCase() + t.slice(1);
  button.onclick = () => show(t);
  document.querySelector("nav").append(button);
}
function show(t) {
  tabs.forEach((key, i) => {
    $(key).hidden = t !== key;
    document
      .querySelectorAll("nav button")
      [i].classList.toggle("active", key === t);
  });
  update();
}
let hosts = [],
  matches = [],
  sample = true;
function escapeText(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
function parse(xml) {
  if (/<!ENTITY|<!DOCTYPE(?!\s+nmaprun\s*>)/i.test(xml))
    throw Error("Unsupported XML declarations.");
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (
    doc.querySelector("parsererror") ||
    doc.documentElement.nodeName !== "nmaprun"
  )
    throw Error("Choose a valid Nmap XML report.");
  const attr = (el, key) => el?.getAttribute(key) || "";
  const all = (el, key) => Array.from(el.querySelectorAll(key));
  const data = all(doc, "nmaprun > host").map((el, i) => {
    const addresses = all(el, "address")
      .map((a) => attr(a, "addr"))
      .join(", ");
    const status = attr(el.querySelector("status"), "state");
    const os = attr(el.querySelector("osmatch"), "name");
    const ports = all(el, "ports > port").map((p) => {
      const service = p.querySelector("service");
      return [
        attr(p, "portid") + "/" + attr(p, "protocol"),
        attr(p.querySelector("state"), "state") || "unknown",
        ["name", "product", "version"]
          .map((k) => attr(service, k))
          .filter(Boolean)
          .join(" ") || "—",
      ];
    });
    const grouped = all(el, "ports > extraports")
      .map((x) => attr(x, "count") + " " + attr(x, "state"))
      .join(", ");
    return {
      name: attr(el.querySelector("hostname"), "name") || "Host " + (i + 1),
      addresses,
      os,
      ports,
      grouped,
      status: ["up", "down"].includes(status) ? status : "unknown",
    };
  });
  if (!data.length) throw Error("No host records in this report.");
  const start = Number(attr(doc.documentElement, "start"));
  return {
    data,
    date: start ? new Date(start * 1000).toLocaleString() : "Date unavailable",
  };
}
function loadReport(xml, name, demo = false) {
  const { data, date } = parse(xml);
  hosts = data;
  sample = demo;
  $("kind").textContent = demo ? "SAMPLE REPORT" : "IMPORTED REPORT";
  $("name").textContent = $("title").value = name;
  $("date").textContent = date;
  $("query").value =
    $("notes").value =
    $("author").value =
    $("msg").textContent =
      "";
  $("scope").checked = false;
  $("detail").checked = true;
  $("filter").selectedIndex = 0;
  $("stats").innerHTML = stats(data)
    .map(([n, k]) => `<div><b>${n}</b>${k}</div>`)
    .join("");
  show("hosts");
}
function stats(data) {
  return [
    [data.length, "Total hosts"],
    [data.filter((h) => h.status === "up").length, "Hosts up"],
    [
      data.reduce(
        (n, h) => n + h.ports.filter((p) => p[1] === "open").length,
        0,
      ),
      "Open ports",
    ],
  ];
}
function update() {
  const q = $("query").value.toLowerCase().trim();
  matches = hosts.filter(
    (h) =>
      (!$("filter").selectedIndex ||
        h.status === $("filter").value.toLowerCase()) &&
      (!q || Object.values(h).join(" ").toLowerCase().includes(q)),
  );
  $("count").textContent = "(" + matches.length + ")";
  $("warning").textContent =
    "PDF includes " +
    selection().length +
    " hosts. Review sensitive details before sharing.";
  $("save").disabled = $("share").disabled = !selection().length;
  $("msg").textContent = "";
  if ($("hosts").hidden) return;
  $("list").innerHTML =
    matches
      .map(
        (h) =>
          `<details><summary><span class="device">${icon(h.ports.length > 1 ? "server" : "device")}</span><span class="identity">${escapeText(h.name)}<span class="sub">${escapeText(h.addresses)}</span></span><span class="badge ${h.status}">● ${h.status}</span></summary><div class="body">${escapeText(info(h))}<p>Port / protocol · State · Service</p>${h.ports.map((row) => '<div class="row">' + row.map((v) => "<span>" + escapeText(v) + "</span>").join("") + "</div>").join("") || "No individual ports listed"}</div></details>`,
      )
      .join("") || "<p>No matching hosts. Try clearing the filters.</p>";
}
function info(h) {
  return (
    "OS estimate · " +
    (h.os || "Unavailable") +
    (h.grouped ? " | Grouped ports · " + h.grouped : "")
  );
}
const selection = () => ($("scope").checked ? matches : hosts);
for (const id of ["query", "filter", "scope", "detail"]) $(id).oninput = update;
$("import").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  try {
    if (file.size > 5000000)
      throw Error("Please select an XML file up to 5 MB.");
    loadReport(await file.text(), file.name.replace(/\.xml$/i, ""));
  } catch (err) {
    alert(err.message);
  }
};
loadReport(
  '<nmaprun start="1748851200">' +
    [
      "Core gateway",
      "Studio NAS",
      "Design Mac",
      "Office printer",
      "Meeting room",
      "Lab laptop",
    ]
      .map(
        (name, i) =>
          `<host><status state="${i === 4 ? "down" : "up"}"/><address addr="192.0.2.${i + 1}"/><hostnames><hostname name="${name}"/></hostnames><os><osmatch name="${["Linux", "Linux", "macOS", "Embedded", "", "Windows"][i]}"/></os><ports>${[
            "80 443",
            "443 445 139",
            "548",
            "631 9100",
            "",
            "445",
          ]
            .at(i)
            .split(" ")
            .filter(Boolean)
            .map(
              (p) =>
                `<port protocol="tcp" portid="${p}"><state state="open"/><service name="${{ 80: "http", 443: "https", 445: "smb", 139: "netbios", 548: "afp", 631: "ipp", 9100: "print" }[p]}"/></port>`,
            )
            .join("")}</ports></host>`,
      )
      .join("") +
    "</nmaprun>",
  "Studio network",
  true,
);
async function buildPDF() {
  const data = selection(),
    full = $("detail").checked;
  const heading = $("title").value.trim() || "Inventory report",
    by = $("author").value,
    notes = $("notes").value;
  const meta =
    (sample ? "SAMPLE   /   " : "") +
    "Recorded " +
    $("date").textContent +
    "   /   " +
    data.length +
    " of " +
    hosts.length +
    " host records";
  const { PDFDocument, rgb, StandardFonts } = PDFLib;
  const doc = await PDFDocument.create(),
    font = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.07, 0.14, 0.22),
    green = rgb(0.02, 0.42, 0.36);
  let page, y;
  function next() {
    page = doc.addPage([595, 842]);
    y = 752;
    page.drawRectangle({ x: 0, y: 784, width: 595, height: 58, color: ink });
    page.drawText(
      "NMAP MOBILE APP                                       INVENTORY REPORT",
      { x: 42, y: 807, font: bold, size: 12, color: rgb(0.5, 1, 0.86) },
    );
    page.drawText(
      "Generated " +
        new Date().toLocaleDateString("en-US") +
        "    /    Page " +
        doc.getPageCount(),
      { x: 42, y: 23, size: 9, font, color: ink },
    );
  }
  next();
  async function line(value, size = 11, em = false) {
    const f = em ? bold : font;
    const clean = value.replace(/[\x00-\x09\x0b-\x1f]/g, " ");
    for (const part of clean.split("\n")) {
      const canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      const unicode = /[^\x20-\x7e]/.test(
        part.replaceAll("·", ".").replaceAll("—", "-"),
      );
      ctx.font = size + "px sans-serif";
      let row = "",
        width = 0;
      async function draw() {
        if (y < 50) next();
        if (unicode && row) {
          canvas.width = 1536;
          canvas.height = size * 5;
          ctx.scale(3, 3);
          ctx.fillStyle = em ? "#066d5d" : "#142639";
          ctx.font = (em ? "bold " : "") + size + "px sans-serif";
          ctx.fillText(row, 0, size, 510);
          const img = await doc.embedPng(canvas.toDataURL());
          page.drawImage(img, {
            x: 42,
            y: y - (size * 2) / 3,
            width: 512,
            height: (size * 5) / 3,
          });
        } else
          page.drawText(row, {
            x: 42,
            y,
            size,
            font: f,
            color: em ? green : ink,
          });
        y -= size + 7;
      }
      for (const c of part) {
        const w = unicode
          ? ctx.measureText(c).width
          : f.widthOfTextAtSize(c, size);
        if (width + w > 504) {
          await draw();
          width = 0;
          row = "";
        }
        row += c;
        width += w;
      }
      await draw();
    }
  }
  await line(heading, 22, true);
  await line(meta, 10);
  if (by) await line("Prepared by " + by);
  y -= 10;
  await line(
    stats(data)
      .map(([n, k]) => k + "  " + n)
      .join("      /      "),
    14,
    true,
  );
  await line(
    "Open ports count individual entries only. Status reflects the source file.",
    10,
  );
  if (notes) {
    y -= 10;
    await line("Summary", 14, true);
    await line(notes);
  }
  if (full)
    for (const h of data) {
      y -= 12;
      if (y < 128) next();
      await line(h.name + "   /   " + h.status, 14, true);
      await line(h.addresses || "Address unavailable");
      await line(info(h));
      if (!h.ports.length) await line("No individual ports listed");
      for (const p of h.ports) await line(p.join("     |     "));
    }
  return new File([await doc.save()], "Nmap-Mobile-App-report.pdf", {
    type: "application/pdf",
  });
}
async function output(share) {
  const msg = $("msg");
  msg.textContent = "Preparing PDF…";
  try {
    const file = await buildPDF();
    if (share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "Inventory report" });
      msg.textContent = "Shared.";
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    msg.textContent = share
      ? "File sharing unavailable. Open the downloaded PDF in Files to share it."
      : "PDF ready. Check your downloads.";
  } catch (e) {
    msg.textContent =
      e.name === "AbortError"
        ? "Sharing cancelled."
        : "Export failed. Try Save PDF with fewer hosts.";
  }
}
$("save").onclick = () => output(false);
$("share").onclick = () => output(true);
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./sw.js").catch(() => {
    $("msg").textContent = "Offline cache unavailable.";
  });
