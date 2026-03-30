import { useEffect, useRef, useState } from "react";
import specialImage from "../assets/fpillustration.jpg";

const GlobalRefreshTracker = () => {
  const hasRun = useRef(false);
  const [showImage, setShowImage] = useState(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const count = Number(localStorage.getItem("refreshCount")) || 0;
    const newCount = count + 1;

    localStorage.setItem("refreshCount", newCount);
    console.log(" Refresh count:", newCount);

    if (newCount === 45) {
      setShowImage(true);
    }
  }, []);

  if (!showImage) return null;

  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999 }}>
      <img src={specialImage} alt="Special" style={{ width: 250 }} />
    </div>
  );
};

export default GlobalRefreshTracker;
