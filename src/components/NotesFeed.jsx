import { useEffect, useState } from "react";
import { getNotes, createNote } from "../api/modules";
import Loader from "./Loader";
import "../styles/dashboard.css";

export default function NotesFeed({ relatedType, relatedId }) {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await getNotes(relatedType, relatedId);
      const list = res.data?.data || res.data;
      setNotes(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch notes", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [relatedType, relatedId]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    
    try {
      await createNote({
        content: newNote,
        related_type: relatedType,
        related_id: relatedId
      });
      setNewNote("");
      fetchNotes();
    } catch (err) {
      console.error("Failed to add note", err);
      alert("Failed to add note");
    }
  };

  return (
    <div className="glass-card" style={{ marginTop: "24px", minHeight: "150px", position: "relative" }}>
      {loading && <Loader />}
      <h3 style={{ margin: "0 0 16px 0", fontSize: "16px", fontWeight: "600" }}>Notes Timeline</h3>
      
      <div style={{ marginBottom: "20px" }}>
        {notes.length === 0 ? (
          <p style={{ color: "#94a3b8" }}>No notes yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notes.map(note => (
              <div key={note.id} style={{ 
                padding: '12px', background: '#1e293b', borderRadius: '8px', 
                borderLeft: '4px solid #3b82f6'
              }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                  {new Date(note.created_at).toLocaleString()}
                </div>
                <div style={{ color: '#f8fafc' }}>{note.content}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleAddNote} style={{ display: "flex", gap: "10px" }}>
        <input 
          style={{ 
            flex: 1, padding: "10px", background: "#0f172a", border: "1px solid #334155", 
            borderRadius: "6px", color: "white" 
          }} 
          placeholder="Add a new note..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          required
        />
        <button type="submit" className="modal-submit-btn" style={{ width: "auto", margin: 0, padding: "10px 20px" }}>Add Note</button>
      </form>
    </div>
  );
}
