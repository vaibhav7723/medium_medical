import React, { useState } from "react";
import { BarChart, Bar, Tooltip, XAxis, ResponsiveContainer } from "recharts";
import Papa from "papaparse";
import { useDB, date, seed, save, steps, statuses, sections } from "./data";
import { Menu } from "lucide-react";
const keys = {
  Dashboard: "",
  Orders: "orders",
  Products: "products",
  Categories: "categories",
  Prescriptions: "requests",
  Customers: "customers",
  Enquiries: "tickets",
  Delivery: "orders",
  Coupons: "coupons",
  Reviews: "reviews",
  "Website Management": "settings",
  Reports: "orders",
  Settings: "settings",
};
export default function Admin({ brand, roles, previews, notify }) {
  const db = useDB(),
    ph = location.pathname === "/pharmacist",
    [tab, T] = useState(ph ? "Prescriptions" : "Dashboard"),
    [fold, F] = useState(false),
    [since, D] = useState(date(30));
  const k = keys[tab],
    list = db[k],
    orders = db.orders.filter((o) => o.date >= since),
    sum = (a) => a.reduce((s, o) => s + o.total, 0);
  function group(a, key, weight = (x) => 1) {
    let m = new Map();
    a.forEach((x) => m.set(x[key], (m.get(x[key]) || 0) + weight(x)));
    return Array.from(m, ([name, value]) => ({ name, value })).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }
  const charts = {
    "Revenue analytics": group(orders, "date", (x) => x.total),
    "Order growth": group(orders, "date"),
    "Category sales": group(
      orders.flatMap((o) => o.items),
      "category",
      (p) => p.price * p.qty,
    ),
    "Customer growth": group(
      db.customers.filter((c) => c.date >= since),
      "date",
    ),
    "Order status": group(orders, "status"),
  };
  const metrics = {
    "Today’s orders": db.orders.filter((o) => o.date === date()).length,
    "Monthly sales":
      "₹" + sum(db.orders.filter((o) => o.date.startsWith(date().slice(0, 7)))),
    Customers: db.customers.length,
    "Pending prescriptions": db.requests.filter(
      (r) => statuses.indexOf(r.status) < 3,
    ).length,
    "Pending enquiries": db.tickets.filter((t) => t.status !== "Closed").length,
    Products: db.products.filter((p) => !p.archived).length,
    "Pending deliveries": db.orders.filter((o) => o.status !== steps[5]).length,
  };
  function update(r, x) {
    save({ [k]: list.map((a) => (a === r ? { ...a, ...x } : a)) });
  }
  function field(r, key, options = null) {
    let v = r[key] ?? "",
      change = (value) =>
        k === "settings"
          ? save({ settings: { ...r, [key]: value } })
          : update(r, { [key]: value });
    return (
      <label key={key}>
        {key}
        {options ? (
          <select value={v} onChange={(e) => change(e.target.value)}>
            {options.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ) : typeof v === "boolean" ? (
          <input
            type="checkbox"
            checked={v}
            onChange={(e) => change(e.target.checked)}
          />
        ) : ["logo", "image"].includes(key) ? (
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              let f = e.target.files[0];
              if (f) {
                let reader = new FileReader();
                reader.onload = () => change(reader.result);
                reader.readAsDataURL(f);
              }
            }}
          />
        ) : ["description", "faq", "about", "reply", "notes"].includes(key) ? (
          <textarea value={v} onChange={(e) => change(e.target.value)} />
        ) : (
          <input
            type={
              typeof v === "number"
                ? "number"
                : key === "followUp"
                  ? "date"
                  : ["accent", "background"].includes(key)
                    ? "color"
                    : "text"
            }
            value={v}
            onChange={(e) =>
              change(
                typeof v === "number"
                  ? Math.min(
                      key === "percent" ? 100 : Infinity,
                      Math.max(0, +e.target.value),
                    )
                  : e.target.value,
              )
            }
          />
        )}
      </label>
    );
  }
  const download = (a) => (
    <a
      className="btn"
      download={tab + ".csv"}
      href={
        "data:text/csv;charset=utf-8," +
        encodeURIComponent(Papa.unparse(a, { escapeFormulae: true }))
      }
    >
      Export CSV
    </a>
  );
  return (
    <div className={"admin " + (fold ? "fold" : "")}>
      <aside>
        {brand}
        {(ph ? ["Prescriptions", "Enquiries"] : Object.keys(keys)).map((t) => (
          <button
            className={tab === t ? "active" : ""}
            key={t}
            onClick={() => T(t)}
          >
            {t}
          </button>
        ))}
      </aside>
      <main key={tab}>
        <div className="line">
          <button onClick={() => F(!fold)}>
            <Menu />
          </button>
          {roles}
        </div>
        <h2>{tab}</h2>
        {!k || tab === "Reports" ? (
          <>
            <div className="metrics">
              {Object.entries(metrics).map(([a, b]) => (
                <div key={a}>
                  {a}
                  <h3>{b}</h3>
                </div>
              ))}
            </div>
            Charts since{" "}
            <input
              type="date"
              value={since}
              onChange={(e) => D(e.target.value)}
            />
            {download(orders.map(({ items, ...o }) => o))}
            <div className="charts">
              {Object.entries(charts).map(([a, b]) => (
                <div key={a}>
                  <h3>{a}</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={b}>
                      <XAxis dataKey="name" fontSize={10} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#138778" radius={5} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>
          </>
        ) : k === "settings" ? (
          <>
            <div className="fields">
              {Object.keys(list).map((key) => field(list, key))}
            </div>
            <h3>Visible sections</h3>
            {sections.map((t) => (
              <label key={t}>
                <input
                  type="checkbox"
                  checked={!db.hidden.includes(t)}
                  onChange={(e) =>
                    save({
                      hidden: e.target.checked
                        ? db.hidden.filter((a) => a !== t)
                        : [...db.hidden, t],
                    })
                  }
                />
                {t}
              </label>
            ))}
            <button
              className="btn"
              onClick={() => {
                if (confirm("Reset local demo data?")) {
                  save(seed());
                  previews.clear();
                  notify("Demo reset");
                }
              }}
            >
              Reset Demo Data
            </button>
          </>
        ) : k === "categories" ? (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                let c = new FormData(e.currentTarget).get("category");
                if (!list.includes(c)) save({ categories: [...list, c] });
                e.currentTarget.reset();
              }}
            >
              <input name="category" required />
              <button>Add category</button>
            </form>
            {list.map((c) => (
              <p key={c}>{c}</p>
            ))}
          </>
        ) : (
          <>
            {k === "products" && (
              <div className="line">
                <button
                  className="btn"
                  onClick={() =>
                    save({
                      products: [
                        {
                          ...seed().products[1],
                          id: Math.max(...list.map((r) => r.id)) + 1,
                          name: "New product",
                        },
                        ...list,
                      ],
                    })
                  }
                >
                  Add product
                </button>
                <label>
                  Import CSV
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => {
                      let f = e.target.files[0];
                      if (f)
                        Papa.parse(f, {
                          header: true,
                          dynamicTyping: true,
                          skipEmptyLines: true,
                          complete: ({ data }: any) => {
                            if (
                              !data.every(
                                (x) =>
                                  typeof x.name === "string" &&
                                  Number.isInteger(x.id) &&
                                  x.price >= 0 &&
                                  db.categories.includes(x.category) &&
                                  typeof x.rx === "boolean" &&
                                  /^([/]\d+.webp|data:image\/)/.test(x.image),
                              )
                            )
                              return notify("Use exported product format");
                            save({
                              products: Array.from(
                                new Map(
                                  [...list, ...data].map((x) => [x.id, x]),
                                ).values(),
                              ),
                            });
                            notify("Imported");
                          },
                        });
                    }}
                  />
                </label>
              </div>
            )}
            {["products", "tickets", "customers"].includes(k) && download(list)}
            {k === "coupons" && (
              <button
                onClick={() =>
                  save({
                    coupons: [
                      { code: "NEW" + list.length, percent: 5 },
                      ...list,
                    ],
                  })
                }
              >
                Add coupon
              </button>
            )}
            {list.map((r, i) => (
              <details key={i}>
                <summary>
                  {r.id} {r.name || r.code || db.customers[r.customer]?.name} ·{" "}
                  {r.status || r.category || r.email || r.text} {r.date}
                </summary>
                <div className="fields">
                  {k === "orders" ? (
                    <>
                      <p>
                        {r.items.map((x) => x.name + " × " + x.qty).join(", ")}{" "}
                        · ₹{r.total} · {r.address} · {r.time} · {r.payment}
                      </p>
                      {field(r, "status", steps)}
                    </>
                  ) : k === "requests" ? (
                    <>
                      <p>
                        {db.products.find((p) => p.id === r.product)?.name} ·{" "}
                        {r.notes}
                      </p>
                      {r.sample ? (
                        "Synthetic sample · Demo clinic"
                      ) : previews.has(r.id) ? (
                        <iframe src={previews.get(r.id)} />
                      ) : (
                        "Preview expired"
                      )}
                      {field(r, "quote")}
                      {field(r, "status", statuses)}
                    </>
                  ) : k === "tickets" ? (
                    <>
                      <p>
                        {r.email} · {r.mobile} · {r.product} · {r.message}
                      </p>
                      <a href={"tel:" + r.mobile}>Call</a>
                      <a href={"https://wa.me/91" + r.mobile}>WhatsApp</a>
                      {field(r, "status", ["New", "In progress", "Closed"])}
                      {["notes", "followUp", "reply"].map((a) => field(r, a))}
                    </>
                  ) : (
                    Object.keys(r)
                      .filter((x) => x !== "id")
                      .map((x) =>
                        field(r, x, x === "category" ? db.categories : null),
                      )
                  )}
                </div>
              </details>
            ))}
          </>
        )}
      </main>
    </div>
  );
}
