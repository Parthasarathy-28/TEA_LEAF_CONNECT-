import React, { useState } from 'react';
import { X, Send, User, CheckCircle, Clock } from 'lucide-react';

export const ChatModal = ({ isOpen, onClose, farmerName, estateName, teaLot }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'farmer',
      text: `Namaste! Thank you for inquiring about ${teaLot?.grade || 'our tea lot'} from ${estateName || 'our estate'}. We harvested this lot recently.`,
      time: '10:14 AM'
    },
    {
      id: 2,
      sender: 'buyer',
      text: `Hello ${farmerName}, we are interested in purchasing 500 kg for our factory blending pipeline. Is the moisture level below 3%?`,
      time: '10:16 AM'
    },
    {
      id: 3,
      sender: 'farmer',
      text: `Yes, moisture content is tested at 2.4%. Full laboratory report and tea tasting sample can be dispatched immediately!`,
      time: '10:18 AM'
    }
  ]);

  const [inputMessage, setInputMessage] = useState('');

  if (!isOpen) return null;

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: 'buyer',
      text: inputMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputMessage('');

    // Simulated farmer response
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'farmer',
          text: `Acknowledged! Let me check with our logistic partner regarding pickup timing.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col h-[520px] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-tea-600 flex items-center justify-center text-white font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{farmerName}</h3>
              <p className="text-xs text-tea-600 dark:text-tea-400 font-medium">{estateName} • Verified Farmer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lot Spec Bar */}
        {teaLot && (
          <div className="px-4 py-2 bg-tea-50 dark:bg-tea-950/30 border-b border-tea-100 dark:border-tea-900/40 text-xs flex justify-between items-center text-tea-900 dark:text-tea-200">
            <span>Listing: <strong>{teaLot.grade}</strong> ({teaLot.tea_type})</span>
            <span className="font-bold">₹{teaLot.price_per_kg}/kg</span>
          </div>
        )}

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-950/40">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'buyer' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                  msg.sender === 'buyer'
                    ? 'bg-tea-600 text-white rounded-br-none'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-none'
                }`}
              >
                <p>{msg.text}</p>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>
            </div>
          ))}
        </div>

        {/* Input Footer */}
        <form onSubmit={handleSend} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center space-x-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type your message or price negotiation offer..."
            className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-tea-500"
          />
          <button
            type="submit"
            className="p-2.5 rounded-xl bg-tea-600 hover:bg-tea-700 text-white transition shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
