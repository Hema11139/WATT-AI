
import { useState } from "react";
import { askEnergyAssistant } from "./aiService";
import { MessageCircle, Send, Bot, User } from "lucide-react";
import "./EnergyAssistant.css";

export default function EnergyAssistant({ energyContext = {} }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const askQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    const userQuestion = question.trim();

    setMessages((previous) => [
      ...previous,
      { role: "user", text: userQuestion },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      console.log("WATT AI ENERGY CONTEXT:", energyContext);
      const result = await askEnergyAssistant({
        question: userQuestion,
        energy_context: energyContext,
      });

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text:
            result.assistant_response?.answer ||
            "I could not generate an answer.",
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "Unable to connect to WATT AI. Please check that the ML service is running.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="energy-assistant">
      <div className="assistant-heading">
        <div className="assistant-icon">
          <Bot size={28} />
        </div>
        <div>
          <h2>WATT AI Energy Assistant</h2>
          <p>Your intelligent household energy companion</p>
        </div>
      </div>

      <div className="assistant-suggestions">
        <p>Try asking:</p>

        {[
          "How can I reduce my electricity bill?",
          "Which appliance consumes the most electricity?",
          "What is my monthly energy usage?",
          "How can I save electricity?",
        ].map((item) => (
          <button
            type="button"
            key={item}
            onClick={() => setQuestion(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="assistant-chat">
        {messages.length === 0 && (
          <div className="assistant-welcome">
            <MessageCircle size={32} />
            <h3>Hello! I'm WATT AI.</h3>
            <p>
              Ask me about your household electricity usage,
              appliances, bills and energy savings.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            className={`chat-message ${message.role}`}
            key={index}
          >
            {message.role === "assistant" ? (
              <Bot size={20} />
            ) : (
              <User size={20} />
            )}

            <p>{message.text}</p>
          </div>
        ))}

        {loading && (
          <div className="assistant-loading">
            WATT AI is analysing your question...
          </div>
        )}
      </div>

      <form className="assistant-input" onSubmit={askQuestion}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask WATT AI about electricity..."
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
        >
          <Send size={18} />
          Ask
        </button>
      </form>
    </section>
  );
}