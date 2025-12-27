import Session from '../models/Session.js';

export const initializeDrawHandlers = (io) => {
  io.on("connection", (socket) => {
    // Handle drawing strokes
    socket.on("drawStroke", (data) => {
      // Broadcast to other users in the same session
      socket.to(data.sessionId).emit("updateStroke", {
        points: data.points,
        color: data.color,
        userId: data.userId
      });
    });

    // Handle drawing end - save to database
    socket.on("drawEnd", async (data) => {
      try {
        // Broadcast to other users
        socket.to(data.sessionId).emit("updateStroke", {
          points: data.path,
          color: data.color,
          userId: data.userId,
          isEnd: true
        });

        // Save to database
        await Session.updateOne(
          { _id: data.sessionId },
          {
            $push: {
              drawings: {
                color: data.color,
                path: data.path,
                userId: data.userId,
                timestamp: new Date()
              }
            }
          }
        );
      } catch (error) {
        console.error('Error saving drawing:', error);
        socket.emit("error", { message: "Failed to save drawing" });
      }
    });

    // Handle clear all drawings (owner only)
    socket.on("clearDrawings", async (data) => {
      try {
        // Check if user is owner
        const session = await Session.findById(data.sessionId);
        if (!session) {
          socket.emit("error", { message: "Session not found" });
          return;
        }

        if (session.owner.toString() !== data.userId.toString()) {
          socket.emit("error", { message: "Only owner can clear drawings" });
          return;
        }

        // Clear drawings from database
        await Session.updateOne(
          { _id: data.sessionId },
          { $set: { drawings: [] } }
        );

        // Notify all users
        io.to(data.sessionId).emit("drawingsCleared");
      } catch (error) {
        console.error('Error clearing drawings:', error);
        socket.emit("error", { message: "Failed to clear drawings" });
      }
    });
  });
};
