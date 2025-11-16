import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { apiService } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

const ChatBot = () => {
  const { chatbotType } = useParams<{ chatbotType: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Get chatbot role and title based on type
  const getChatbotInfo = () => {
    if (chatbotType === "math-teacher") {
      return {
        title: t("chatbot.mathTeacher"),
        role: "math_teacher",
        systemMessage: "You are a helpful and patient math teacher. Help students understand math concepts, solve problems step by step, and provide clear explanations. Always encourage learning and make math fun and accessible.",
        welcomeMessage: t("chatbot.mathTeacherWelcome"),
      };
    } else if (chatbotType === "english-teacher") {
      return {
        title: t("chatbot.englishTeacher"),
        role: "english_teacher",
        systemMessage: "You are a friendly and encouraging English teacher. Help students improve their English skills including grammar, vocabulary, reading comprehension, and writing. Provide clear explanations and practice exercises.",
        welcomeMessage: t("chatbot.englishTeacherWelcome"),
      };
    }
    return {
      title: t("chatbot.defaultTitle"),
      role: "assistant",
      systemMessage: "You are a helpful assistant.",
      welcomeMessage: t("chatbot.defaultWelcome"),
    };
  };

  const chatbotInfo = getChatbotInfo();

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: chatbotInfo.welcomeMessage,
        },
      ]);
    }
  }, [chatbotType]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: inputMessage.trim(),
    };

    // Add user message to UI immediately
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Prepare conversation history for API
      // Include all messages except the welcome message
      const conversationHistory = messages
        .filter((msg, index) => {
          // Skip the welcome message if it's the first assistant message
          if (index === 0 && msg.role === "assistant") {
            return false;
          }
          return true;
        })
        .map((msg) => ({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content,
        }));

      // Add system message with role context at the beginning of conversation history
      // This sets the chatbot's role/personality
      const historyWithSystem = [
        {
          role: "assistant",
          content: chatbotInfo.systemMessage,
        },
        ...conversationHistory,
      ];

      // Send message to API with conversation history including system message
      const response = await apiService.sendChatMessage(
        userMessage.content,
        historyWithSystem.length > 1 ? historyWithSystem : undefined
      );

      // Add assistant response
      const assistantMessage: Message = {
        role: "assistant",
        content: response.response || t("chatbot.noResponse"),
        timestamp: response.timestamp,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: t("chatbot.errorTitle"),
        description: t("chatbot.errorDescription"),
        variant: "destructive",
      });

      // Add error message
      const errorMessage: Message = {
        role: "assistant",
        content: t("chatbot.errorMessage"),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: chatbotInfo.welcomeMessage,
      },
    ]);
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900 flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex flex-col h-full p-4 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/tools")}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {chatbotInfo.title}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t("chatbot.subtitle")}
              </p>
            </div>
          </div>
          <button
            onClick={handleClearChat}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            {t("chatbot.clearChat")}
          </button>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto mb-4 space-y-4 bg-white dark:bg-gray-800 rounded-xl p-4 md:p-6 shadow-sm">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] md:max-w-[70%] rounded-lg p-4 ${
                  message.role === "user"
                    ? "bg-primary-500 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                }`}
              >
                <div className="whitespace-pre-wrap break-words">
                  {message.content}
                </div>
                {message.timestamp && (
                  <div
                    className={`text-xs mt-2 ${
                      message.role === "user"
                        ? "text-primary-100"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={t("chatbot.inputPlaceholder")}
            className="flex-1 min-h-[60px] max-h-[200px] p-4 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-gray-100"
            disabled={isLoading}
            rows={1}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span className="material-symbols-outlined">send</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;

