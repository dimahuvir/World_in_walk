import { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import RewardStore from "./components/RewardStore";

export default function App() {
  const [steps, setSteps] = useState(0);
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    const savedSteps = localStorage.getItem("steps");
    const savedCoins = localStorage.getItem("coins");

    if (savedSteps) setSteps(Number(savedSteps));
    if (savedCoins) setCoins(Number(savedCoins));
  }, []);

  useEffect(() => {
    localStorage.setItem("steps", steps);
    localStorage.setItem("coins", coins);
  }, [steps, coins]);

  const addSteps = () => {
    const newSteps = steps + 1000;

    setSteps(newSteps);
    setCoins(coins + 10);
  };

  return (
    <div className="container">
      <h1>Walk & Earn</h1>

      <Dashboard
        steps={steps}
        coins={coins}
        onAddSteps={addSteps}
      />

      <RewardStore
        coins={coins}
        setCoins={setCoins}
      />
    </div>
  );
}
