# 🕸️ Dijkstra's Algorithm Visualizer

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![React Flow](https://img.shields.io/badge/React_Flow-Nodes-ff0072?style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

> **A standalone interactive module extracted from [khay.my.id](https://khay.my.id/).**

Hey there! 👋 This is a clean, interactive visualization of **Dijkstra's Algorithm** built with **Next.js**, **Tailwind CSS**, and **React Flow**.

I originally built this as a tool for my personal site, but I decided to extract it into its own repo so others can learn from it or drop it into their own projects. It helps you visualize shortest-path logic in real-time.

🔗 **[Try the Live Demo](https://khay.my.id/tools/optimization/dijkstra)**

---

## ✨ Key Features

* **🎨 Interactive Graph Editor:** Build your own graphs! Add nodes, drag to connect edges, and tweak weights.
* **⏩ Step-by-Step Mode:** Don't just see the result, watch *how* it gets there. See visited nodes, distance updates, and the priority queue in action.
* **🎬 Smooth Animations:** Satisfying animations when the shortest path is found.
* **🧩 Presets Included:** Too lazy to draw? Load up a complex graph preset instantly.
* **📱 Mobile Friendly:** Works great on desktop and phone. Dark mode included because we're not savages.

## 🛠️ The Stack

* **Framework:** Next.js 14 (App Router)
* **Styling:** Tailwind CSS + Shadcn UI
* **Graph Engine:** React Flow
* **Icons:** Lucide React
* **Language:** TypeScript

---

## 🚀 Quick Start

Want to run this locally? Easy peasy.

### 1. Clone the repo
```bash
git clone https://github.com/Khaymat/Dijkstra-s-Algorithm-Visualizer.git dijkstra-visualizer
cd dijkstra-visualizer

```

### 2. Install dependencies

I use `pnpm`, but npm works fine too.

```bash
pnpm install
# or
npm install

```

### 3. Run it

```bash
pnpm run dev

```

Open up `http://localhost:3000` and start pathfinding!

---

## 🧩 How to Reuse (Integration Guide)

Since this is a standalone module, it's designed to be **plug-and-play**. If you want to add this visualizer to your own Next.js project:

### Important Files

You only really care about these three files:

1. `components/tools/dijkstra-visualizer.tsx` (The main UI)
2. `lib/algorithms/dijkstra.ts` (The brains/logic)
3. `components/animated-background.tsx` (Optional fancy background)

### Steps

1. **Grab Dependencies:** Make sure you have `reactflow` and `lucide-react` installed.
2. **Copy-Paste:** Move the files listed above into your project structure.
3. **Import & Use:**

```tsx
import DijkstraVisualizer from "@/components/tools/dijkstra-visualizer";

export default function Page() {
  return (
    <main className="min-h-screen p-4">
       <DijkstraVisualizer />
    </main>
  );
}

```

---

## 📝 Credits

Created by **[Rafi Khairan](https://khay.my.id/)**.

Feel free to use this for school projects, learning, or just to look cool.
**MIT License**.
