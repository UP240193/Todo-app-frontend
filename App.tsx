import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

type Task = {
  id: number;
  title: string;
  description: string;
  completed: boolean;
};

export default function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const API_URL = "http://192.168.1.25:3000/todos"; 

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTasks(data.data);
    } catch (error) {
      console.log("Error fetching tasks:", error);
    }
  };

  
  const addTask = async () => {
    if (!task.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: task,
          description: task,
          completed: false,
        }),
      });

      const data = await response.json();

      setTasks((prev) => [...prev, data.data]);
      setTask("");
    } catch (error) {
      console.log("Error adding task:", error);
    }
  };

 const toggleTask = async (task: Task) => {
  try {
    const response = await fetch(`${API_URL}/${task.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        completed: !task.completed,
      }),
    });

    const data = await response.json();

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? data.data : t))
    );
  } catch (error) {
    console.log("Error updating task:", error);
  }
};

 const deleteTask = async (id: number) => {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    setTasks((prev) => prev.filter((t) => t.id !== id));
  } catch (error) {
    console.log("Error deleting task:", error);
  }
};

  const editTask = async (task: Task) => {
  const newTitle = prompt("Editar tarea:");
  if (!newTitle) return;

  try {
    const response = await fetch(`${API_URL}/${task.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: newTitle,
        description: newTitle,
        completed: task.completed,
      }),
    });

    const data = await response.json();

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? data.data : t))
    );
  } catch (error) {
    console.log("Error editing task:", error);
  }
};


  const viewTask = (task: Task) => {
    alert(`ID: ${task.id}\nTarea: ${task.title}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lista de tareas</Text>

      <TextInput
        style={styles.input}
        placeholder="Nueva tarea..."
        value={task}
        onChangeText={setTask}
      />

      <Button title="Agregar" onPress={addTask} />

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.taskContainer}>
            <TouchableOpacity onPress={() => toggleTask(item)}>
              <Text style={item.completed ? styles.completed : styles.task}>
                {item.title}
              </Text>
            </TouchableOpacity>

            <View style={styles.buttons}>
              <Button title="Ver" onPress={() => viewTask(item)} />
              <Button title="Editar" onPress={() => editTask(item)} />
              <Button title="Eliminar" onPress={() => deleteTask(item.id)} />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 50 },
  title: { fontSize: 24, marginBottom: 20 },
  input: { borderWidth: 1, padding: 10, marginBottom: 10 },

  taskContainer: {
    marginTop: 10,
    padding: 10,
    borderWidth: 1,
  },

  task: {
    fontSize: 18,
  },

  completed: {
    fontSize: 18,
    textDecorationLine: "line-through",
    color: "gray",
  },

  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
});