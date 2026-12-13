---
title: "BoxVisualizer"
summary: "Try different ways to pack a container, then inspect and edit the proposed layout in 3D."
lang: "en"
types: ["software","web"]
start: "2026-03"
end: "2026-04"
stack: ["Python","Streamlit","Plotly","3D packing"]
demo: {"label":"View source on GitHub","href":"https://github.com/TheLeoChai/BoxVisualizer"}
---

When there’s room for only some of the boxes, which ones should go in first? I built BoxVisualizer to compare packing priorities and see how much space each arrangement leaves. You can save box shapes and scenarios to try again later.

## How the planner chooses a layout

Enter the container dimensions, the size and quantity of each kind of box, and the clearance you need between them. The solver tries turning each box so its edges stay parallel to the sides of the container. It scores the placements and uses packed volume to break ties.

A fast search gives you a layout to inspect while a more thorough search works on proving whether a better arrangement exists. You can also work backwards from the boxes and ask the planner to suggest container dimensions.

## Moving a box by hand

The Streamlit app draws the arrangement in Plotly. You can rotate the view, adjust the layout in the 3D editor and export it as HTML. The tricky part was keeping the editor and solver in agreement. A box that fits after a manual turn still has to clear its neighbours by the requested distance.
