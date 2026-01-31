import { drawLine, clearCanvas } from "./canvas.js";

export const socket = io();

socket.on("drawing_step", (data) => {
  drawLine(data.start, data.end, data.style);
});

socket.on("redraw", (strokes) => {
  clearCanvas();
  strokes.forEach(stroke => {
    for (let i = 1; i < stroke.points.length; i++) {
      drawLine(
        stroke.points[i - 1],
        stroke.points[i],
        stroke.style
      );
    }
  });
});
