import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { deleteTask, getAllTasks, type Task } from '@/lib/database';

export default function TasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getAllTasks();
      setTasks(list);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadTasks();
    }, [loadTasks]),
  );

  const onDeleteTask = (id: number) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask(id);
            await loadTasks();
          } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to delete task.');
          }
        },
      },
    ]);
  };

  const getStatusColor = (status: Task['status']) => {
    if (status === 'Done') {
      return '#16a34a';
    }
    if (status === 'In Progress') {
      return '#d97706';
    }
    return '#2563eb';
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.pageTitle}>My Tasks</Text>
        <Pressable style={styles.addButton} onPress={() => router.push('/add-tasks')}>
          <Text style={styles.addButtonText}>+ Add Task</Text>
        </Pressable>
      </View>

      {loading ? (
        <Text style={styles.infoText}>Loading tasks...</Text>
      ) : tasks.length === 0 ? (
        <Text style={styles.infoText}>No tasks yet. Add your first task.</Text>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Pressable style={styles.cardInfo} onPress={() => router.push(`/task-detail?id=${item.id}`)}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.cardStatus, { color: getStatusColor(item.status) }]}>
                  {item.status}
                </Text>
              </Pressable>

              <Pressable style={styles.deleteButton} onPress={() => onDeleteTask(item.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  addButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  infoText: {
    textAlign: 'center',
    marginTop: 24,
    color: '#555',
  },
  listContent: {
    gap: 10,
    paddingBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardStatus: {
    marginTop: 6,
    fontWeight: '600',
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
  },
  deleteText: {
    color: '#dc2626',
    fontWeight: '600',
  },
});
