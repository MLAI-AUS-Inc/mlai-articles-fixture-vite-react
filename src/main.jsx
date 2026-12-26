import React from "react";
import { createRoot } from "react-dom/client";

createRoot(document.getElementById("root")).render(
  <main>
    <h1>MLAI framework sandbox</h1>
    <p>A website used to verify one-click article preparation.</p>
    <nav><a href={`${import.meta.env.BASE_URL}blog/`}>Blog</a></nav>
  </main>
);
