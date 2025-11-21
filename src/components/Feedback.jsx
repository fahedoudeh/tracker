import React, { useState } from "react";
import { supabase } from "../utils/supabaseClient";
import { Send, MessageSquare, X } from "lucide-react";
import "./Feedback.css";

const Feedback = ({ onClose }) => {
  const [formData, setFormData] = useState({
    type: "suggestion",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from("feedback").insert({
        user_id: (await supabase.auth.getUser()).data.user?.id,
        type: formData.type,
        subject: formData.subject,
        message: formData.message,
      });

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error("Error sending feedback:", error);
      alert("Er ging iets mis. Probeer het later opnieuw.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="feedback-modal">
        <div className="feedback-success">
          <div className="success-icon">✓</div>
          <h3>Bedankt voor je feedback!</h3>
          <p>We waarderen je input en nemen contact op indien nodig.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-modal" onClick={onClose}>
      <div className="feedback-card" onClick={(e) => e.stopPropagation()}>
        <div className="feedback-header">
          <div className="feedback-title">
            <MessageSquare size={24} />
            <h3>Feedback Geven</h3>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="feedback-form">
          <div className="form-group">
            <label>Type Feedback</label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value })
              }
              required
            >
              <option value="suggestion">💡 Suggestie</option>
              <option value="bug">🐛 Bug Report</option>
              <option value="feature">✨ Feature Request</option>
              <option value="question">❓ Vraag</option>
              <option value="other">💬 Overig</option>
            </select>
          </div>

          <div className="form-group">
            <label>Onderwerp</label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) =>
                setFormData({ ...formData, subject: e.target.value })
              }
              placeholder="Korte samenvatting..."
              required
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label>Bericht</label>
            <textarea
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
              placeholder="Beschrijf je feedback in detail..."
              rows={6}
              required
              maxLength={1000}
            />
            <small className="char-count">
              {formData.message.length}/1000 karakters
            </small>
          </div>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Annuleren
            </button>
            <button type="submit" className="primary-btn" disabled={loading}>
              <Send size={16} />
              {loading ? "Verzenden..." : "Versturen"}
            </button>
          </div>
        </form>

        <div className="feedback-info">
          <p>
            💡 <strong>Tip:</strong> Wees specifiek en geef voorbeelden waar
            mogelijk!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Feedback;
