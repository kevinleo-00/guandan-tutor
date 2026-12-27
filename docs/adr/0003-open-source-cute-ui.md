# Cute look comes from daisyUI, react-kawaii and canvas-confetti

Status: accepted (2026-12-27, design approval)

The owner wants a cute UI and does not want us to build our own component kit. We style everything with Tailwind CSS 4 plus daisyUI 5 (MIT), using one custom theme based on daisyUI's pastel `cupcake` theme. The mascot is react-kawaii's `Cat` (MIT), and celebrations use canvas-confetti (ISC). We picked daisyUI because its components are plain CSS classes with zero runtime JS, which fits the phone budget, and its pastel, rounded themes match the requested style out of the box. Mantine and Chakra UI look neutral, need heavy theming and add JS, while NES.css-style kits are retro pixel art rather than cute.

Consequences: markup uses Tailwind and daisyUI class names everywhere, so switching UI kits later would mean touching every component. Playing cards stay in-house because no open-source deck fits the cute style, the size budget and Guandan's wild-card marker.
