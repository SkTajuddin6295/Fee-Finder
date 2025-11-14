"use client";

import { Message } from "./ChatInterface";
import MathRenderer from "./MathRenderer";

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-start space-x-3 ${isUser ? "flex-row-reverse space-x-reverse" : ""}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 ${
          isUser
            ? "bg-gradient-to-br from-green-500 to-teal-500"
            : "bg-gradient-to-br from-blue-500 to-purple-500"
        }`}
      >
        {isUser ? "U" : "AI"}
      </div>
      <div className={`flex-1 ${isUser ? "flex justify-end" : ""}`}>
        <div
          className={`inline-block max-w-[80%] rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-gradient-to-br from-green-500 to-teal-500 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          }`}
        >
          <MathRenderer content={message.content} />
          
          {message.steps && message.steps.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-300 dark:border-gray-600">
              <p className="font-semibold text-sm mb-2">Step-by-step solution:</p>
              <ol className="space-y-2 text-sm">
                {message.steps.map((step, index) => (
                  <li key={index} className="flex items-start">
                    <span className="font-semibold mr-2">{index + 1}.</span>
                    <MathRenderer content={step} />
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        <div className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${isUser ? "text-right" : ""}`}>
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
