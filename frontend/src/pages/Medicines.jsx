import { useEffect, useState } from "react";

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const label = (file) => {
  const [, type, date] = file.match(/^\d+_(.+)_(\d{4}-\d{2}-\d{2})\.pdf$/);
  return `${type.replaceAll("_", " ")}, ${date}`;
};

  useEffect(() => {
    fetch("http://localhost:5000/api/medicines")
      .then((res) => res.json())
      .then((data) => {
        setMedicines(data);
        setMessage("");
      })
      .catch(() => setMessage("I couldn't load your medicines."));
  }, []);

  const show = (list) =>
    list.map((m) => (
      <div key={m.name}>
        <h4>{m.name} {m.dose}</h4>
        <p>{m.when}</p>
        {m.note && <p>{m.note}</p>}
       <small>From your documents: {m.sources.map(label).join("; ")}</small>
      </div>
    ));

  return (
    <div>
      {message && <p>{message}</p>}
      <h2>Take now</h2>
      <p>Have a strip with a different strength? Ask your pharmacist or doctor before taking it.</p>
      {show(medicines.filter((m) => m.status === "current"))}
      <h2>Do not take (old strips)</h2>
      {show(medicines.filter((m) => m.status !== "current"))}
    </div>
  );
}