/// <reference types="vite/client" />
import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link as A,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import {
  Truck,
  Heart,
  ShoppingCart,
  UserRound,
  Search,
  Mic,
  ChevronDown,
  MapPin,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  FileUp,
  ShieldCheck,
  Phone,
  Menu,
  X,
  Plus,
  BadgeCheck,
  Headset,
  Globe,
  Package,
  Tag,
} from "lucide-react";
import {
  useDB,
  save,
  load,
  uid,
  date,
  seed,
  statuses,
  steps,
  sections,
  articles,
  answers,
} from "./data";
const Admin = React.lazy(() => import("./Admin"));
import "@fontsource-variable/manrope";
import "./style.css";
const previews = new Map();
const form = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};
function App() {
  const d = useDB(),
    s = d.settings,
    go = useNavigate(),
    { pathname, search } = useLocation(),
    [route, id] = pathname.slice(1).split("/"),
    params = new URLSearchParams(search);
  const [modal, M] = state(""),
    [q, Q] = state(""),
    [focus, F] = state(false),
    [slide, S] = state(0),
    [file, B] = state<any>(),
    [preview, V] = state(""),
    [coupon, C] = state(""),
    [pickup, P] = state(false),
    [zoom, Z] = state(false),
    [notice, N] = state(""),
    [result, R] = state(""),
    [voice, W] = state(false);
  useEffect(() => {
    M("");
    Q("");
    F(false);
    Z(false);
    R("");
    window.scrollTo(0, 0);
  }, [pathname, search]);
  useEffect(() => {
    if (notice) {
      let t = setTimeout(() => N(""), 2300);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const me = d.customers[d.user],
    profile = {
      cart: {},
      wish: [],
      addresses: ["Lake Road, Pune " + d.pin],
      ...d.profiles[d.user],
    },
    update = (x) =>
      save({ profiles: { ...d.profiles, [d.user]: { ...profile, ...x } } }),
    mine = (x) => x.customer === d.user;
  const all = d.products.filter((p) => !p.archived),
    product = (i) => d.products.find((p) => p.id == i),
    p = product(id) || all[0],
    cart = profile.cart,
    wish = profile.wish,
    items = d.products
      .filter((p) => cart[p.id])
      .map((p) => ({ ...p, qty: cart[p.id] }));
  const approval = (p) =>
      d.requests.find(
        (x) =>
          mine(x) &&
          x.product == p.id &&
          x.status === "Approved" &&
          x.quote > 0,
      ),
    eligible = (p) => p.available && !p.archived && (!p.rx || approval(p)),
    price = (p) => approval(p)?.quote || p.price;
  function change(p, n) {
    update({ cart: { ...cart, [p.id]: Math.max(0, (cart[p.id] || 0) + n) } });
    if (n > 0) N("Added to cart");
  }
  const like = (p) => (
    <button
      aria-label="Wishlist"
      className="icon"
      onClick={() =>
        update({
          wish: wish.includes(p.id)
            ? wish.filter((i) => i !== p.id)
            : [...wish, p.id],
        })
      }
    >
      <Heart fill={wish.includes(p.id) ? "#fa7979" : "none"} />
    </button>
  );
  const buy = (p) =>
    !p.available ? (
      <small>Out of stock</small>
    ) : eligible(p) ? (
      <button className="btn" onClick={() => change(p, 1)}>
        <Plus />
        Add to cart
      </button>
    ) : (
      <A className="btn" to={"/upload/" + p.id}>
        Request review
      </A>
    );
  function grid(list) {
    return (
      <div className="products">
        {list.length ? (
          list.map((p) => (
            <article key={p.id}>
              {like(p)}
              <A to={"/product/" + p.id}>
                <img src={p.image} />
                <small>
                  {p.brand} · {p.pack}
                </small>
                <h3>{p.name}</h3>
              </A>
              <b>
                ₹{price(p)} <del>₹{p.mrp}</del>
              </b>
              {buy(p)}
            </article>
          ))
        ) : (
          <p>
            No products here. <A to="/products">Browse all →</A>
          </p>
        )}
      </div>
    );
  }
  const cat = (c) => "/products?category=" + encodeURIComponent(c),
    catalog = (query) =>
      all.filter((p) =>
        (p.name + " " + p.brand + " " + p.category)
          .toLowerCase()
          .includes(query.toLowerCase()),
      );
  function find(v) {
    if (v)
      save({ recent: [v, ...d.recent.filter((x) => x !== v)].slice(0, 4) });
    go("/products?q=" + encodeURIComponent(v));
    F(false);
  }
  const hi = d.language === "HI",
    links = [
      ["All Products", "/products"],
      ...d.categories.map((c) => [c, cat(c)]),
      ["Offers", "/offers"],
      ["Track Order", "/track"],
    ];
  const upload = (
    <A className="btn outline" to="/upload">
      <FileUp />
      {hi ? "पर्चा अपलोड करें" : "Upload Prescription"}
    </A>
  );
  const chat = (
    <A className="row" to="/contact">
      <MessageCircle />
      Chat with Pharmacist <ArrowUpRight />
    </A>
  );
  const brand = (
    <A to="/" className="brand">
      {s.logo ? <img src={s.logo} /> : <i />}
      <span>
        {s.store}
        <small>PHARMACY</small>
      </span>
    </A>
  );
  const roles = (
    <>
      <button
        onClick={() => {
          save({ logged: true, user: 0 });
          go("/account");
          M("");
        }}
      >
        Customer Demo
      </button>
      <A to="/admin">Admin Demo</A>
      <A to="/pharmacist">Pharmacist Demo</A>
    </>
  );
  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape") {
        M("");
        F(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const admin = ["admin", "pharmacist"].includes(route);
  const nav = (
    <>
      <div className="bar">
        <div className="wrap row">
          <button onClick={() => M("Demo Mode")}>
            Demo Mode <ChevronDown />
          </button>
          <motion.span
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="row"
          >
            <Truck />
            {s.banner}
          </motion.span>
          <button onClick={() => save({ language: hi ? "EN" : "HI" })}>
            <Globe />
            {hi ? "हिन्दी" : "English"}
            <ChevronDown />
          </button>
        </div>
      </div>
      <header>
        <div className="wrap row head">
          <button
            className="mobile"
            onClick={() => M("Menu")}
            aria-label="Menu"
          >
            <Menu />
          </button>
          {brand}
          <button className="pin" onClick={() => M("Delivery PIN")}>
            <MapPin />
            <span>
              <small>Deliver to</small>
              {d.pin}
            </span>
            <ChevronDown />
          </button>
          <form
            className="search row"
            onSubmit={(e) => {
              e.preventDefault();
              find(q);
            }}
          >
            <button aria-label="Search">
              <Search />
            </button>
            <input
              placeholder={
                hi ? "दवाइयाँ खोजें" : "Search medicines, brands and more..."
              }
              value={q}
              onFocus={() => F(true)}
              onBlur={() => setTimeout(() => F(false), 200)}
              onChange={(e) => Q(e.target.value)}
            />
            <button
              type="button"
              aria-label="Voice search"
              onClick={() => {
                let Speech = (window as any).webkitSpeechRecognition;
                if (!Speech) return N("Voice unavailable in this browser");
                let a = new Speech();
                a.lang = hi ? "hi-IN" : "en-IN";
                a.onresult = (e) => find(e.results[0][0].transcript);
                a.onerror = () => N("Voice search unavailable");
                a.onend = () => W(false);
                W(true);
                a.start();
              }}
            >
              {voice ? "Listening…" : <Mic />}
            </button>
            {focus && (
              <div className="popup">
                {!q &&
                  d.recent.map((v) => (
                    <button key={v} onMouseDown={() => find(v)}>
                      Recent · {v}
                    </button>
                  ))}
                {catalog(q)
                  .slice(0, 5)
                  .map((p) => (
                    <A key={p.id} to={"/product/" + p.id}>
                      {p.name} · {p.brand}
                    </A>
                  ))}
                {!catalog(q).length && "No matches"}
              </div>
            )}
          </form>
          {upload}
          <A to="/wishlist" aria-label="Wishlist">
            <Heart />
          </A>
          <A className="basket" to="/cart" aria-label="Cart">
            <ShoppingCart />
            <sup>{items.reduce((a, p) => a + p.qty, 0)}</sup>
          </A>
          <A className="row login" to={d.logged ? "/account" : "/login"}>
            <UserRound />
            <span>{d.logged ? "Account" : "Login"}</span>
          </A>
        </div>
      </header>
      <nav>
        <div className="wrap row">
          {links.map(([l, u], i) => (
            <A className="row" key={l} to={u}>
              {i === 0 ? (
                <Menu />
              ) : l === "Offers" ? (
                <Tag />
              ) : l === "Track Order" ? (
                <Package />
              ) : null}
              {l}
            </A>
          ))}
        </div>
      </nav>
    </>
  );
  const titles = hi
    ? [
        ["स्वास्थ्य सेवा", "आपके द्वार।"],
        ["परिवार का", "ख्याल।"],
        ["पर्चा", "अपलोड करें।"],
      ]
    : [
        ["Healthcare", "Delivered With Care."],
        ["Everyday essentials", "For Your Family."],
        ["Prescription review", "Made Simple."],
      ];
  const hero = (
    <div className="hero">
      <div className="photo">
        <img src="/hero.webp" />
        <div className="verified row">
          <BadgeCheck />
          <div>
            Verified Pharmacist<small>Here to help you</small>
          </div>
        </div>
        <i className="cross" />
        <i className="pill" />
      </div>
      <div className="wrap">
        <motion.div
          key={slide}
          initial={{ opacity: 0.95, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div className="eyebrow row">
            <span />
            YOUR NEIGHBOURHOOD PHARMACY
          </div>
          <h1>
            {titles[slide][0]}
            <br />
            {slide === 0 && !hi ? (
              <>
                Delivered <em>With Care.</em>
              </>
            ) : (
              <em>{titles[slide][1]}</em>
            )}
          </h1>
          <p>
            {
              [
                hi
                  ? "स्वास्थ्य उत्पाद खोजें और अपने फार्मासिस्ट से जुड़ें।"
                  : "Discover healthcare essentials, check medicine availability and connect with your pharmacist.",
                "Explore personal care and daily essentials for everyone at home.",
                "Send a sample prescription and track your pharmacist’s review.",
              ][slide]
            }
          </p>
          <div className="actions row">
            <A
              className="btn"
              to={slide === 1 ? cat(d.categories[2]) : "/products"}
            >
              {hi ? "उत्पाद देखें" : "Explore Products"}
              <ArrowRight />
            </A>
            {upload}
          </div>
          {chat}
        </motion.div>
        <div className="row controls">
          <button aria-label="Previous" onClick={() => S((slide + 2) % 3)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next" onClick={() => S((slide + 1) % 3)}>
            <ArrowRight />
          </button>
          {titles.map((_, i) => (
            <button
              aria-label={"Slide " + (i + 1)}
              key={i}
              className={"dot " + (slide === i ? "on" : "")}
              onClick={() => S(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
  const offers = (
    <div className="split">
      {d.coupons.map((c) => (
        <button
          key={c.code}
          className="deal"
          onClick={() => {
            C(c.code);
            N("Applied to cart");
          }}
        >
          {c.percent}% off · {c.code} <Plus />
        </button>
      ))}
    </div>
  );
  const news = articles.map((a, i) => (
    <details key={a}>
      <summary>{a}</summary>
      {answers[i]}
    </details>
  ));
  const location = (
    <>
      <p>
        {s.address} · {s.hours}
      </p>
      <A className="btn" to="/contact">
        Contact us <Phone />
      </A>
    </>
  );
  const blocks = [
    <div className="cats">
      {d.categories.map((c, i) => (
        <A key={c} to={cat(c)}>
          <b>{c}</b>
          <ArrowUpRight />
          <img src={"/" + (i % 4) + ".webp"} />
        </A>
      ))}
    </div>,
    grid(all.filter((p) => p.featured)),
    upload,
    offers,
    grid(all.filter((p) => p.category === d.categories[3]).slice(0, 4)),
    grid(all.filter((p) => p.category === d.categories[2]).slice(4, 8)),
    <div className="process">
      {[
        "Choose your products",
        "Select delivery or pickup",
        "Track your order",
      ].map((x, i) => (
        <div key={x}>
          <small>0{i + 1}</small>
          {x}
        </div>
      ))}
    </div>,
    <div className="process">
      {[
        [MapPin, "Local pickup"],
        [ShieldCheck, "Transparent prices"],
        [Headset, "Pharmacist review"],
      ].map(([Icon, text]: any) => (
        <div key={text}>
          <Icon />
          {text}
        </div>
      ))}
    </div>,
    <div className="split">
      {d.reviews.map((r) => (
        <blockquote key={r.name}>
          “{r.text}” <small>— {r.name}</small>
        </blockquote>
      ))}
    </div>,
    news,
    location,
    s.faq.split("\n").map((v) => (
      <details key={v}>
        <summary>{v.split("|")[0]}</summary>
        {v.split("|")[1]}
      </details>
    )),
  ];
  const home = (
    <>
      {hero}
      <div className="wrap">
        {sections.map(
          (a, i) =>
            !d.hidden.includes(a) && (
              <motion.section
                key={a}
                initial={{ y: 18 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65 }}
                className={"block b" + i}
              >
                <div className="row between">
                  <h2>{i === 2 ? "Have a prescription?" : a}</h2>
                  {[0, 1, 4, 5].includes(i) && (
                    <A
                      className="row"
                      to={i === 4 ? cat(d.categories[3]) : "/products"}
                    >
                      View all <ArrowRight />
                    </A>
                  )}
                </div>
                {blocks[i]}
              </motion.section>
            ),
        )}
      </div>
    </>
  );
  const filter = (k) => params.get(k) || "",
    page = Number(filter("page")) || 1;
  const filtered = catalog(filter("q"))
    .filter(
      (x) =>
        (!filter("category") || x.category === filter("category")) &&
        (!filter("brand") || x.brand === filter("brand")) &&
        (!filter("max") || x.price <= +filter("max")) &&
        (!filter("stock") || x.available),
    )
    .sort((a, b) =>
      filter("sort")
        ? (a.price - b.price) * (filter("sort") === "Lowest" ? 1 : -1)
        : 0,
    );
  function setFilter(k, v) {
    params.delete("page");
    params.set(k, v);
    go("/products?" + params);
  }
  const shop = (
    <>
      <form
        className="row filters"
        key={search}
        onSubmit={(e) => setFilter("max", form(e).max)}
      >
        {[
          ["category", d.categories],
          ["brand", Array.from(new Set(all.map((x) => x.brand)))],
          ["sort", ["Lowest", "Highest"]],
          ["stock", ["In stock"]],
        ].map(([k, values]: any) => (
          <select
            key={k}
            value={filter(k)}
            onChange={(e) => setFilter(k, e.target.value)}
          >
            <option value="">{k}</option>
            {values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ))}
        <input
          type="number"
          min="0"
          placeholder="Max ₹"
          name="max"
          defaultValue={filter("max")}
        />
        <button>Apply</button>
        <A to="/products">Clear</A>
      </form>
      {grid(filtered.slice((page - 1) * 12, page * 12))}
      <div className="row">
        {Array.from({ length: Math.ceil(filtered.length / 12) }, (_, i) => (
          <button
            className={i + 1 === page ? "btn" : ""}
            key={i}
            onClick={() => setFilter("page", i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </>
  );
  const check = (
    <form
      className="row pinform"
      onSubmit={(e) => {
        let pin = form(e).pin;
        save({ pin });
        R("Demo delivery available for " + pin);
        M("");
        N("Delivery PIN updated");
      }}
    >
      <input name="pin" pattern="[1-9][0-9]{5}" required defaultValue={d.pin} />
      <button className="btn">Check</button>
    </form>
  );
  const detail = route === "product" && p && (
    <>
      <div className="split">
        <div>
          <button className="gallery" onClick={() => Z(!zoom)}>
            <img
              style={{ transform: zoom ? "scale(1.7)" : "none" }}
              src={p.image}
            />
          </button>
          <div className="row thumbs">
            {[false, true].map((mode) => (
              <button
                key={String(mode)}
                className={mode === zoom ? "selected" : ""}
                onClick={() => Z(mode)}
                aria-label={mode ? "Detail" : "Full view"}
              >
                <img
                  style={{ transform: mode ? "scale(1.7)" : "none" }}
                  src={p.image}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="stack">
          {like(p)}
          <h2>{p.name}</h2>
          {p.brand} · {p.pack}
          <h3>
            ₹{price(p)} <del>MRP ₹{p.mrp}</del>
          </h3>
          {p.description}
          <p>Made by {p.manufacturer}</p>
          {p.available ? "In stock" : "Unavailable"} ·{" "}
          {p.rx ? "Prescription required" : "No prescription required"}
          {buy(p)}
          {check}
          {result}
        </div>
      </div>
      <h2>Related products</h2>
      {grid(
        all.filter((x) => x.category === p.category && x !== p).slice(0, 4),
      )}
    </>
  );
  function choose(f) {
    if (
      !f ||
      !["image/png", "image/jpeg", "application/pdf", "image/webp"].includes(
        f.type,
      )
    )
      return N("Choose a JPG, PNG, WebP or PDF");
    if (preview) URL.revokeObjectURL(preview);
    B(f);
    V(URL.createObjectURL(f));
  }
  const rx = (
    <form
      className="stack"
      onSubmit={(e) => {
        let v = form(e);
        if (!file) return N("Select a sample or file");
        let key = uid();
        if (preview) previews.set(key, preview);
        save({
          requests: [
            {
              ...v,
              product: +v.product,
              id: key,
              customer: d.user,
              status: statuses[0],
              sample: file === "sample",
              quote: 0,
            },
            ...d.requests,
          ],
        });
        B(null);
        V("");
        go("/account");
        N("Request submitted");
      }}
    >
      <strong>
        Demo only. Use fictional details and synthetic files. Files stay in this
        tab until reload. Form text is saved locally.
      </strong>
      <div
        className="drop stack"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          choose(e.dataTransfer.files[0]);
        }}
      >
        Drop an image or PDF here
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => choose(e.target.files[0])}
        />
        <label>
          Camera
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => choose(e.target.files[0])}
          />
        </label>
        <button
          type="button"
          onClick={() => {
            B("sample");
            V("");
          }}
        >
          Use synthetic prescription
        </button>
        {preview ? (
          <iframe src={preview} />
        ) : (
          file && "SAMPLE RX · Demo clinic · Avenor Tablets · For review only"
        )}
      </div>
      <select name="product" defaultValue={id}>
        {all
          .filter((x) => x.rx)
          .map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
      </select>
      <input name="name" placeholder="Patient name" required />
      <textarea name="notes" placeholder="Notes" />
      <label>
        <input type="checkbox" required /> I consent to simulated review.
      </label>
      <button className="btn">Submit request</button>
    </form>
  );
  const checkout = route === "checkout",
    sub = items.reduce((a, x) => a + x.qty * price(x), 0),
    disc = Math.round(
      (sub * (d.coupons.find((c) => c.code === coupon)?.percent || 0)) / 100,
    ),
    tax = Math.round((sub - disc) * 0.05),
    fee = (checkout && pickup) || sub > 499 ? 0 : +s.delivery,
    total = sub - disc + tax + fee;
  const bag = !items.length ? (
    <A to="/products">Your cart is empty. Explore products →</A>
  ) : (
    <div className="split order">
      <div>
        {items.map((x) => (
          <div className="line" key={x.id}>
            <img width="72" src={x.image} />
            <b>
              {x.name} · ₹{price(x)}
            </b>
            <button onClick={() => change(x, -1)}>−</button>
            {x.qty}
            <button onClick={() => change(x, 1)}>+</button>
            <button onClick={() => change(x, -x.qty)}>
              <X />
            </button>
            {!eligible(x) && "Unavailable or pending review"}
          </div>
        ))}
      </div>
      <form
        className="stack"
        onSubmit={(e) => {
          let v = form(e);
          if (!items.every(eligible)) return N("Remove unavailable items");
          if (!checkout) return go("/checkout");
          let key = "MC" + uid();
          save({
            orders: [
              {
                ...v,
                id: key,
                date: date(),
                customer: d.user,
                status: steps[0],
                items: items.map((x) => ({ ...x, price: price(x) })),
                sub,
                disc,
                tax,
                fee,
                total,
              },
              ...d.orders,
            ],
            requests: d.requests.map((r) =>
              items.some((x) => approval(x) === r)
                ? { ...r, status: "Completed" }
                : r,
            ),
          });
          update({ cart: {} });
          C("");
          go("/track/" + key);
          N("Order confirmed");
        }}
      >
        <select value={coupon} onChange={(e) => C(e.target.value)}>
          <option value="">Apply coupon</option>
          {d.coupons.map((c) => (
            <option key={c.code}>{c.code}</option>
          ))}
        </select>
        {checkout && (
          <>
            <select
              onChange={(e) => P(e.target.value === "Store pickup")}
              name="method"
              value={pickup ? "Store pickup" : "Delivery"}
            >
              <option>Delivery</option>
              <option>Store pickup</option>
            </select>
            {pickup ? (
              <input name="address" readOnly value={s.address} />
            ) : (
              <>
                <input
                  list="addresses"
                  name="address"
                  defaultValue={profile.addresses[0]}
                  required
                />
                <datalist id="addresses">
                  {profile.addresses.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </datalist>
              </>
            )}
            <select name="time">
              <option>Tomorrow 9–12</option>
              <option>Tomorrow 14–17</option>
            </select>
            <select name="payment">
              <option>Cash on delivery</option>
              <option>Simulate UPI payment</option>
            </select>
          </>
        )}
        <h3>Order summary</h3>
        {[
          ["Subtotal", sub],
          ["Discount", -disc],
          ["Delivery", fee],
          ["Demo tax", tax],
        ].map(([key, value]) => (
          <div key={key} className="row between">
            {key}
            <b>₹{value}</b>
          </div>
        ))}
        <h3 className="row between">
          Total <span>₹{total}</span>
        </h3>
        <button className="btn">
          {checkout ? "Place demo order" : "Checkout"}
        </button>
      </form>
    </div>
  );
  const orders = d.orders
    .filter(mine)
    .filter((x) => !id || id === x.id)
    .map((o) => (
      <div key={o.id} className="block">
        <A to={"/track/" + o.id}>
          <b>
            {o.id} · ₹{o.total} · {o.status}
          </b>
        </A>
        <p>
          {o.items.map((x) => x.name + " × " + x.qty).join(", ")} · {o.address}{" "}
          · {o.time}
        </p>
        <div className="timeline">
          {steps.map((t, i) => (
            <span
              key={t}
              className={i <= steps.indexOf(o.status) ? "done" : ""}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="row">
          <a
            download={o.id + ".txt"}
            href={
              "data:text/plain;charset=utf-8," +
              encodeURIComponent(
                [
                  s.store + " Demo invoice " + o.id,
                  o.date,
                  o.payment,
                  ...o.items.map(
                    (x) => x.name + " × " + x.qty + " @ ₹" + x.price,
                  ),
                  "Delivery " +
                    (o.fee || 0) +
                    " Tax " +
                    (o.tax || 0) +
                    " Discount " +
                    (o.disc || 0),
                  "Total ₹" + o.total,
                ].join("\n"),
              )
            }
          >
            Download invoice
          </a>
          <button
            onClick={() => {
              let c = { ...cart };
              for (let x of o.items) {
                let y = product(x.id);
                if (y && eligible(y)) c[y.id] = (c[y.id] || 0) + x.qty;
              }
              update({ cart: c });
              go("/cart");
            }}
          >
            Reorder eligible
          </button>
        </div>
      </div>
    ));
  const account = (
    <>
      <div className="line">
        {me.name} <A to="/wishlist">Wishlist</A>
        <A to="/contact">Support tickets</A>
        <button
          onClick={() => {
            save({ logged: false });
            go("/");
          }}
        >
          Sign out
        </button>
      </div>
      <details>
        <summary>Profile & settings</summary>
        <form
          className="stack"
          onSubmit={(e) => {
            let v = form(e);
            save({
              customers: d.customers.map((x) =>
                x === me ? { ...x, ...v } : x,
              ),
            });
            N("Saved");
          }}
        >
          {["name", "email", "mobile"].map((k) => (
            <input key={k} name={k} defaultValue={me[k]} required />
          ))}
          <button>Save</button>
        </form>
      </details>
      <details>
        <summary>Saved addresses</summary>
        {profile.addresses.map((a) => (
          <p key={a}>{a}</p>
        ))}
        <form
          onSubmit={(e) => {
            let v = form(e);
            update({ addresses: [v.address, ...profile.addresses] });
            e.currentTarget.reset();
          }}
        >
          <input name="address" required />
          <button>Add</button>
        </form>
      </details>
      <h2>Notifications & prescriptions</h2>
      {d.requests.filter(mine).map((r) => (
        <div key={r.id} className="line">
          {r.id} · {product(r.product)?.name} · {r.status}{" "}
          {r.quote > 0 && "₹" + r.quote}
          {r.status === "Approved" && (
            <A to={"/product/" + r.product}>View product →</A>
          )}
        </div>
      ))}
      {d.tickets.filter(mine).map((t) => (
        <p key={t.date + t.message}>
          {t.message} · {t.status} · {t.reply}
        </p>
      ))}
      <h2>My orders</h2>
      {orders}
    </>
  );
  const contact = (
    <form
      className="stack"
      onSubmit={(e) => {
        save({
          tickets: [
            {
              ...form(e),
              customer: d.user,
              date: date(),
              status: "New",
              notes: "",
              followUp: "",
            },
            ...d.tickets,
          ],
        });
        go("/account");
        N("Sent to demo inbox");
      }}
    >
      Simulated pharmacist messages · Use fictional information only.
      {["name", "mobile", "email", "product"].map((k) => (
        <input key={k} required name={k} placeholder={k} defaultValue={me[k]} />
      ))}
      <textarea name="message" required placeholder="Your message" />
      <button className="btn">Send enquiry</button>
      {s.phone} · {s.hours}
    </form>
  );
  const login = (
    <form
      className="stack"
      onSubmit={(e) => {
        let v = form(e),
          i = d.customers.findIndex((x) => x.email === v.email);
        if (i < 0 && route === "login")
          return N("Register this demo email first");
        save({
          logged: true,
          user: i < 0 ? d.customers.length : i,
          customers:
            i < 0
              ? [...d.customers, { ...v, date: date(), mobile: "" }]
              : d.customers,
        });
        go("/account");
      }}
    >
      Simulation only · Use fictional details
      <input name="email" type="email" required placeholder="Demo email" />
      {route === "register" && (
        <input required name="name" placeholder="Name" />
      )}
      <button className="btn">Continue</button>
      <A to="/register">Register</A>
      <div onClick={(e) => e.preventDefault()}>
        <button
          type="button"
          onClick={() => {
            save({ user: 0, logged: true });
            go("/account");
          }}
        >
          Customer Demo
        </button>
      </div>
    </form>
  );
  const pages = {
    products: [filter("category") || filter("q") || "All Products", shop],
    product: ["", detail],
    wishlist: ["Wishlist", grid(all.filter((x) => wish.includes(x.id)))],
    upload: ["Upload Prescription", rx],
    offers: ["Offers", offers],
    cart: ["Cart", bag],
    checkout: ["Checkout", bag],
    track: ["Track Order", orders.length ? orders : "No orders found"],
    account: ["My account", account],
    login: ["Login", login],
    register: ["Register", login],
    contact: ["Contact Us", contact],
    about: ["About Us", s.about],
    health: ["Health Information", news],
  };
  return (
    <div
      style={
        { "--mint": s.accent, "--dark": s.background } as React.CSSProperties
      }
    >
      {admin ? (
        <React.Suspense fallback={<p>Loading…</p>}>
          <Admin
            key={route}
            brand={brand}
            roles={roles}
            previews={previews}
            notify={N}
          />
        </React.Suspense>
      ) : (
        <>
          {nav}
          {route ? (
            <main className="wrap">
              <h2>{pages[route]?.[0]}</h2>
              {pages[route]?.[1] || "Page unavailable"}
            </main>
          ) : (
            home
          )}
          <footer>
            <div className="wrap line">
              {brand}
              <A to="/about">About Us</A>
              <A to="/contact">Contact Us</A>
              <A to="/health">Health Information</A>
              {roles}
            </div>
          </footer>
        </>
      )}
      {modal && (
        <div className="overlay" onClick={() => M("")}>
          <div
            className="stack panel"
            onClick={(e) => {
              e.stopPropagation();
              if ((e.target as HTMLElement).closest("a")) M("");
            }}
          >
            <button onClick={() => M("")}>
              <X />
            </button>
            <h3>{modal}</h3>
            {modal === "Delivery PIN" ? (
              check
            ) : modal === "Menu" ? (
              <>
                <button onClick={() => M("Delivery PIN")}>
                  Deliver to {d.pin}
                </button>
                {links.map(([l, u]) => (
                  <A key={l} to={u}>
                    {l}
                  </A>
                ))}
                {upload}
                {roles}
              </>
            ) : (
              roles
            )}
          </div>
        </div>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
load().then(() =>
  createRoot(document.getElementById("root")).render(
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </BrowserRouter>,
  ),
);
