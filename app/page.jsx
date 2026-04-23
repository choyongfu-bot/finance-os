import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

export default function Page() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    date: "",
    category: "Food",
    currency: "RM",
    amount: "",
    remarks: "",
  });

  const rate = 4.7;

  useEffect(() => {
    const data = localStorage.getItem("finance_data");
    if (data) setTransactions(JSON.parse(data));
  }, []);

  useEffect(() => {
    localStorage.setItem("finance_data", JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = () => {
    if (!form.date || !form.amount) return;
    const amountRM = form.currency === "USD" ? form.amount * rate : form.amount;

    setTransactions([
      ...transactions,
      { ...form, amountRM: parseFloat(amountRM) },
    ]);

    setForm({ date: "", category: "Food", currency: "RM", amount: "", remarks: "" });
  };

  const income = transactions.filter(t => t.category === "Income").reduce((a,b)=>a+b.amountRM,0);
  const expense = transactions.filter(t => t.category !== "Income").reduce((a,b)=>a+b.amountRM,0);
  const net = income - expense;

  const chartData = Object.values(
    transactions.reduce((acc, t) => {
      if (t.category === "Income") return acc;
      if (!acc[t.category]) acc[t.category] = { name: t.category, value: 0 };
      acc[t.category].value += t.amountRM;
      return acc;
    }, {})
  );

  return (
    <div style={{padding:20,fontFamily:"sans-serif"}}>
      <h1>Finance OS</h1>

      <input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/>
      <select onChange={e=>setForm({...form,category:e.target.value})}>
        <option>Food</option><option>Transport</option><option>Income</option>
      </select>
      <select onChange={e=>setForm({...form,currency:e.target.value})}>
        <option>RM</option><option>USD</option>
      </select>
      <input type="number" placeholder="Amount" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/>
      <button onClick={addTransaction}>Add</button>

      <h2>Income: RM {income.toFixed(2)}</h2>
      <h2>Expense: RM {expense.toFixed(2)}</h2>
      <h2>Net: RM {net.toFixed(2)}</h2>

      <div style={{width:300,height:300}}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={chartData} dataKey="value">
              {chartData.map((_,i)=><Cell key={i} />)}
            </Pie>
            <Tooltip/>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
