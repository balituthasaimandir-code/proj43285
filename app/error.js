"use client";

export default function ErrorPage({ reset }) {
  return <div className="app-state" role="alert"><img src="/icon-192.png" alt="" width="96" height="96"/><h1>Something went wrong</h1><p><a href="tel:112">Emergency? Call 112</a></p><button type="button" onClick={reset}>Try again</button></div>;
}
