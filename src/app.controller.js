import connectDB from "./DB/connection.js";
import userRouter from "./modules/users/user.controller.js";
import noteRouter from "./modules/notes/note.controller.js";

const bootstrap = async (app, express) => {
  await connectDB();
  app.use(express.json());

  app.use("/users", userRouter);
  app.use("/notes", noteRouter);

  app.all("*", (req, res) => res.status(404).json({ message: "Route not found" }));

  // global error handler
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ message: err.message, ...(err.errors && { errors: Object.keys(err.errors) }) });
  });
};

export default bootstrap;
