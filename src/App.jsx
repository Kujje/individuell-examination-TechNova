import { useState } from "react";
import { runChain } from "./chain";

function App() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hej! 👋 Jag är TechNovas kundtjänstassistent. Hur kan jag hjälpa dig idag?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await runChain({ question: input });
      const botMessage = { sender: "bot", text: response };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Fel vid chattförfrågan:", error);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Tyvärr, något gick fel. Försök igen senare." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="min-h-screen bg-[#1c1f26] flex flex-col items-center justify-center p-6 text-white">
    <div className="w-full max-w-2xl bg-[#2a2f3a] rounded-2xl shadow-lg flex flex-col p-6">
      <h1 className="text-3xl font-bold text-center mb-6 text-white">
        TechNova Kundtjänst
      </h1>

      <div className="flex-1 overflow-y-auto rounded-lg p-4 space-y-4 bg-[#222630] h-[500px] border border-gray-700">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-3 rounded-xl text-sm max-w-[75%] leading-relaxed ${
                msg.sender === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : "bg-gray-100 text-gray-900 rounded-bl-none"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <p className="text-gray-400 text-sm italic">Skriver...</p>
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <input
          type="text"
          className="flex-1 bg-[#1c1f26] border border-gray-600 rounded-full px-5 py-3 text-base text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Skriv ett meddelande..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition disabled:bg-blue-400"
        >
          Skicka
        </button>
      </div>
    </div>
  </div>
);
}

export default App;
