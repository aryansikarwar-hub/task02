const Task = require("../models/task.model");

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Build a consistent API response object.
 * @param {boolean} success
 * @param {*}       data     - payload (array, object, or null)
 * @param {string}  message  - human-readable note
 */
const apiResponse = (success, data = null, message = "") => ({
  success,
  data,
  message,
});

// ─── Controllers ────────────────────────────────────────────────────────────

/**
 * GET /tasks
 * Return all tasks, newest first.
 */
const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res
      .status(200)
      .json(apiResponse(true, tasks, `${tasks.length} task(s) found`));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /tasks/:id
 * Return a single task by ID. 404 if not found.
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res
        .status(404)
        .json(apiResponse(false, null, `Task with id "${req.params.id}" not found`));
    }

    res.status(200).json(apiResponse(true, task, "Task retrieved successfully"));
  } catch (error) {
    next(error);
  }
};

/**
 * POST /tasks
 * Create a new task. Requires title.
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;

    // Manual guard: catch missing / blank title before hitting Mongoose
    if (!title || typeof title !== "string" || title.trim() === "") {
      return res
        .status(400)
        .json(apiResponse(false, null, "Title is required and cannot be empty"));
    }

    const task = await Task.create({ title: title.trim(), description, status });
    res.status(201).json(apiResponse(true, task, "Task created successfully"));
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /tasks/:id
 * Update an existing task. 404 if not found.
 */
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;

    // If caller sends a title, it still can't be blank
    if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
      return res
        .status(400)
        .json(apiResponse(false, null, "Title cannot be empty"));
    }

    const updateData = {};
    if (title !== undefined)       updateData.title       = title.trim();
    if (description !== undefined) updateData.description = description;
    if (status !== undefined)      updateData.status      = status;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,          // return the updated document
        runValidators: true // run schema validators on update
      }
    );

    if (!task) {
      return res
        .status(404)
        .json(apiResponse(false, null, `Task with id "${req.params.id}" not found`));
    }

    res.status(200).json(apiResponse(true, task, "Task updated successfully"));
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /tasks/:id
 * Delete a task. Returns 204 No Content on success.
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res
        .status(404)
        .json(apiResponse(false, null, `Task with id "${req.params.id}" not found`));
    }

    // 204 = success with no body
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
