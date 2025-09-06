import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import axios from 'axios';
import TaskModal from './TaskModal.jsx';

export default function TaskBoard({ project }) {
  const [tasks, setTasks] = useState({ Todo: [], InProgress: [], Done: [] });
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [project]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/tasks/project/${project._id}`);
      const grouped = { Todo: [], InProgress: [], Done: [] };
      res.data.forEach((t) => grouped[t.status].push(t));
      setTasks(grouped);
    } catch (err) {
      console.error(err);
    }
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceCol = Array.from(tasks[source.droppableId]);
    const [moved] = sourceCol.splice(source.index, 1);
    const destCol = Array.from(tasks[destination.droppableId]);
    destCol.splice(destination.index, 0, moved);

    setTasks({
      ...tasks,
      [source.droppableId]: sourceCol,
      [destination.droppableId]: destCol
    });

    try {
      await axios.put(`http://localhost:5000/api/tasks/${moved._id}`, {
        status: destination.droppableId
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleTaskCreated = (task) => {
    setTasks({
      ...tasks,
      [task.status]: [...tasks[task.status], task]
    });
  };

  return (
    <div>
      <div className="flex justify-between mb-2">
        <h2 className="text-2xl font-bold">{project.title} Tasks</h2>
        <button
          className="px-4 py-2 bg-blue-500 text-white rounded"
          onClick={() => setShowModal(true)}
        >
          + New Task
        </button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4">
          {['Todo','InProgress','Done'].map((col) => (
            <Droppable droppableId={col} key={col}>
              {(provided) => (
                <div
                  className="bg-white rounded shadow p-2 flex-1 min-h-[300px]"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <h3 className="font-bold mb-2">{col}</h3>
                  {tasks[col].map((task, idx) => (
                    <Draggable key={task._id} draggableId={task._id} index={idx}>
                      {(provided) => (
                        <div
                          className="p-2 mb-2 bg-gray-100 rounded"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          {task.title}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {showModal && (
        <TaskModal
          onClose={() => setShowModal(false)}
          project={project}
          onCreated={handleTaskCreated}
        />
      )}
    </div>
  );
}
