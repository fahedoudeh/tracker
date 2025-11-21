import React, { useState, useEffect } from "react";
import { supabase } from "../utils/supabaseClient";
import { Plus, X, Edit2, Trash2, Save, StickyNote } from "lucide-react";
import "./Notes.css";

const Notes = ({ userId }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    color: "#fef3c7",
  });

  const colors = [
    { name: "Geel", value: "#fef3c7" },
    { name: "Groen", value: "#d1fae5" },
    { name: "Blauw", value: "#dbeafe" },
    { name: "Roze", value: "#fce7f3" },
    { name: "Paars", value: "#e9d5ff" },
    { name: "Oranje", value: "#fed7aa" },
  ];

  useEffect(() => {
    loadNotes();
  }, [userId]);

  const loadNotes = async () => {
    try {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error("Error loading notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        const { error } = await supabase
          .from("notes")
          .update({
            title: formData.title,
            content: formData.content,
            color: formData.color,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("notes").insert({
          user_id: userId,
          title: formData.title,
          content: formData.content,
          color: formData.color,
        });

        if (error) throw error;
      }

      await loadNotes();
      resetForm();
    } catch (error) {
      console.error("Error saving note:", error);
      alert("Fout bij opslaan van notitie");
    }
  };

  const handleEdit = (note) => {
    setFormData({
      title: note.title,
      content: note.content || "",
      color: note.color,
    });
    setEditingId(note.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Weet je zeker dat je deze notitie wilt verwijderen?")) {
      try {
        const { error } = await supabase.from("notes").delete().eq("id", id);

        if (error) throw error;
        await loadNotes();
      } catch (error) {
        console.error("Error deleting note:", error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      color: "#fef3c7",
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="notes-page">
        <p>Notities laden...</p>
      </div>
    );
  }

  return (
    <div className="notes-page">
      <div className="page-header">
        <h2 className="section-title">Notities</h2>
        <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Nieuwe Notitie
        </button>
      </div>

      {/* Note Form */}
      {showForm && (
        <div className="form-modal">
          <div
            className="form-card note-form-card"
            style={{ backgroundColor: formData.color }}
          >
            <div className="form-header">
              <h3>{editingId ? "Notitie Bewerken" : "Nieuwe Notitie"}</h3>
              <button className="close-btn" onClick={resetForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Titel</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Notitie titel..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Inhoud</label>
                <textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="Schrijf je notitie hier..."
                  rows={6}
                />
              </div>

              <div className="form-group">
                <label>Kleur</label>
                <div className="color-picker">
                  {colors.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      className={`color-option ${
                        formData.color === color.value ? "active" : ""
                      }`}
                      style={{ backgroundColor: color.value }}
                      onClick={() =>
                        setFormData({ ...formData, color: color.value })
                      }
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetForm}
                >
                  Annuleren
                </button>
                <button type="submit" className="primary-btn">
                  <Save size={16} />
                  {editingId ? "Bijwerken" : "Opslaan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      {notes.length === 0 ? (
        <div className="no-notes">
          <StickyNote size={64} />
          <p>Nog geen notities</p>
          <p className="no-notes-hint">
            Klik op "Nieuwe Notitie" om te beginnen
          </p>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <div
              key={note.id}
              className="note-card"
              style={{ backgroundColor: note.color }}
            >
              <div className="note-header">
                <h4 className="note-title">{note.title}</h4>
                <div className="note-actions">
                  <button
                    className="icon-btn-small"
                    onClick={() => handleEdit(note)}
                    title="Bewerken"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="icon-btn-small delete"
                    onClick={() => handleDelete(note.id)}
                    title="Verwijderen"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {note.content && <p className="note-content">{note.content}</p>}
              <div className="note-footer">
                <span className="note-date">
                  {new Date(note.created_at).toLocaleDateString("nl-NL", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notes;
