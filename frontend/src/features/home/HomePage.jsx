import { useAuth } from "../../context/AuthContext";
import { useState } from "react";
const MESSAGES = [
  "What are you craving today?",
  "Hungry? Let's find something tasty.",
  "What's on the menu for you today?",
  "Ready to order something delicious?",
  "Your next favorite meal is a few taps away.",
  "What sounds good to eat right now?",
  "Let's find something amazing for lunch or dinner.",
  "Craving something specific or feeling adventurous?",
  "Good food is just a tap away.",
  "Time to treat yourself. What are you in the mood for?",
  "Hungry yet? Let's fix that.",
  "Discover local favorites delivered straight to you.",
  "What flavor are you looking for today?",
  "Skip the cooking. Let's find you something great.",
  "Your stomach is calling. What’s the answer?"
];
export default function HomePage() {
  const { user } = useAuth();
  const [messsage] = useState(
    () => MESSAGES[Math.floor(Math.random() * MESSAGES.length)]
  );


  return (
    <div>
      <h1 className="text-3xl font-bold">
        Welcome, <span className="text-brand">{user.name}</span>
      </h1>
      <p className="mt-2 text-muted">{messsage}</p>
    </div>
  );
}