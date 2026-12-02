"use client";

import { useState } from "react";

export default function FeedbackAdminPage() {
  const [password, setPassword] = useState("");
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  async function loadFeedback(event) {
    event?.preventDefault();
    if (!password || loading) return;
    setLoading(true); setMessage("");
    try {
      const allReviews = [];
      const pageSize = 500;
      let offset = 0;
      while (true) {
        const response = await fetch(`/api/feedback?limit=${pageSize}&offset=${offset}`, {
          headers: { "x-feedback-admin-password": password },
          cache: "no-store",
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Could not open the private inbox.");
        const batch = data.reviews || [];
        allReviews.push(...batch);
        if (batch.length < pageSize) break;
        offset += pageSize;
      }
      setReviews(allReviews); setUnlocked(true);
      setMessage(allReviews.length ? "" : "No feedback has been submitted yet.");
    } catch (error) { setMessage(error.message || "Could not open the private inbox."); setUnlocked(false); }
    finally { setLoading(false); }
  }

  async function deleteFeedback(id) {
    if (!window.confirm("Delete this feedback permanently?")) return;
    setLoading(true); setMessage("");
    try {
      const response = await fetch("/api/feedback", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", "x-feedback-admin-password": password },
        body: JSON.stringify({ id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not delete this feedback.");
      setReviews((current) => current.filter((review) => review.id !== id));
      setMessage("Feedback deleted.");
    } catch (error) { setMessage(error.message || "Could not delete this feedback."); }
    finally { setLoading(false); }
  }

  function lockInbox() { setPassword(""); setReviews([]); setUnlocked(false); setMessage(""); }

  return <main className="feedback-admin">
    <a href="/" className="feedback-admin-back">SafeRoutePlus</a>
    <span className="eyebrow">PRIVATE OWNER PAGE</span>
    <h1>Feedback inbox</h1>
    <p>Only people with the inbox password can view submissions. Feedback is not listed in the public app.</p>
    {!unlocked ? <form className="feedback-admin-login" onSubmit={loadFeedback}>
      <label htmlFor="feedback-admin-password">Inbox password</label>
      <input id="feedback-admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      <button type="submit" disabled={loading}>{loading ? "Checking…" : "Open inbox"}</button>
    </form> : <>
      <div className="feedback-admin-toolbar"><strong>{reviews.length} submission{reviews.length === 1 ? "" : "s"}</strong><div><button type="button" className="ghost" onClick={() => loadFeedback()} disabled={loading}>Refresh</button> <button type="button" className="ghost" onClick={lockInbox}>Lock inbox</button></div></div>
      {reviews.length > 0 && <ol className="feedback-admin-list">{reviews.map((review) => <li key={review.id}>
        <div className="feedback-admin-item-head"><span className="feedback-admin-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><time dateTime={review.created_at}>{new Date(review.created_at).toLocaleString()}</time></div>
        <p>{review.comment || "No written comment."}</p>
        <button className="ghost" type="button" onClick={() => deleteFeedback(review.id)} disabled={loading}>Delete</button>
      </li>)}</ol>}
    </>}
    <p className="feedback-admin-message" role="status">{message}</p>
    <p className="feedback-admin-note">Submissions are private to the app owner. Do not share this inbox password.</p>
  </main>;
}
