import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { DragDropContext } from "@hello-pangea/dnd";
import KanbanColumn from "./KanbanColumn";
import Button from "./ui/Button";

const KanbanBoard = () => {
  const defaultColumns = [
    {
      id: "todo",
      title: "To do",
      tasks: [
        {
          id: "task-1",
          content: "Task 1",
          createdAt: new Date("2025-07-25T00:00:00.000Z"),
        },
        {
          id: "task-2",
          content: "Task 2",
          createdAt: new Date("2025-07-25T00:00:00.000Z"),
        },
      ],
    },
    {
      id: "in-progress",
      title: "In progress",
      tasks: [
        {
          id: "task-3",
          content: "Task 3",
          createdAt: new Date("2025-07-25T00:00:00.000Z"),
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      tasks: [
        {
          id: "task-4",
          content: "Task 4",
          createdAt: new Date("2025-07-25T00:00:00.000Z"),
        },
      ],
    },
  ];

  const [columns, setColumns] = useState(() => {
    const stored = localStorage.getItem("kanban-columns");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return parsed.map((column) => ({
          ...column,
          tasks: column.tasks.map((task) => ({
            ...task,
            createdAt: new Date(task.createdAt),
          })),
        }));
      } catch (error) {
        console.error("Failed parsing kanban-columns", error);
      }
      return defaultColumns;
    }
  });

  useEffect(() => {
    localStorage.setItem("kanban-columns", JSON.stringify(columns));
  }, [columns]);

  const addColumn = () => {
    setColumns([
      ...columns,
      {
        id: `column-${Date.now()}`,
        createdAt: Date.now(),
        title: "New Column",
        tasks: [],
      },
    ]);
  };

  const deleteColumn = (columnId) => {
    setColumns(columns.filter((column) => column.id !== columnId));
  };

  const updateColumnTitle = (columnId, newTitle) => {
    setColumns(
      columns.map((column) =>
        column.id === columnId ? { ...column, title: newTitle } : column,
      ),
    );
  };

  const updateTask = (taskId, newContent) => {
    setColumns(
      columns.map((column) => ({
        ...column,
        tasks: column.tasks.map((task) =>
          task.id === taskId ? { ...task, content: newContent } : task,
        ),
      })),
    );
  };

  const addTask = (columnId) => {
    const newTask = {
      id: `task-${Date.now()}`,
      content: "New Task",
      createdAt: new Date(),
    };
    setColumns(
      columns.map((column) =>
        column.id === columnId
          ? { ...column, tasks: [...column.tasks, newTask] }
          : column,
      ),
    );
  };

  const deleteTask = (taskId) => {
    setColumns(
      columns.map((column) => ({
        ...column,
        tasks: column.tasks.filter((task) => task.id !== taskId),
      })),
    );
  };

  const handleDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const sourceColumn = columns.find(
      (column) => column.id === source.droppableId,
    );

    const destColumn = columns.find(
      (column) => column.id === destination.droppableId,
    );

    if (!sourceColumn || !destColumn) return;

    const sourceTasks = [...sourceColumn.tasks];
    const [movedTask] = sourceTasks.splice(source.index, 1);

    if (sourceColumn === destColumn) {
      sourceTasks.splice(destination.index, 0, movedTask);

      setColumns(
        columns.map((column) =>
          column.id === sourceColumn.id
            ? { ...column, tasks: sourceTasks }
            : column,
        ),
      );
    } else {
      const destTasks = [...destColumn.tasks];
      destTasks.splice(destination.index, 0, movedTask);
      setColumns(
        columns.map((column) => {
          if (column.id === sourceColumn.id)
            return { ...column, tasks: sourceTasks };
          if (column.id === destColumn.id)
            return { ...column, tasks: destTasks };
          return column;
        }),
      );
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center bg-gray-100 dark:bg-gray-900 transition-colors">
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-6 overflow-x-auto pb-6 px-6 w-full thin-scrollbar">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              onDeleteColumn={deleteColumn}
              onAddTask={addTask}
              onUpdateTitle={updateColumnTitle}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
            />
          ))}
          <div className="flex-shrink-0">
            <Button
              className="h-12 px-6 rounded-md bg-white/50 dark:bg-gray-800 dark:text-white hover:bg-white/80 dark:hover:bg-gray-700 border-dashed border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 transition-all duration-200"
              onClick={addColumn}
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Column
            </Button>
          </div>
        </div>
      </DragDropContext>
    </div>
  );
};

export default KanbanBoard;
