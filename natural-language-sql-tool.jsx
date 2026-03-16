import { useState, useRef, useEffect, useMemo } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

// ─── Demo Database (in-memory) ───────────────────────────────────────────────
const DEMO_DB = {
  products: [
    { id: 1, name: "Wireless Headphones", category: "Electronics", price: 79.99, stock: 234, rating: 4.5 },
    { id: 2, name: "Mechanical Keyboard", category: "Electronics", price: 129.99, stock: 156, rating: 4.7 },
    { id: 3, name: "Running Shoes", category: "Sports", price: 119.99, stock: 89, rating: 4.3 },
    { id: 4, name: "Yoga Mat", category: "Sports", price: 29.99, stock: 412, rating: 4.1 },
    { id: 5, name: "Coffee Maker", category: "Home", price: 89.99, stock: 67, rating: 4.6 },
    { id: 6, name: "Desk Lamp", category: "Home", price: 44.99, stock: 198, rating: 4.2 },
    { id: 7, name: "Bluetooth Speaker", category: "Electronics", price: 59.99, stock: 321, rating: 4.4 },
    { id: 8, name: "Water Bottle", category: "Sports", price: 24.99, stock: 567, rating: 4.0 },
    { id: 9, name: "Air Purifier", category: "Home", price: 199.99, stock: 43, rating: 4.8 },
    { id: 10, name: "Smartwatch", category: "Electronics", price: 249.99, stock: 112, rating: 4.6 },
  ],
  orders: [
    { id: 1, product_id: 1, customer_name: "Alice Johnson", quantity: 2, total: 159.98, order_date: "2025-01-15", status: "delivered" },
    { id: 2, product_id: 3, customer_name: "Bob Smith", quantity: 1, total: 119.99, order_date: "2025-01-18", status: "delivered" },
    { id: 3, product_id: 5, customer_name: "Carol White", quantity: 1, total: 89.99, order_date: "2025-02-02", status: "delivered" },
    { id: 4, product_id: 2, customer_name: "David Brown", quantity: 1, total: 129.99, order_date: "2025-02-10", status: "shipped" },
    { id: 5, product_id: 10, customer_name: "Eve Davis", quantity: 1, total: 249.99, order_date: "2025-02-14", status: "delivered" },
    { id: 6, product_id: 7, customer_name: "Frank Miller", quantity: 3, total: 179.97, order_date: "2025-02-20", status: "delivered" },
    { id: 7, product_id: 4, customer_name: "Grace Lee", quantity: 2, total: 59.98, order_date: "2025-03-01", status: "shipped" },
    { id: 8, product_id: 9, customer_name: "Henry Wilson", quantity: 1, total: 199.99, order_date: "2025-03-05", status: "processing" },
    { id: 9, product_id: 6, customer_name: "Ivy Chen", quantity: 1, total: 44.99, order_date: "2025-03-08", status: "delivered" },
    { id: 10, product_id: 1, customer_name: "Jack Taylor", quantity: 1, total: 79.99, order_date: "2025-03-10", status: "processing" },
    { id: 11, product_id: 2, customer_name: "Alice Johnson", quantity: 2, total: 259.98, order_date: "2025-03-12", status: "shipped" },
    { id: 12, product_id: 8, customer_name: "Bob Smith", quantity: 4, total: 99.96, order_date: "2025-03-14", status: "delivered" },
    { id: 13, product_id: 5, customer_name: "Carol White", quantity: 1, total: 89.99, order_date: "2025-01-25", status: "delivered" },
    { id: 14, product_id: 3, customer_name: "David Brown", quantity: 2, total: 239.98, order_date: "2025-02-28", status: "delivered" },
    { id: 15, product_id: 10, customer_name: "Eve Davis", quantity: 1, total: 249.99, order_date: "2025-03-15", status: "processing" },
  ],
  customers: [
    { id: 1, name: "Alice Johnson", email: "alice@email.com", city: "New York", joined: "2024-06-15", total_spent: 419.96 },
    { id: 2, name: "Bob Smith", email: "bob@email.com", city: "Los Angeles", joined: "2024-07-20", total_spent: 219.95 },
    { id: 3, name: "Carol White", email: "carol@email.com", city: "Chicago", joined: "2024-08-10", total_spent: 179.98 },
    { id: 4, name: "David Brown", email: "david@email.com", city: "Houston", joined: "2024-09-05", total_spent: 369.97 },
    { id: 5, name: "Eve Davis", email: "eve@email.com", city: "Phoenix", joined: "2024-10-12", total_spent: 499.98 },
    { id: 6, name: "Frank Miller", email: "frank@email.com", city: "New York", joined: "2024-11-01", total_spent: 179.97 },
    { id: 7, name: "Grace Lee", email: "grace@email.com", city: "San Francisco", joined: "2024-12-15", total_spent: 59.98 },
    { id: 8, name: "Henry Wilson", email: "henry@email.com", city: "Chicago", joined: "2025-01-08", total_spent: 199.99 },
    { id: 9, name: "Ivy Chen", email: "ivy@email.com", city: "Los Angeles", joined: "2025-01-20", total_spent: 44.99 },
    { id: 10, name: "Jack Taylor", email: "jack@email.com", city: "Houston", joined: "2025-02-14", total_spent: 79.99 },
  ],
};

const SCHEMA_TEXT = `Tables:
1. products (id INT PK, name TEXT, category TEXT, price DECIMAL, stock INT, rating DECIMAL)
2. orders (id INT PK, product_id INT FK->products.id, customer_name TEXT, quantity INT, total DECIMAL, order_date DATE, status TEXT['processing','shipped','delivered'])
3. customers (id INT PK, name TEXT, email TEXT, city TEXT, joined DATE, total_spent DECIMAL)`;

// ─── Simple SQL Parser & Executor (in-memory) ───────────────────────────────
function executeSQL(sql) {
  const cleaned = sql.trim().replace(/;$/, "").trim();
  const upper = cleaned.toUpperCase();

  if (!upper.startsWith("SELECT")) {
    throw new Error("Only SELECT queries are allowed for safety.");
  }

  // Parse basic SQL patterns
  const fromMatch = cleaned.match(/FROM\s+(\w+)/i);
  if (!fromMatch) throw new Error("Could not parse table name from query.");
  const tableName = fromMatch[1].toLowerCase();
  if (!DEMO_DB[tableName]) throw new Error(`Table '${tableName}' not found.`);

  let rows = [...DEMO_DB[tableName]];

  // Handle JOINs
  const joinMatch = cleaned.match(/JOIN\s+(\w+)\s+(?:\w+\s+)?ON\s+(.+?)(?:WHERE|GROUP|ORDER|LIMIT|$)/i);
  if (joinMatch) {
    const joinTable = joinMatch[1].toLowerCase();
    if (!DEMO_DB[joinTable]) throw new Error(`Table '${joinTable}' not found.`);
    const joinRows = DEMO_DB[joinTable];
    const onClause = joinMatch[2].trim();
    const onParts = onClause.match(/(\w+)\.(\w+)\s*=\s*(\w+)\.(\w+)/);
    if (onParts) {
      const [, t1, c1, t2, c2] = onParts;
      const newRows = [];
      for (const r of rows) {
        for (const jr of joinRows) {
          const leftVal = t1.toLowerCase() === tableName ? r[c1] : jr[c1];
          const rightVal = t2.toLowerCase() === tableName ? r[c2] : jr[c2];
          if (leftVal == rightVal) {
            const merged = {};
            for (const k of Object.keys(r)) merged[`${tableName}.${k}`] = r[k];
            for (const k of Object.keys(jr)) merged[`${joinTable}.${k}`] = jr[k];
            // Also add unqualified
            for (const k of Object.keys(r)) if (!merged[k]) merged[k] = r[k];
            for (const k of Object.keys(jr)) if (!merged[k]) merged[k] = jr[k];
            newRows.push(merged);
          }
        }
      }
      rows = newRows;
    }
  }

  // Handle WHERE
  const whereMatch = cleaned.match(/WHERE\s+(.+?)(?:GROUP|ORDER|LIMIT|$)/i);
  if (whereMatch) {
    const conditions = whereMatch[1].trim();
    rows = rows.filter((row) => {
      try {
        return evaluateWhere(row, conditions);
      } catch {
        return true;
      }
    });
  }

  // Handle GROUP BY with aggregates
  const groupMatch = cleaned.match(/GROUP\s+BY\s+([\w.,\s]+?)(?:HAVING|ORDER|LIMIT|$)/i);
  const selectClause = cleaned.match(/SELECT\s+(.+?)\s+FROM/i)?.[1] || "*";
  
  if (groupMatch) {
    const groupCols = groupMatch[1].split(",").map((c) => c.trim().replace(/^\w+\./, ""));
    const groups = {};
    for (const row of rows) {
      const key = groupCols.map((c) => resolveField(row, c)).join("|||");
      if (!groups[key]) groups[key] = [];
      groups[key].push(row);
    }
    rows = Object.entries(groups).map(([key, groupRows]) => {
      const result = {};
      const keyParts = key.split("|||");
      groupCols.forEach((c, i) => (result[c] = keyParts[i]));
      // Parse aggregates from SELECT
      const aggMatches = [...selectClause.matchAll(/(COUNT|SUM|AVG|MAX|MIN)\s*\(\s*(\*|\w+\.?\w*)\s*\)(?:\s+(?:AS\s+)?(\w+))?/gi)];
      for (const am of aggMatches) {
        const func = am[1].toUpperCase();
        const col = am[2].replace(/^\w+\./, "");
        const alias = am[3] || `${func.toLowerCase()}_${col}`;
        const vals = groupRows.map((r) => resolveField(r, col));
        if (func === "COUNT") result[alias] = groupRows.length;
        else if (func === "SUM") result[alias] = vals.reduce((a, b) => a + Number(b), 0);
        else if (func === "AVG") result[alias] = +(vals.reduce((a, b) => a + Number(b), 0) / vals.length).toFixed(2);
        else if (func === "MAX") result[alias] = Math.max(...vals.map(Number));
        else if (func === "MIN") result[alias] = Math.min(...vals.map(Number));
      }
      return result;
    });
  }

  // Handle ORDER BY
  const orderMatch = cleaned.match(/ORDER\s+BY\s+([\w.,\s()]+?)(?:LIMIT|$)/i);
  if (orderMatch) {
    const parts = orderMatch[1].trim().split(",")[0].trim().split(/\s+/);
    const col = parts[0].replace(/^\w+\./, "");
    const dir = (parts[1] || "ASC").toUpperCase();
    rows.sort((a, b) => {
      const va = resolveField(a, col);
      const vb = resolveField(b, col);
      const na = Number(va), nb = Number(vb);
      if (!isNaN(na) && !isNaN(nb)) return dir === "DESC" ? nb - na : na - nb;
      return dir === "DESC" ? String(vb).localeCompare(String(va)) : String(va).localeCompare(String(vb));
    });
  }

  // Handle LIMIT
  const limitMatch = cleaned.match(/LIMIT\s+(\d+)/i);
  if (limitMatch) rows = rows.slice(0, parseInt(limitMatch[1]));

  // Handle SELECT columns
  if (selectClause !== "*" && !groupMatch) {
    const colDefs = parseSelectColumns(selectClause);
    rows = rows.map((row) => {
      const result = {};
      for (const cd of colDefs) {
        if (cd.agg) {
          // Skip aggregates without GROUP BY — compute over all
        } else {
          result[cd.alias || cd.col] = resolveField(row, cd.col);
        }
      }
      return result;
    });
  }

  // Compute aggregates without GROUP BY
  if (!groupMatch && selectClause.match(/(COUNT|SUM|AVG|MAX|MIN)\s*\(/i)) {
    const aggMatches = [...selectClause.matchAll(/(COUNT|SUM|AVG|MAX|MIN)\s*\(\s*(\*|\w+\.?\w*)\s*\)(?:\s+(?:AS\s+)?(\w+))?/gi)];
    if (aggMatches.length > 0) {
      const result = {};
      for (const am of aggMatches) {
        const func = am[1].toUpperCase();
        const col = am[2].replace(/^\w+\./, "");
        const alias = am[3] || `${func.toLowerCase()}_${col}`;
        if (func === "COUNT") result[alias] = rows.length;
        else {
          const vals = rows.map((r) => Number(resolveField(r, col)));
          if (func === "SUM") result[alias] = vals.reduce((a, b) => a + b, 0);
          else if (func === "AVG") result[alias] = +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
          else if (func === "MAX") result[alias] = Math.max(...vals);
          else if (func === "MIN") result[alias] = Math.min(...vals);
        }
      }
      rows = [result];
    }
  }

  return rows;
}

function resolveField(row, field) {
  const clean = field.replace(/^\w+\./, "").replace(/['"]/g, "");
  // Check direct
  if (row[clean] !== undefined) return row[clean];
  // Check qualified
  for (const k of Object.keys(row)) {
    if (k.endsWith(`.${clean}`)) return row[k];
  }
  return undefined;
}

function evaluateWhere(row, cond) {
  // Handle AND/OR
  const orParts = cond.split(/\bOR\b/i);
  if (orParts.length > 1) return orParts.some((p) => evaluateWhere(row, p.trim()));
  const andParts = cond.split(/\bAND\b/i);
  if (andParts.length > 1) return andParts.every((p) => evaluateWhere(row, p.trim()));

  // Handle LIKE
  const likeMatch = cond.match(/(\w+\.?\w*)\s+(NOT\s+)?LIKE\s+'([^']+)'/i);
  if (likeMatch) {
    const val = String(resolveField(row, likeMatch[1])).toLowerCase();
    const pattern = likeMatch[3].toLowerCase().replace(/%/g, ".*");
    const not = !!likeMatch[2];
    const result = new RegExp(`^${pattern}$`).test(val);
    return not ? !result : result;
  }

  // Handle IN
  const inMatch = cond.match(/(\w+\.?\w*)\s+(NOT\s+)?IN\s*\(([^)]+)\)/i);
  if (inMatch) {
    const val = resolveField(row, inMatch[1]);
    const not = !!inMatch[2];
    const items = inMatch[3].split(",").map((s) => s.trim().replace(/['"]/g, ""));
    const result = items.some((i) => String(val) == i);
    return not ? !result : result;
  }

  // Handle comparison ops
  const compMatch = cond.match(/(\w+\.?\w*)\s*(>=|<=|!=|<>|>|<|=)\s*('?[^']*'?|\d+\.?\d*)/);
  if (compMatch) {
    let val = resolveField(row, compMatch[1]);
    let comp = compMatch[3].replace(/'/g, "");
    const op = compMatch[2];
    const nv = Number(val), nc = Number(comp);
    if (!isNaN(nv) && !isNaN(nc)) {
      val = nv; comp = nc;
    }
    switch (op) {
      case "=": return val == comp;
      case "!=": case "<>": return val != comp;
      case ">": return val > comp;
      case "<": return val < comp;
      case ">=": return val >= comp;
      case "<=": return val <= comp;
    }
  }
  return true;
}

function parseSelectColumns(clause) {
  const cols = [];
  const parts = clause.split(",");
  for (const p of parts) {
    const t = p.trim();
    const aggMatch = t.match(/(COUNT|SUM|AVG|MAX|MIN)\s*\(/i);
    const aliasMatch = t.match(/(?:AS\s+)?(\w+)\s*$/i);
    if (aggMatch) {
      cols.push({ agg: true, raw: t });
    } else {
      const col = t.replace(/\s+AS\s+\w+/i, "").replace(/^\w+\./, "").trim();
      const alias = t.match(/AS\s+(\w+)/i)?.[1];
      cols.push({ col, alias });
    }
  }
  return cols;
}

// ─── Smart Chart Suggestion ──────────────────────────────────────────────────
function suggestChart(data) {
  if (!data || data.length === 0) return null;
  const keys = Object.keys(data[0]);
  if (keys.length < 2) return null;

  const numericKeys = keys.filter((k) => data.every((r) => !isNaN(Number(r[k])) && r[k] !== null));
  const stringKeys = keys.filter((k) => !numericKeys.includes(k));

  if (data.length === 1) return null; // single-row aggregate

  if (stringKeys.length >= 1 && numericKeys.length >= 1) {
    if (data.length <= 6 && numericKeys.length === 1) {
      return { type: "pie", labelKey: stringKeys[0], valueKey: numericKeys[0] };
    }
    return { type: "bar", xKey: stringKeys[0], yKeys: numericKeys.slice(0, 3) };
  }

  if (numericKeys.length >= 2) {
    return { type: "line", xKey: keys[0], yKeys: numericKeys.slice(1, 4) };
  }

  return null;
}

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];

// ─── SQL Syntax Highlighter ──────────────────────────────────────────────────
function highlightSQL(sql) {
  const keywords = /\b(SELECT|FROM|WHERE|JOIN|ON|LEFT|RIGHT|INNER|OUTER|GROUP\s+BY|ORDER\s+BY|HAVING|LIMIT|OFFSET|AS|AND|OR|IN|NOT|LIKE|BETWEEN|IS|NULL|COUNT|SUM|AVG|MAX|MIN|DISTINCT|CASE|WHEN|THEN|ELSE|END|ASC|DESC|UNION|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|INDEX)\b/gi;
  const strings = /('[^']*')/g;
  const numbers = /\b(\d+\.?\d*)\b/g;

  let result = sql
    .replace(strings, '<span style="color:#f59e0b">$1</span>')
    .replace(keywords, '<span style="color:#818cf8;font-weight:600">$1</span>')
    .replace(numbers, '<span style="color:#34d399">$1</span>');

  return result;
}

// ─── Example Queries ─────────────────────────────────────────────────────────
const EXAMPLES = [
  "Show me the top 5 most expensive products",
  "What is the total revenue by product category?",
  "Which customers have spent more than $200?",
  "How many orders are in each status?",
  "List all electronics products sorted by rating",
  "What are the average prices by category?",
];

// ─── Main Component ──────────────────────────────────────────────────────────
export default function NLSQLTool() {
  const [query, setQuery] = useState("");
  const [generatedSQL, setGeneratedSQL] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [showSchema, setShowSchema] = useState(false);
  const [activeTab, setActiveTab] = useState("table");
  const [chartSuggestion, setChartSuggestion] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleQuery = async (q) => {
    const question = q || query;
    if (!question.trim()) return;
    setLoading(true);
    setError("");
    setResults(null);
    setGeneratedSQL("");
    setChartSuggestion(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `You are a SQL expert. Given this database schema:\n${SCHEMA_TEXT}\n\nConvert this natural language question to a SQL SELECT query:\n"${question}"\n\nRules:\n- Return ONLY the SQL query, nothing else\n- Only use SELECT statements\n- Use exact column names from the schema\n- Use proper SQL syntax\n- Do not include markdown formatting or backticks\n- For JOINs use: table1.column = table2.column format`,
            },
          ],
        }),
      });

      const data = await response.json();
      const sql = data.content?.[0]?.text?.trim().replace(/```sql|```/g, "").trim();

      if (!sql) throw new Error("Failed to generate SQL. Please try again.");

      setGeneratedSQL(sql);

      // Execute the SQL
      const rows = executeSQL(sql);
      setResults(rows);

      // Suggest chart
      const chart = suggestChart(rows);
      setChartSuggestion(chart);
      if (chart) setActiveTab("chart");
      else setActiveTab("table");

      // Add to history
      setHistory((prev) => [{ question, sql, resultCount: rows.length, timestamp: new Date() }, ...prev.slice(0, 19)]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const renderChart = () => {
    if (!chartSuggestion || !results) return null;
    const { type, xKey, yKeys, labelKey, valueKey } = chartSuggestion;

    if (type === "bar") {
      return (
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={results} margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey={xKey} tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} />
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#e2e8f0" }} />
            <Legend />
            {yKeys.map((k, i) => (
              <Bar key={k} dataKey={k} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      );
    }
    if (type === "pie") {
      return (
        <ResponsiveContainer width="100%" height={340}>
          <PieChart>
            <Pie data={results} cx="50%" cy="50%" outerRadius={120} dataKey={valueKey} nameKey={labelKey} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
              {results.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#e2e8f0" }} />
          </PieChart>
        </ResponsiveContainer>
      );
    }
    if (type === "line") {
      return (
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={results} margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey={xKey} tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} />
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#e2e8f0" }} />
            <Legend />
            {yKeys.map((k, i) => (
              <Line key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ fill: COLORS[i], r: 4 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      );
    }
    return null;
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(145deg, #0a0f1a 0%, #0f172a 40%, #0c1425 100%)",
      color: "#e2e8f0",
      fontFamily: "'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif",
      padding: "0",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        borderBottom: "1px solid rgba(99,102,241,0.15)",
        background: "rgba(15,23,42,0.8)",
        backdropFilter: "blur(20px)",
        padding: "20px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 700, color: "white",
            boxShadow: "0 0 20px rgba(99,102,241,0.3)",
          }}>⚡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em", color: "#f1f5f9" }}>QueryMind</div>
            <div style={{ fontSize: 12, color: "#64748b", fontWeight: 400 }}>Natural Language → SQL → Results</div>
          </div>
        </div>
        <button onClick={() => setShowSchema(!showSchema)} style={{
          background: showSchema ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.04)",
          border: "1px solid rgba(99,102,241,0.25)",
          color: showSchema ? "#818cf8" : "#94a3b8",
          padding: "8px 16px", borderRadius: 8, cursor: "pointer",
          fontSize: 13, fontWeight: 500, transition: "all 0.2s",
          fontFamily: "inherit",
        }}>
          {showSchema ? "✕ Hide" : "◫ Schema"}
        </button>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 24px 60px" }}>

        {/* Schema Panel */}
        {showSchema && (
          <div style={{
            background: "rgba(15,23,42,0.6)",
            border: "1px solid rgba(99,102,241,0.12)",
            borderRadius: 12, padding: 20, marginBottom: 24,
            animation: "fadeIn 0.3s ease",
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#818cf8", marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.08em" }}>Database Schema</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
              {Object.entries(DEMO_DB).map(([table, rows]) => (
                <div key={table} style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 10, padding: 16,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <span style={{ color: "#818cf8", fontSize: 14 }}>⊞</span>
                    <span style={{ fontWeight: 600, fontSize: 14, color: "#e2e8f0" }}>{table}</span>
                    <span style={{ fontSize: 11, color: "#64748b", marginLeft: "auto" }}>{rows.length} rows</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {Object.keys(rows[0]).map((col) => (
                      <span key={col} style={{
                        fontSize: 11, padding: "3px 8px",
                        background: "rgba(99,102,241,0.08)",
                        border: "1px solid rgba(99,102,241,0.12)",
                        borderRadius: 5, color: "#94a3b8",
                        fontFamily: "'IBM Plex Mono', monospace",
                      }}>{col}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div style={{
          background: "rgba(15,23,42,0.6)",
          border: "1px solid rgba(99,102,241,0.15)",
          borderRadius: 14, padding: 6, marginBottom: 20,
          display: "flex", alignItems: "center",
          boxShadow: "0 0 40px rgba(99,102,241,0.06)",
          transition: "border-color 0.2s",
        }}>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleQuery()}
            placeholder="Ask a question about your data..."
            style={{
              flex: 1, background: "transparent", border: "none",
              color: "#e2e8f0", fontSize: 15, padding: "14px 18px",
              outline: "none", fontFamily: "inherit",
            }}
          />
          <button
            onClick={() => handleQuery()}
            disabled={loading || !query.trim()}
            style={{
              background: loading ? "rgba(99,102,241,0.3)" : "linear-gradient(135deg, #6366f1, #7c3aed)",
              border: "none", color: "white", padding: "12px 24px",
              borderRadius: 10, cursor: loading ? "not-allowed" : "pointer",
              fontSize: 14, fontWeight: 600, fontFamily: "inherit",
              transition: "all 0.2s",
              opacity: !query.trim() ? 0.4 : 1,
            }}
          >
            {loading ? "⟳ Thinking..." : "Run ↵"}
          </button>
        </div>

        {/* Example Queries */}
        {!results && !error && !loading && (
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10, fontWeight: 500 }}>Try these examples:</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => { setQuery(ex); handleQuery(ex); }}
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#94a3b8", padding: "8px 14px",
                    borderRadius: 8, cursor: "pointer",
                    fontSize: 13, fontFamily: "inherit",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => { e.target.style.borderColor = "rgba(99,102,241,0.3)"; e.target.style.color = "#c7d2fe"; }}
                  onMouseLeave={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.color = "#94a3b8"; }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            textAlign: "center", padding: 60,
            animation: "pulse 1.5s ease-in-out infinite",
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⚡</div>
            <div style={{ color: "#818cf8", fontWeight: 500 }}>Translating your question to SQL...</div>
            <div style={{ color: "#475569", fontSize: 13, marginTop: 6 }}>Powered by Claude AI</div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 12, padding: 20, marginBottom: 20,
          }}>
            <div style={{ color: "#f87171", fontWeight: 600, fontSize: 14, marginBottom: 4 }}>⚠ Query Error</div>
            <div style={{ color: "#fca5a5", fontSize: 13 }}>{error}</div>
          </div>
        )}

        {/* Generated SQL */}
        {generatedSQL && (
          <div style={{
            background: "rgba(15,23,42,0.8)",
            border: "1px solid rgba(99,102,241,0.12)",
            borderRadius: 12, padding: 18, marginBottom: 20,
          }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12,
            }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#818cf8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Generated SQL</span>
              <span style={{ fontSize: 11, color: "#34d399", background: "rgba(52,211,153,0.1)", padding: "3px 10px", borderRadius: 20 }}>✓ Read-only</span>
            </div>
            <pre
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 13, lineHeight: 1.7,
                color: "#cbd5e1", margin: 0,
                whiteSpace: "pre-wrap", wordBreak: "break-word",
              }}
              dangerouslySetInnerHTML={{ __html: highlightSQL(generatedSQL) }}
            />
          </div>
        )}

        {/* Results */}
        {results && (
          <div style={{
            background: "rgba(15,23,42,0.6)",
            border: "1px solid rgba(99,102,241,0.12)",
            borderRadius: 12, overflow: "hidden",
          }}>
            {/* Tabs */}
            <div style={{
              display: "flex", alignItems: "center",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              padding: "0 18px", gap: 0,
            }}>
              {[
                { key: "table", label: `Table (${results.length})` },
                ...(chartSuggestion ? [{ key: "chart", label: "Chart" }] : []),
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    background: "none", border: "none",
                    color: activeTab === tab.key ? "#818cf8" : "#64748b",
                    fontSize: 13, fontWeight: 500,
                    padding: "14px 18px", cursor: "pointer",
                    borderBottom: activeTab === tab.key ? "2px solid #818cf8" : "2px solid transparent",
                    fontFamily: "inherit", transition: "all 0.2s",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ padding: 18 }}>
              {activeTab === "table" && (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        {Object.keys(results[0] || {}).map((col) => (
                          <th key={col} style={{
                            textAlign: "left", padding: "10px 14px",
                            fontSize: 11, fontWeight: 600,
                            color: "#64748b", textTransform: "uppercase",
                            letterSpacing: "0.06em",
                            borderBottom: "1px solid rgba(255,255,255,0.06)",
                            fontFamily: "'IBM Plex Mono', monospace",
                          }}>
                            {col.replace(/^\w+\./, "")}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((row, i) => (
                        <tr key={i} style={{
                          background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)",
                        }}>
                          {Object.values(row).map((val, j) => (
                            <td key={j} style={{
                              padding: "10px 14px", fontSize: 13,
                              color: "#cbd5e1",
                              borderBottom: "1px solid rgba(255,255,255,0.03)",
                              fontFamily: typeof val === "number" ? "'IBM Plex Mono', monospace" : "inherit",
                            }}>
                              {typeof val === "number" ? (val % 1 !== 0 ? val.toFixed(2) : val) : String(val ?? "—")}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "chart" && (
                <div style={{ paddingTop: 8 }}>{renderChart()}</div>
              )}
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div style={{ marginTop: 28 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>Query History</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {history.slice(0, 5).map((h, i) => (
                <button
                  key={i}
                  onClick={() => { setQuery(h.question); handleQuery(h.question); }}
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 10, padding: "12px 16px",
                    cursor: "pointer", textAlign: "left",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    transition: "all 0.2s", fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(99,102,241,0.2)"}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
                >
                  <div>
                    <div style={{ color: "#cbd5e1", fontSize: 13, marginBottom: 4 }}>{h.question}</div>
                    <div style={{ color: "#475569", fontSize: 11, fontFamily: "'IBM Plex Mono', monospace" }}>{h.sql.slice(0, 80)}{h.sql.length > 80 ? "..." : ""}</div>
                  </div>
                  <span style={{ color: "#64748b", fontSize: 11, whiteSpace: "nowrap", marginLeft: 16 }}>{h.resultCount} rows</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.2); border-radius: 3px; }
        input::placeholder { color: #475569; }
      `}</style>
    </div>
  );
}
